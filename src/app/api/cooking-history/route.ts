import { NextRequest, NextResponse } from "next/server";
import { getCookingHistory, logCookedMeal } from "@/lib/data";

export async function GET() {
  try {
    const history = await getCookingHistory();
    return NextResponse.json(history);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch cooking history" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const entry = await logCookedMeal(body);
    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to log cooked meal" },
      { status: 500 }
    );
  }
}
