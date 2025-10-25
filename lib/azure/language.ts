import { TextAnalyticsClient, AzureKeyCredential } from "@azure/ai-text-analytics";

export interface EntityResult {
  text: string;
  category: string;
  subCategory?: string;
  confidenceScore: number;
  offset: number;
  length: number;
}

export interface SentimentResult {
  sentiment: "positive" | "negative" | "neutral" | "mixed";
  confidenceScores: {
    positive: number;
    neutral: number;
    negative: number;
  };
  sentences: Array<{
    text: string;
    sentiment: string;
    confidenceScores: {
      positive: number;
      neutral: number;
      negative: number;
    };
  }>;
}

export function createLanguageClient(
  endpoint: string,
  key: string
): TextAnalyticsClient {
  return new TextAnalyticsClient(endpoint, new AzureKeyCredential(key));
}

export async function recognizeEntities(
  text: string,
  endpoint: string,
  key: string
): Promise<EntityResult[]> {
  const client = createLanguageClient(endpoint, key);
  const [result] = await client.recognizeEntities([text]);

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.entities.map((entity) => ({
    text: entity.text,
    category: entity.category,
    subCategory: entity.subCategory,
    confidenceScore: entity.confidenceScore,
    offset: entity.offset,
    length: entity.length,
  }));
}

export async function analyzeSentiment(
  text: string,
  endpoint: string,
  key: string
): Promise<SentimentResult> {
  const client = createLanguageClient(endpoint, key);
  const [result] = await client.analyzeSentiment([text]);

  if (result.error) {
    throw new Error(result.error.message);
  }

  return {
    sentiment: result.sentiment,
    confidenceScores: result.confidenceScores,
    sentences: result.sentences.map((sentence) => ({
      text: sentence.text,
      sentiment: sentence.sentiment,
      confidenceScores: sentence.confidenceScores,
    })),
  };
}