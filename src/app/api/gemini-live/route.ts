import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";

/**
 * Gemini Live API endpoint for real-time voice interview
 * This uses Google's Gemini 2.0 Flash with Live API for bidirectional audio streaming
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { persona = "architect", mode = "camera", prompt } = body;

    console.log("Gemini Live API called:", { persona, mode, hasPrompt: !!prompt });

    const scriptPath = path.join(process.cwd(), "src", "scripts", "gemini_live_interview.py");
    
    // Build command arguments
    const args = [
      scriptPath,
      "--persona", persona,
      "--mode", mode,
    ];
    
    if (prompt) {
      args.push("--prompt", prompt);
    }

    return new Promise<NextResponse>((resolve) => {
      const pythonProcess = spawn("python", args, {
        env: { ...process.env },
      });

      let stdoutData = "";
      let stderrData = "";

      pythonProcess.stdout.on("data", (data) => {
        stdoutData += data.toString();
      });

      pythonProcess.stderr.on("data", (data) => {
        stderrData += data.toString();
        // Log stderr for debugging (includes transcriptions)
        console.log("Gemini Live:", data.toString());
      });

      pythonProcess.on("close", (code) => {
        if (code !== 0) {
          console.error("Gemini Live Error:", stderrData);
          resolve(
            NextResponse.json(
              { error: "Gemini Live failed", details: stderrData },
              { status: 500 }
            )
          );
          return;
        }

        try {
          const result = JSON.parse(stdoutData);
          resolve(NextResponse.json(result));
        } catch (e: any) {
          console.error("Failed to parse output:", stdoutData);
          resolve(
            NextResponse.json(
              { error: "Invalid response from Gemini Live", raw: stdoutData },
              { status: 500 }
            )
          );
        }
      });

      // For long-running connections, we might want to stream responses
      // But for now, we'll keep it simple
    });
  } catch (error: any) {
    console.error("Gemini Live API Route Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
