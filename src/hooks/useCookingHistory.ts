"use client";

import { useState, useEffect, useCallback } from "react";
import type { CookingHistoryEntry } from "@/types";

export function useCookingHistory() {
  const [entries, setEntries] = useState<CookingHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cooking-history");
      const data = await res.json();
      setEntries(data);
      setError(null);
    } catch {
      setError("Failed to load cooking history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const logMeal = async (entry: Omit<CookingHistoryEntry, "id">) => {
    const res = await fetch("/api/cooking-history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
    });
    const newEntry = await res.json();
    setEntries((prev) => [...prev, newEntry]);
    return newEntry;
  };

  return { entries, loading, error, fetchHistory, logMeal };
}
