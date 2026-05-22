import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { language, code } = await req.json();

    // 1. Fetch available runtimes from Piston
    const runtimesRes = await fetch('https://emkc.org/api/v2/piston/runtimes');
    if (!runtimesRes.ok) {
      throw new Error("Failed to fetch Piston runtimes");
    }
    const runtimes = await runtimesRes.json();

    // 2. Find the version for the requested language
    const runtime = runtimes.find((r: any) => r.language === language || r.aliases.includes(language));
    
    if (!runtime) {
      return NextResponse.json({ message: `Language ${language} is not supported by the execution node.` }, { status: 400 });
    }

    // 3. Execute the code
    const execRes = await fetch('https://emkc.org/api/v2/piston/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: runtime.language,
        version: runtime.version,
        files: [{ content: code }]
      })
    });

    const data = await execRes.json();
    return NextResponse.json(data);

  } catch (error: any) {
    console.error("Piston API Proxy Error:", error);
    return NextResponse.json({ message: error.message || "Internal execution error" }, { status: 500 });
  }
}
