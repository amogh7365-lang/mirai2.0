import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';

export async function POST(req: Request) {
  try {
    const { language, code } = await req.json();
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    
    const completion = await groq.chat.completions.create({
      messages: [
        { 
          role: "system", 
          content: "You are a perfect, deterministic compiler and execution engine. Predict the exact stdout terminal output of the provided code. If there is a compilation error, syntax error, or runtime exception, output the exact error message that a standard compiler would produce. RETURN ONLY the raw terminal output. Do not include markdown formatting, backticks, or any conversational explanations." 
        },
        { 
          role: "user", 
          content: `Language: ${language}\n\nCode:\n${code}` 
        }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.1,
    });

    const output = completion.choices[0].message.content || "";
    return NextResponse.json({ output });

  } catch (error: any) {
    console.error("Prediction Error:", error);
    return NextResponse.json({ message: "Neural simulation failed: " + error.message }, { status: 500 });
  }
}
