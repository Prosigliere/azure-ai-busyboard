import { NextResponse } from "next/server";

const PIZZA_API_BASE_URL =
  "https://prosigliere-pizza-47901888500.us-central1.run.app";

export async function GET() {
  try {
    const apiKey = process.env.PIZZA_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "PIZZA_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const response = await fetch(`${PIZZA_API_BASE_URL}/topping`, {
      headers: {
        "x-api-key": apiKey,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Pizza API returned ${response.status}`);
    }

    const toppings = await response.json();
    return NextResponse.json(toppings);
  } catch (error) {
    console.error("Error fetching pizza toppings:", error);
    return NextResponse.json(
      { error: "Failed to fetch pizza toppings" },
      { status: 500 }
    );
  }
}
