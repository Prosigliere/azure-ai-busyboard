"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Volume2, Loader2, Play } from "lucide-react";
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

export default function TextToSpeechPage() {
  const [audioUrl, setAudioUrl] = useState<string>("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      const payload = {
        text: data.text,
        lexiconUri: "inline", // Signal to use inline phonemes
      };

      const response = await fetch("/api/text-to-speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to generate speech");
      }

      const blob = await response.blob();
      return URL.createObjectURL(blob);
    },
    onSuccess: (url) => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      setAudioUrl(url);
    },
  });

  const onSubmit = (data: FormData) => {
    mutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <BackButton />
        <div className="mx-auto mt-8 max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Volume2 className="h-6 w-6 text-purple-500" />
                Text to Speech
              </CardTitle>
              <CardDescription>
                Enter text below and click generate to hear it spoken aloud.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="text">Text to Convert</Label>
                  <Textarea
                    id="text"
                    placeholder="Enter the text you want to convert to speech..."
                    rows={6}
                    {...register("text")}
                  />
                  {errors.text && (
                    <p className="text-sm text-red-500">{errors.text.message}</p>
                  )}
                  <p className="text-xs text-slate-500">
                    Custom pronunciations automatically applied for: Betenbough, Azure, SQL
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={mutation.isPending}
                  className="w-full bg-purple-500 hover:bg-purple-600"
                >
                  {mutation.isPending ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-5 w-5" />
                      Generate Speech
                    </>
                  )}
                </Button>
              </form>

              {audioUrl && (
                <div className="mt-6 rounded-lg bg-slate-50 p-6 dark:bg-slate-900">
                  <h3 className="mb-4 font-semibold">Generated Audio:</h3>
                  <audio controls src={audioUrl} className="w-full" />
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