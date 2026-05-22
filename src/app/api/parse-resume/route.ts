import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";
import fs from "fs/promises";
import os from "os";
import Groq from "groq-sdk";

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
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = file.name.toLowerCase();
    let extractedText = "";

    if (fileName.endsWith(".pdf") || file.type === "application/pdf") {
      const parser = new PDFParse({ data: buffer });
      const result = await parser.getText();
      extractedText = result.text;
      await parser.destroy();
      
      // If text is suspicious or empty (scanned PDF), use Vision OCR via python script
      if (!extractedText || extractedText.trim().length < 50) {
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
          if (visionText) extractedText = visionText;
        } finally {
          await fs.unlink(tempPath).catch(() => {});
        }
      }
    } else if (file.type.startsWith("image/")) {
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
        extractedText = visionCompletion.choices[0].message.content || "";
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
      extractedText = result.value;
    } else if (fileName.endsWith(".doc")) {
      return NextResponse.json({ error: "Legacy .doc format not supported. Please save as .docx or .pdf" }, { status: 400 });
    } else {
      return NextResponse.json({ error: "Unsupported file format. Please upload PDF, DOCX, or Images." }, { status: 400 });
    }

    if (!extractedText || extractedText.trim().length === 0) {
      return NextResponse.json({ error: "Could not extract text from document" }, { status: 422 });
    }
    
    return NextResponse.json({ text: extractedText });
  } catch (error: any) {
    console.error("Document Parsing error:", error);
    return NextResponse.json({ error: `Parsing failed: ${error.message}` }, { status: 500 });
  }
}
