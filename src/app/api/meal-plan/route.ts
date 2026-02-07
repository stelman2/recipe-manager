import { NextRequest, NextResponse } from "next/server";
import { getMealPlan, assignMeal, updateMealPlan } from "@/lib/data";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const weekStart = searchParams.get("weekStart") || undefined;
    const plan = await getMealPlan(weekStart);
    return NextResponse.json(plan);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch meal plan" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.action === "assign") {
      const result = await assignMeal(
        body.date,
        body.mealType,
        body.assignment
      );
      return NextResponse.json(result);
    } else if (body.action === "updateWeek") {
      const result = await updateMealPlan(body.plan);
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update meal plan" },
      { status: 500 }
    );
  }
}
