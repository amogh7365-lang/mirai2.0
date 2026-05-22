import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId, measurementId } = body;

    const envPath = path.join(process.cwd(), ".env.local");
    let envContent = "";
    
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, "utf-8");
    }

    const updates: Record<string, string> = {
      NEXT_PUBLIC_FIREBASE_API_KEY: apiKey || "",
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: authDomain || "",
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: projectId || "",
      NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: storageBucket || "",
      NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: messagingSenderId || "",
      NEXT_PUBLIC_FIREBASE_APP_ID: appId || "",
      NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID: measurementId || "",
    };

    let updatedContent = envContent;

    for (const [key, value] of Object.entries(updates)) {
      const regex = new RegExp(`^${key}=.*$`, "m");
      if (regex.test(updatedContent)) {
        updatedContent = updatedContent.replace(regex, `${key}="${value}"`);
      } else {
        updatedContent += `\n${key}="${value}"`;
      }
    }

    fs.writeFileSync(envPath, updatedContent, "utf-8");

    return NextResponse.json({ success: true, message: "Configuration persisted successfully." });
  } catch (error: any) {
    console.error("Failed to save config:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to save configuration." }, { status: 500 });
  }
}
