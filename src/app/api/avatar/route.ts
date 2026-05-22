import { NextResponse } from 'next/server';
import fs from 'fs';

export async function GET() {
  try {
    const fileBuffer = fs.readFileSync('C:\\Users\\Thejaswi A\\.gemini\\antigravity\\brain\\5adc5084-0efb-4150-91f0-09eaa7ba33fa\\ai_tutor_avatar_1778793391485.png');
    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': 'image/png',
      },
    });
  } catch (error) {
    return new NextResponse('Image not found', { status: 404 });
  }
}
