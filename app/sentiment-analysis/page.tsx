"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Heart, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { BackButton } from "@/components/back-button";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const formSchema = z.object({
  text: z.string().min(1, "Please enter some text").max(5000),
});

type FormData = z.infer<typeof formSchema>;

interface SentimentResult {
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

export default function SentimentAnalysisPage() {
  const [result, setResult] = useState<SentimentResult | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await fetch("/api/sentiment-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to analyze sentiment");
      }

      return response.json();
    },
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const onSubmit = (data: FormData) => {
    mutation.mutate(data);
  };

  const getSentimentColor = (sentiment: string): string => {
    const colors: Record<string, string> = {
      positive: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      negative: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
      neutral: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
      mixed: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    };
    return colors[sentiment] || colors.neutral;
  };

  const getSentimentEmoji = (sentiment: string): string => {
    const emojis: Record<string, string> = {
      positive: "😊",
      negative: "😞",
      neutral: "😐",
      mixed: "🤔",
    };
    return emojis[sentiment] || "😐";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <BackButton />
        <div className="mx-auto mt-8 max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-6 w-6 text-pink-500" />
                Sentiment Analysis
              </CardTitle>
              <CardDescription>
                Enter text to analyze its emotional tone and sentiment.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="text">Text to Analyze</Label>
                  <Textarea
                    id="text"
                    placeholder="Enter text to analyze sentiment..."
                    rows={6}
                    {...register("text")}
                  />
                  {errors.text && (
                    <p className="text-sm text-red-500">{errors.text.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={mutation.isPending}
                  className="w-full bg-pink-500 hover:bg-pink-600"
                >
                  {mutation.isPending ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Heart className="h-5 w-5" />
                      Analyze Sentiment
                    </>
                  )}
                </Button>
              </form>

              {result && (
                <div className="mt-6 space-y-6">
                  <div className="rounded-lg bg-slate-50 p-6 dark:bg-slate-900">
                    <h3 className="mb-4 text-lg font-semibold">
                      Overall Sentiment
                    </h3>
                    <div className="flex items-center gap-4">
                      <span className="text-4xl">
                        {getSentimentEmoji(result.sentiment)}
                      </span>
                      <div className="flex-1">
                        <span
                          className={`inline-block rounded-full px-4 py-2 text-sm font-medium ${getSentimentColor(
                            result.sentiment
                          )}`}
                        >
                          {result.sentiment.toUpperCase()}
                        </span>
                        <div className="mt-3 space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span>Positive:</span>
                            <span className="font-medium">
                              {Math.round(result.confidenceScores.positive * 100)}%
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span>Neutral:</span>
                            <span className="font-medium">
                              {Math.round(result.confidenceScores.neutral * 100)}%
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span>Negative:</span>
                            <span className="font-medium">
                              {Math.round(result.confidenceScores.negative * 100)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {result.sentences.length > 1 && (
                    <div>
                      <h3 className="mb-3 font-semibold">
                        Sentence-by-Sentence Analysis:
                      </h3>
                      <div className="space-y-3">
                        {result.sentences.map((sentence, index) => (
                          <div
                            key={index}
                            className="rounded-lg border border-slate-200 p-4 dark:border-slate-800"
                          >
                            <div className="mb-2 flex items-start justify-between gap-3">
                              <p className="flex-1 text-sm">{sentence.text}</p>
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-medium ${getSentimentColor(
                                  sentence.sentiment
                                )}`}
                              >
                                {sentence.sentiment}
                              </span>
                            </div>
                            <div className="flex gap-4 text-xs text-slate-500">
                              <span>
                                +{Math.round(sentence.confidenceScores.positive * 100)}%
                              </span>
                              <span>
                                ={Math.round(sentence.confidenceScores.neutral * 100)}%
                              </span>
                              <span>
                                -{Math.round(sentence.confidenceScores.negative * 100)}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {mutation.isError && (
                <div className="mt-4 rounded-lg bg-red-50 p-4 text-red-900 dark:bg-red-900/20 dark:text-red-400">
                  <p className="font-semibold">Error:</p>
                  <p>{mutation.error.message}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}