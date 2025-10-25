import { NextRequest, NextResponse } from "next/server";
import { speechToText } from "@/lib/azure/speech";
import { validateEnv } from "@/lib/env";

export async function POST(request: NextRequest) {
  try {
    const env = validateEnv();
    const formData = await request.formData();
    const audio = formData.get("audio") as Blob;

    if (!audio) {
      return NextResponse.json(
        { error: "No audio file provided" },
        { status: 400 }
      );
    }

    const result = await speechToText(
      audio,
      env.AZURE_SPEECH_KEY,
      env.AZURE_SPEECH_REGION
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Speech to text error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}