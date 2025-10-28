import Link from "next/link";
import {
  Mic,
  Volume2,
  FileText,
  Brain,
  Heart,
  FileSpreadsheet,
  Pizza,
} from "lucide-react";

const tools = [
  {
    title: "Speech to Text",
    description: "Convert spoken audio into written text with high accuracy",
    icon: Mic,
    href: "/speech-to-text",
    color: "bg-blue-500",
  },
  {
    title: "Text to Speech",
    description: "Generate natural-sounding speech from text input",
    icon: Volume2,
    href: "/text-to-speech",
    color: "bg-purple-500",
  },
  {
    title: "Named Entity Recognition",
    description: "Extract and classify entities from text (people, places, organizations)",
    icon: Brain,
    href: "/named-entity-recognition",
    color: "bg-green-500",
  },
  {
    title: "Sentiment Analysis",
    description: "Analyze text to determine emotional tone and sentiment",
    icon: Heart,
    href: "/sentiment-analysis",
    color: "bg-pink-500",
  },
  {
    title: "Document Intelligence",
    description: "Extract structured data from documents, forms, and receipts",
    icon: FileSpreadsheet,
    href: "/document-intelligence",
    color: "bg-orange-500",
  },
  {
    title: "Pizza Toppings",
    description: "Browse available pizza toppings with dietary information",
    icon: Pizza,
    href: "/pizza-toppings",
    color: "bg-red-500",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <main className="container mx-auto px-4 py-16">
        <div className="mb-16 text-center">
          <h1 className="mb-4 text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Azure AI Foundry Showcase
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-slate-600 dark:text-slate-400">
            Explore powerful AI capabilities from Azure AI Foundry. Click on any
            tool below to see it in action.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="group relative overflow-hidden rounded-2xl bg-white p-8 shadow-lg transition-all hover:scale-105 hover:shadow-xl dark:bg-slate-800"
              >
                <div
                  className={`mb-4 inline-flex rounded-xl ${tool.color} p-3 text-white`}
                >
                  <Icon className="h-8 w-8" />
                </div>
                <h2 className="mb-2 text-2xl font-semibold text-slate-900 dark:text-slate-50">
                  {tool.title}
                </h2>
                <p className="text-slate-600 dark:text-slate-400">
                  {tool.description}
                </p>
                <div className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-blue-500 to-purple-500 transition-all group-hover:w-full" />
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
