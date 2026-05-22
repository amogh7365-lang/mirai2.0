import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { code, language } = await req.json();

    if (!code || !language) {
      return NextResponse.json({ error: "Code and language are required" }, { status: 400 });
    }

    const systemPrompt = `You are the Mirai Neural Execution Engine. Your task is to simulate the execution of the provided ${language} code and generate a sequence of state snapshots for a visualizer.
    
    RULES:
    1. Analyze the code step-by-step (limit to max 15 important steps).
    2. For each step, identify the line number and the current state of ALL relevant variables.
    3. Provide a brief explanation for what is happening at that step.
    4. Handle loops by showing a few iterations.
    5. If there is a syntax error, provide one snapshot with the error.
    
    RETURN ONLY A VALID JSON ARRAY OF SNAPSHOTS:
    [
      {
        "step": number,
        "line": number,
        "variables": { "varName": "value", ... },
        "explanation": "string",
        "concept": "string"
      },
      ...
    ]
    
    Example for Python:
    Code:
    x = 5
    for i in range(2):
        x += i
    
    Response:
    [
      { "step": 0, "line": 1, "variables": { "x": 5 }, "explanation": "Variable x is initialized to 5.", "concept": "Initialization" },
      { "step": 1, "line": 2, "variables": { "x": 5, "i": 0 }, "explanation": "Loop starts, i is 0.", "concept": "Loop Iteration" },
      { "step": 2, "line": 3, "variables": { "x": 5, "i": 0 }, "explanation": "x += i (5 + 0) results in 5.", "concept": "Assignment" },
      { "step": 3, "line": 2, "variables": { "x": 5, "i": 1 }, "explanation": "Next iteration, i is 1.", "concept": "Loop Iteration" },
      { "step": 4, "line": 3, "variables": { "x": 6, "i": 1 }, "explanation": "x += i (5 + 1) results in 6.", "concept": "Assignment" }
    ]`;

    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Code to simulate:\n\`\`\`${language}\n${code}\n\`\`\`` }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.1,
      response_format: { type: "json_object" } // Using json_object but prompt asks for array, I'll wrap in an object for safety
    });

    // Handle Groq's JSON mode which might need a key
    const content = completion.choices[0].message.content || "{}";
    let snapshots;
    try {
      const parsed = JSON.parse(content);
      snapshots = Array.isArray(parsed) ? parsed : (parsed.snapshots || Object.values(parsed)[0]);
    } catch {
      // Fallback for non-JSON or malformed
      return NextResponse.json({ error: "Neural Link Failure: Failed to generate execution trace." }, { status: 500 });
    }

    if (!Array.isArray(snapshots)) {
      return NextResponse.json({ error: "Neural Link Failure: Invalid trace format." }, { status: 500 });
    }

    return NextResponse.json({ snapshots });

  } catch (error: any) {
    console.error("Simulation Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
