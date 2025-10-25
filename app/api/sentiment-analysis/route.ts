import { NextRequest, NextResponse } from "next/server";
import { analyzeSentiment } from "@/lib/azure/language";
import { validateEnv } from "@/lib/env";
import { z } from "zod";

const requestSchema = z.object({
  text: z.string().min(1).max(5000),
});

export async function POST(request: NextRequest) {
  try {
    const env = validateEnv();
    const body = await request.json();
    const { text } = requestSchema.parse(body);

    const sentiment = await analyzeSentiment(
      text,
      env.AZURE_LANGUAGE_ENDPOINT,
      env.AZURE_LANGUAGE_KEY
    );

    return NextResponse.json(sentiment);
  } catch (error) {
    console.error("Sentiment analysis error:", error);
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