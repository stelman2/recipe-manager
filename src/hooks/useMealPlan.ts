"use client";

import { useState, useEffect, useCallback } from "react";
import type { WeeklyMealPlan, MealType, MealAssignment } from "@/types";

function getCurrentWeekStart(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diff);
  const y = monday.getFullYear();
  const m = String(monday.getMonth() + 1).padStart(2, "0");
  const d = String(monday.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function useMealPlan() {
  const [weekStart, setWeekStart] = useState(getCurrentWeekStart);
  const [plan, setPlan] = useState<WeeklyMealPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPlan = useCallback(async (ws?: string) => {
    const target = ws || weekStart;
    setLoading(true);
    try {
      const res = await fetch(`/api/meal-plan?weekStart=${target}`);
      const data = await res.json();
      setPlan(data);
      setError(null);
    } catch {
      setError("Failed to load meal plan");
    } finally {
      setLoading(false);
    }
  }, [weekStart]);

  useEffect(() => {
    fetchPlan();
  }, [fetchPlan]);

  const assignMeal = async (date: string, mealType: MealType, assignment: MealAssignment | null) => {
    const res = await fetch("/api/meal-plan", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "assign", date, mealType, assignment }),
    });
    await res.json();
    await fetchPlan();
  };

  const navigateWeek = (direction: -1 | 1) => {
    const d = new Date(weekStart + "T00:00:00");
    d.setDate(d.getDate() + direction * 7);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const newStart = `${y}-${m}-${day}`;
    setWeekStart(newStart);
  };

  return { plan, weekStart, loading, error, fetchPlan, assignMeal, navigateWeek };
}
