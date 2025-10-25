import { NextRequest, NextResponse } from "next/server";
import { textToSpeech } from "@/lib/azure/speech";
import { validateEnv } from "@/lib/env";
import { z } from "zod";

const requestSchema = z.object({
  text: z.string().min(1).max(5000),
  voice: z.string().optional(),
  rate: z.string().optional(),
  pitch: z.string().optional(),
  useSSML: z.boolean().optional(),
  lexiconUri: z.string().optional(), // Allow any string (URL or "inline")
});

export async function POST(request: NextRequest) {
  try {
    const env = validateEnv();
    const body = await request.json();
    const validated = requestSchema.parse(body);

    console.log("Text-to-speech request:", validated);

    const audioData = await textToSpeech(
      validated,
      env.AZURE_SPEECH_KEY,
      env.AZURE_SPEECH_REGION
    );

    return new NextResponse(audioData, {
      headers: {
        "Content-Type": "audio/wav",
        "Content-Length": audioData.byteLength.toString(),
      },
    });
  } catch (error) {
    console.error("Text to speech error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}