import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY || process.env.GROQ_API_KEY || "",
});

export async function POST(req: NextRequest) {
  console.log("Chat API route called");
  try {
    const { messages, model, stream } = await req.json();
    console.log("Request payload:", { messagesCount: messages?.length, model, stream });

    if (!messages) {
      return NextResponse.json({ error: "Messages are required" }, { status: 400 });
    }

    const apiKey = process.env.NEXT_PUBLIC_GROQ_API_KEY || process.env.GROQ_API_KEY;
    console.log("API Key available:", !!apiKey);
    
    if (!apiKey || apiKey === "dummy_key_for_build") {
      return NextResponse.json({ 
        error: "Groq API key not configured. Please add GROQ_API_KEY to your .env.local file." 
      }, { status: 500 });
    }

    if (stream) {
      console.log("Starting streaming completion...");
      const completion = await groq.chat.completions.create({
        messages,
        model: model || "llama-3.3-70b-versatile",
        stream: true,
      });

      const responseStream = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of completion) {
              const content = chunk.choices[0]?.delta?.content || "";
              if (content) {
                controller.enqueue(new TextEncoder().encode(content));
              }
            }
            console.log("Stream completed successfully");
            controller.close();
          } catch (error) {
            console.error("Stream error:", error);
            controller.error(error);
          }
        },
      });

      return new Response(responseStream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          "Connection": "keep-alive",
        },
      });
    } else {
      const completion = await groq.chat.completions.create({
        messages,
        model: model || "llama-3.3-70b-versatile",
      });

      return NextResponse.json(completion);
    }
  } catch (error: any) {
    console.error("Groq API Route Error Details:", {
      message: error?.message,
      status: error?.status,
      name: error?.name,
      code: error?.code,
      stack: error?.stack
    });
    
    // Check for common error types
    let status = error?.status || 500;
    let message = error?.message || "Failed to fetch from Groq";
    
    if (status === 401) {
      message = "Invalid Groq API Key. Please update your .env.local file.";
    } else if (status === 404) {
      message = `Groq Model not found or API endpoint moved: ${message}`;
    } else if (error?.name === 'ConnectTimeoutError' || message.includes('fetch failed')) {
      message = "Connection error: The Groq API is unreachable. Please check your internet or retry.";
    } else if (status === 400 && error?.error?.error?.code === 'model_decommissioned') {
      message = "The selected model is no longer available. Switched to llama-3.3-70b-versatile.";
    }

    return NextResponse.json({ 
      error: message,
      details: process.env.NODE_ENV === 'development' ? error?.message : undefined
    }, { status });
  }
}
