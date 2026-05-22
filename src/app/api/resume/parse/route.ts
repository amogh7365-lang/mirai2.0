import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { spawn } from "child_process";
import path from "path";
import fs from "fs/promises";
import os from "os";

const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // 1. Convert file to buffer and parse text
    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = file.name.toLowerCase();
    let text = "";

    if (fileName.endsWith(".pdf") || file.type === "application/pdf") {
      const parser = new PDFParse({ data: buffer });
      const result = await parser.getText();
      text = result.text;
      await parser.destroy();
      
      // If text is suspicious or empty (scanned PDF), use Vision OCR via python script
      if (!text || text.trim().length < 50) {
        const tempDir = os.tmpdir();
        const tempPath = path.join(tempDir, `resume_${Date.now()}.pdf`);
        await fs.writeFile(tempPath, buffer);
        
        try {
          const scriptPath = path.join(process.cwd(), "src", "scripts", "pdf_to_text_vision.py");
          const visionText = await new Promise<string>((resolve, reject) => {
            const py = spawn("python", [scriptPath, tempPath]);
            let out = "";
            let err = "";
            py.stdout.on("data", (d) => out += d.toString());
            py.stderr.on("data", (d) => err += d.toString());
            py.on("close", (code) => {
              if (code !== 0) {
                console.error("Vision OCR Error:", err);
                resolve(""); // Resolve empty to let the error handler catch it later
              } else {
                try {
                  const res = JSON.parse(out);
                  resolve(res.text || "");
                } catch { resolve(""); }
              }
            });
          });
          if (visionText) text = visionText;
        } finally {
          await fs.unlink(tempPath).catch(() => {});
        }
      }
    } else if (file.type.startsWith("image/")) {
      // Use Groq Vision to extract text from the image
      const base64Image = buffer.toString("base64");
      try {
        const visionCompletion = await groq.chat.completions.create({
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: "Please extract all text from this resume image. Maintain the layout structure as much as possible." },
                { type: "image_url", image_url: { url: `data:${file.type};base64,${base64Image}` } }
              ]
            }
          ],
          model: "llama-3.2-90b-vision-preview",
        });
        text = visionCompletion.choices[0].message.content || "";
      } catch (e: any) {
        if (e.message?.includes("decommissioned")) {
          return NextResponse.json({ 
            error: "Image analysis is temporarily unavailable because Groq has decommissioned their Vision models. Please upload a standard text-based PDF or Word document instead." 
          }, { status: 422 });
        }
        throw e;
      }
    } else if (fileName.endsWith(".docx")) {
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else if (fileName.endsWith(".doc")) {
      return NextResponse.json({ error: "Legacy .doc format not supported. Please save as .docx or .pdf" }, { status: 400 });
    } else {
      // Fallback for plain text
      text = buffer.toString("utf-8");
    }

    // 2. Prompt Gemini for structured extraction
    const prompt = `
      You are an elite technical recruiter. Analyze the following resume text and extract key builder traits in JSON format.
      Return EXACTLY this JSON structure:
      {
        "displayName": "Full Name",
        "title": "Professional Title (e.g. Full Stack Architect)",
        "bio": "A 1-sentence punchy professional bio",
        "skills": [ {"name": "Skill", "value": 1-100} ],
        "experienceYears": number,
        "primaryStack": "e.g. Next.js / Python",
        "level": 1-10 (1=Beginner, 5=Mid, 8+=Senior/Architect)
      }

      RESUME TEXT:
      ${text.substring(0, 10000)}
    `;

    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "llama-3.3-70b-versatile",
      response_format: { type: "json_object" }
    });
    
    const responseText = chatCompletion.choices[0].message.content || "{}";
    
    // Extract JSON from potential markdown wrapping
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Failed to extract valid JSON from AI response");
    }

    const structuredData = JSON.parse(jsonMatch[0]);

    return NextResponse.json({ 
      success: true, 
      data: { ...structuredData, rawText: text.substring(0, 5000) } 
    });

  } catch (error: any) {
    console.error("Resume Parse Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
