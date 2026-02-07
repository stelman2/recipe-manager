"use client";

import { useState, useEffect, useCallback } from "react";
import type { Recipe } from "@/types";

export function useRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecipes = useCallback(async (params?: {
    search?: string;
    cuisine?: string;
    tags?: string;
  }) => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (params?.search) query.set("search", params.search);
      if (params?.cuisine) query.set("cuisine", params.cuisine);
      if (params?.tags) query.set("tags", params.tags);
      const res = await fetch(`/api/recipes?${query.toString()}`);
      const data = await res.json();
      setRecipes(data);
      setError(null);
    } catch {
      setError("Failed to load recipes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  const addRecipe = async (recipe: Omit<Recipe, "id" | "createdAt">) => {
    const res = await fetch("/api/recipes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(recipe),
    });
    const newRecipe = await res.json();
    setRecipes((prev) => [...prev, newRecipe]);
    return newRecipe;
  };

  const updateRecipe = async (id: string, updates: Partial<Recipe>) => {
    const res = await fetch("/api/recipes", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...updates }),
    });
    const updated = await res.json();
    setRecipes((prev) => prev.map((r) => (r.id === id ? updated : r)));
    return updated;
  };

  const deleteRecipe = async (id: string) => {
    await fetch(`/api/recipes?id=${id}`, { method: "DELETE" });
    setRecipes((prev) => prev.filter((r) => r.id !== id));
  };

  return { recipes, loading, error, fetchRecipes, addRecipe, updateRecipe, deleteRecipe };
}
