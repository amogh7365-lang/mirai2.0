import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { code, line, language, lineText } = await req.json();

    if (!code || typeof line !== 'number') {
      return NextResponse.json({ error: "Code and line number are required" }, { status: 400 });
    }

    // Safely extract the line if lineText is not provided
    const actualLineText = lineText || code.split('\n')[line - 1] || "";
    if (!actualLineText.trim()) {
      return NextResponse.json({ explanation: "This line is empty.", concept: "Blank Space" });
    }

    const systemPrompt = `You are the Mirai Neural Code Analyst. Explain the specific target line of code.
    
    RULES:
    1. EXTREMELY BRIEF: Max 2 short sentences.
    2. Focus ONLY on the target line.
    3. State the core programming concept it uses.
    
    Code Context (${language}):
    ${code}
    
    Target Line Number: ${line}
    Target Line Text: \`${actualLineText}\`
    
    Return EXACTLY this JSON structure:
    {
      "explanation": "string (the short explanation)",
      "concept": "string (1-3 words)"
    }`;

    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Please explain line ${line}: \`${actualLineText}\`` }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.1,
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(completion.choices[0].message.content || "{}");

    return NextResponse.json(result);

  } catch (error: any) {
    console.error("Explain Line Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
