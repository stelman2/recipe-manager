"use client";

import { useState } from "react";
import type { Recipe, CookingHistoryEntry } from "@/types";
import Modal from "./Modal";
import StarRating from "./StarRating";

interface LogCookModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipes: Recipe[];
  defaultRecipeId?: string;
  onSave: (entry: Omit<CookingHistoryEntry, "id">) => void;
}

export default function LogCookModal({
  isOpen,
  onClose,
  recipes,
  defaultRecipeId,
  onSave,
}: LogCookModalProps) {
  const [recipeId, setRecipeId] = useState(defaultRecipeId || "");
  const [cookedAt, setCookedAt] = useState(new Date().toISOString().split("T")[0]);
  const [rating, setRating] = useState(0);
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipeId) return;
    onSave({
      recipeId,
      cookedAt: new Date(cookedAt + "T12:00:00").toISOString(),
      rating: rating > 0 ? rating : undefined,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Log Cooked Meal" maxWidth="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Recipe</label>
          <select
            value={recipeId}
            onChange={(e) => setRecipeId(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            required
          >
            <option value="">Select a recipe...</option>
            {recipes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Date</label>
          <input
            type="date"
            value={cookedAt}
            onChange={(e) => setCookedAt(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Rating</label>
          <StarRating value={rating} onChange={setRating} size="lg" />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Notes (optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="How did it turn out?"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            className="rounded-lg bg-green px-6 py-2 text-sm font-medium text-white hover:bg-green-dark transition-colors"
          >
            Save
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-muted px-6 py-2 text-sm font-medium text-muted-foreground hover:bg-border transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
