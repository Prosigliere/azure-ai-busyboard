"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Check, X, Flame, Wheat } from "lucide-react";
import Link from "next/link";

interface Topping {
  id: number;
  name: string;
  description: string;
  kosher: boolean;
  spicy: boolean;
  gluten_free: boolean;
}

export default function PizzaToppingsPage() {
  const [toppings, setToppings] = useState<Topping[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "kosher" | "spicy" | "gluten_free">("all");

  useEffect(() => {
    async function fetchToppings() {
      try {
        const response = await fetch("/api/pizza-toppings");
        if (!response.ok) {
          throw new Error("Failed to fetch toppings");
        }
        const data = await response.json();
        setToppings(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    }

    fetchToppings();
  }, []);

  const filteredToppings = toppings.filter((topping) => {
    if (filter === "all") return true;
    return topping[filter] === true;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <main className="container mx-auto px-4 py-16">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <div className="mb-12 text-center">
          <h1 className="mb-4 text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Pizza Toppings
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-slate-600 dark:text-slate-400">
            Browse our selection of delicious pizza toppings with detailed
            dietary information
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="mb-8 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => setFilter("all")}
            className={`rounded-full px-6 py-2 font-medium transition-all ${
              filter === "all"
                ? "bg-red-500 text-white shadow-lg"
                : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            All Toppings
          </button>
          <button
            onClick={() => setFilter("kosher")}
            className={`rounded-full px-6 py-2 font-medium transition-all ${
              filter === "kosher"
                ? "bg-blue-500 text-white shadow-lg"
                : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            Kosher
          </button>
          <button
            onClick={() => setFilter("spicy")}
            className={`rounded-full px-6 py-2 font-medium transition-all ${
              filter === "spicy"
                ? "bg-orange-500 text-white shadow-lg"
                : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            Spicy
          </button>
          <button
            onClick={() => setFilter("gluten_free")}
            className={`rounded-full px-6 py-2 font-medium transition-all ${
              filter === "gluten_free"
                ? "bg-green-500 text-white shadow-lg"
                : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            Gluten Free
          </button>
        </div>

        {loading && (
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-red-500 border-r-transparent"></div>
            <p className="mt-4 text-slate-600 dark:text-slate-400">
              Loading toppings...
            </p>
          </div>
        )}

        {error && (
          <div className="mx-auto max-w-md rounded-lg bg-red-50 p-6 text-center dark:bg-red-900/20">
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="mb-4 text-center text-sm text-slate-600 dark:text-slate-400">
              Showing {filteredToppings.length} of {toppings.length} toppings
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredToppings.map((topping) => (
                <div
                  key={topping.id}
                  className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg transition-all hover:scale-105 hover:shadow-xl dark:bg-slate-800"
                >
                  <h3 className="mb-2 text-xl font-bold text-slate-900 dark:text-slate-50">
                    {topping.name}
                  </h3>
                  <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
                    {topping.description}
                  </p>

                  {/* Dietary Tags */}
                  <div className="flex flex-wrap gap-2">
                    {topping.kosher && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                        <Check className="h-3 w-3" />
                        Kosher
                      </span>
                    )}
                    {topping.spicy && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-700 dark:bg-orange-900/30 dark:text-orange-300">
                        <Flame className="h-3 w-3" />
                        Spicy
                      </span>
                    )}
                    {topping.gluten_free && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-300">
                        <Wheat className="h-3 w-3" />
                        Gluten Free
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-red-500 to-orange-500 transition-all group-hover:w-full" />
                </div>
              ))}
            </div>

            {filteredToppings.length === 0 && (
              <div className="mx-auto max-w-md rounded-lg bg-slate-100 p-8 text-center dark:bg-slate-800">
                <p className="text-slate-600 dark:text-slate-400">
                  No toppings match the selected filter.
                </p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
