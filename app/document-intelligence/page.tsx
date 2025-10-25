"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { FileSpreadsheet, Loader2, Upload } from "lucide-react";
import { BackButton } from "@/components/back-button";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface DocumentField {
  name: string;
  value: string | number | Date | null;
  confidence: number;
  type: string;
}

interface DocumentResult {
  docType: string;
  fields: DocumentField[];
  confidence: number;
}

const DOCUMENT_MODELS = [
  { id: "prebuilt-invoice", label: "Invoice" },
  { id: "prebuilt-receipt", label: "Receipt" },
  { id: "prebuilt-idDocument", label: "ID Document" },
  { id: "prebuilt-businessCard", label: "Business Card" },
  { id: "prebuilt-layout", label: "Layout Analysis" },
];

export default function DocumentIntelligencePage() {
  const [result, setResult] = useState<DocumentResult | null>(null);
  const [selectedModel, setSelectedModel] = useState(DOCUMENT_MODELS[0]?.id || "");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const mutation = useMutation({
    mutationFn: async ({
      file,
      modelId,
    }: {
      file: File;
      modelId: string;
    }) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("modelId", modelId);

      const response = await fetch("/api/document-intelligence", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to analyze document");
      }

      return response.json();
    },
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFile && selectedModel) {
      mutation.mutate({ file: selectedFile, modelId: selectedModel });
    }
  };

  const formatValue = (value: string | number | Date | null): string => {
    if (value === null) return "N/A";
    if (value instanceof Date) return value.toLocaleDateString();
    return String(value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <BackButton />
        <div className="mx-auto mt-8 max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-6 w-6 text-orange-500" />
                Document Intelligence
              </CardTitle>
              <CardDescription>
                Upload a document to extract structured data using Azure AI.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="model">Document Type</Label>
                  <select
                    id="model"
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 dark:border-slate-800 dark:bg-slate-950 dark:ring-offset-slate-950 dark:focus-visible:ring-slate-300"
                  >
                    {DOCUMENT_MODELS.map((model) => (
                      <option key={model.id} value={model.id}>
                        {model.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="file">Upload Document</Label>
                  <div className="flex items-center gap-4">
                    <input
                      id="file"
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.tiff"
                      onChange={handleFileChange}
                      className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium dark:border-slate-800 dark:bg-slate-950"
                    />
                  </div>
                  <p className="text-xs text-slate-500">
                    Supported formats: PDF, PNG, JPG, JPEG, TIFF
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={!selectedFile || mutation.isPending}
                  className="w-full bg-orange-500 hover:bg-orange-600"
                >
                  {mutation.isPending ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Upload className="h-5 w-5" />
                      Analyze Document
                    </>
                  )}
                </Button>
              </form>

              {result && (
                <div className="mt-6 space-y-4">
                  <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">Document Type:</h3>
                      <span className="rounded-full bg-orange-100 px-3 py-1 text-sm font-medium text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                        {result.docType}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-sm">
                      <span className="text-slate-500">Confidence:</span>
                      <span className="font-medium">
                        {Math.round(result.confidence * 100)}%
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-3 font-semibold">Extracted Fields:</h3>
                    <div className="space-y-2">
                      {result.fields.map((field, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between rounded-lg border border-slate-200 p-4 dark:border-slate-800"
                        >
                          <div className="flex-1">
                            <p className="font-medium capitalize">
                              {field.name.replace(/([A-Z])/g, " $1").trim()}
                            </p>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              {formatValue(field.value)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-slate-500">{field.type}</p>
                            <p className="text-sm font-medium">
                              {Math.round(field.confidence * 100)}%
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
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