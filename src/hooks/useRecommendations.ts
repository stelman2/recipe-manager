"use client";

import { useState, useEffect, useCallback } from "react";
import type { RecipeRecommendation } from "@/types";

export function useRecommendations() {
  const [recommendations, setRecommendations] = useState<RecipeRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = useCallback(async (limit = 8) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/recommendations?limit=${limit}`);
      const data = await res.json();
      setRecommendations(data);
      setError(null);
    } catch {
      setError("Failed to load recommendations");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  return { recommendations, loading, error, fetchRecommendations };
}
