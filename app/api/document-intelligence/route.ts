import { NextRequest, NextResponse } from "next/server";
import { analyzeDocument } from "@/lib/azure/document-intelligence";
import { validateEnv } from "@/lib/env";

export async function POST(request: NextRequest) {
  try {
    const env = validateEnv();
    const formData = await request.formData();
    const file = formData.get("file") as Blob;
    const modelId = formData.get("modelId") as string;

    console.log("Received file:", file?.type, file?.size);
    console.log("Model ID:", modelId);

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    if (!modelId) {
      return NextResponse.json(
        { error: "No model ID provided" },
        { status: 400 }
      );
    }

    const result = await analyzeDocument(
      file,
      modelId,
      env.AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT,
      env.AZURE_DOCUMENT_INTELLIGENCE_KEY
    );

    console.log("Document analysis successful");
    return NextResponse.json(result);
  } catch (error) {
    console.error("Document intelligence error:", error);
    console.error("Error stack:", error instanceof Error ? error.stack : "No stack");
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}