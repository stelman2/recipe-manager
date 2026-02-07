"use client";

import { useState, useEffect, useCallback } from "react";
import type { PantryItem } from "@/types";

export function usePantry() {
  const [items, setItems] = useState<PantryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPantry = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/pantry");
      const data = await res.json();
      setItems(data);
      setError(null);
    } catch {
      setError("Failed to load pantry");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPantry();
  }, [fetchPantry]);

  const addItem = async (item: Omit<PantryItem, "id" | "addedAt">) => {
    const res = await fetch("/api/pantry", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add", item }),
    });
    const newItem = await res.json();
    setItems((prev) => [...prev, newItem]);
    return newItem;
  };

  const addBulk = async (newItems: Omit<PantryItem, "id" | "addedAt">[]) => {
    const res = await fetch("/api/pantry", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "addBulk", items: newItems }),
    });
    const added = await res.json();
    setItems((prev) => [...prev, ...added]);
    return added;
  };

  const updateItem = async (id: string, updates: Partial<PantryItem>) => {
    const res = await fetch("/api/pantry", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update", id, updates }),
    });
    const updated = await res.json();
    setItems((prev) => prev.map((p) => (p.id === id ? updated : p)));
    return updated;
  };

  const removeItem = async (id: string) => {
    await fetch("/api/pantry", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "remove", id }),
    });
    setItems((prev) => prev.filter((p) => p.id !== id));
  };

  return { items, loading, error, fetchPantry, addItem, addBulk, updateItem, removeItem };
}
