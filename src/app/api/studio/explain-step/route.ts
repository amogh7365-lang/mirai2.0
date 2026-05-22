import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { code, line, variables } = await req.json();

    if (!code) {
      return NextResponse.json({ error: "Code is required" }, { status: 400 });
    }

    const systemPrompt = `You are an elite technical mentor. Explain this execution step clearly and concisely.
    
    RULES:
    1. Be short (max 2 sentences).
    2. Be causal ("because...").
    3. Mention the relevant programming concept.
    4. Focus on the transition from the previous state if possible.
    
    Current State:
    - Line: ${line}
    - Variables: ${JSON.stringify(variables)}
    
    Return EXACTLY this JSON structure:
    {
      "explanation": "string",
      "concept": "string"
    }`;

    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Code snippet:\n${code}` }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.2,
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(completion.choices[0].message.content || "{}");

    return NextResponse.json(result);

  } catch (error: any) {
    console.error("Explain Step Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
