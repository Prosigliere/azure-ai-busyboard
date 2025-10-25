import { z } from "zod";

const envSchema = z.object({
  AZURE_LANGUAGE_ENDPOINT: z.string().url(),
  AZURE_LANGUAGE_KEY: z.string().min(1),
  AZURE_SPEECH_KEY: z.string().min(1),
  AZURE_SPEECH_REGION: z.string().min(1),
  AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT: z.string().url(),
  AZURE_DOCUMENT_INTELLIGENCE_KEY: z.string().min(1),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(): Env {
  const parsed = envSchema.safeParse({
    AZURE_LANGUAGE_ENDPOINT: process.env.AZURE_LANGUAGE_ENDPOINT,
    AZURE_LANGUAGE_KEY: process.env.AZURE_LANGUAGE_KEY,
    AZURE_SPEECH_KEY: process.env.AZURE_SPEECH_KEY,
    AZURE_SPEECH_REGION: process.env.AZURE_SPEECH_REGION,
    AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT: process.env.AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT,
    AZURE_DOCUMENT_INTELLIGENCE_KEY: process.env.AZURE_DOCUMENT_INTELLIGENCE_KEY,
  });

  if (!parsed.success) {
    console.error("❌ Invalid environment variables:", parsed.error.flatten().fieldErrors);
    throw new Error("Invalid environment variables");
  }

  return parsed.data;
}