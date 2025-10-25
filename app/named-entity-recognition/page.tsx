"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Brain, Loader2 } from "lucide-react";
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

interface Entity {
  text: string;
  category: string;
  subCategory?: string;
  confidenceScore: number;
}

export default function NamedEntityRecognitionPage() {
  const [entities, setEntities] = useState<Entity[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await fetch("/api/named-entity-recognition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to recognize entities");
      }

      return response.json();
    },
    onSuccess: (data) => {
      setEntities(data.entities);
    },
  });

  const onSubmit = (data: FormData) => {
    mutation.mutate(data);
  };

  const getCategoryColor = (category: string): string => {
    const colors: Record<string, string> = {
      Person: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      Location:
        "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      Organization:
        "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
      DateTime:
        "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
      Quantity:
        "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
    };
    return (
      colors[category] ||
      "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200"
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <BackButton />
        <div className="mx-auto mt-8 max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-6 w-6 text-green-500" />
                Named Entity Recognition
              </CardTitle>
              <CardDescription>
                Enter text to identify and classify entities like people, places,
                and organizations.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="text">Text to Analyze</Label>
                  <Textarea
                    id="text"
                    placeholder="Enter text containing names, places, organizations, etc..."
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
                  className="w-full bg-green-500 hover:bg-green-600"
                >
                  {mutation.isPending ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Brain className="h-5 w-5" />
                      Recognize Entities
                    </>
                  )}
                </Button>
              </form>

              {entities.length > 0 && (
                <div className="mt-6 space-y-4">
                  <h3 className="font-semibold">Recognized Entities:</h3>
                  <div className="space-y-2">
                    {entities.map((entity, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between rounded-lg border border-slate-200 p-4 dark:border-slate-800"
                      >
                        <div className="flex-1">
                          <p className="font-medium">{entity.text}</p>
                          <p className="text-sm text-slate-500">
                            {entity.subCategory || entity.category}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${getCategoryColor(
                              entity.category
                            )}`}
                          >
                            {entity.category}
                          </span>
                          <span className="text-sm text-slate-500">
                            {Math.round(entity.confidenceScore * 100)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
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