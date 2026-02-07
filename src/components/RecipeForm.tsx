"use client";

import { useState } from "react";
import type { Recipe, Ingredient } from "@/types";
import Modal from "./Modal";
import { v4 as uuidv4 } from "uuid";

interface RecipeFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (recipe: Omit<Recipe, "id" | "createdAt">) => void;
  initial?: Recipe;
}

const CUISINES = ["Italian", "Mexican", "Dutch", "Asian", "Mediterranean", "Indian", "Other"];
const CATEGORIES = ["vegetables", "meat", "seafood", "dairy", "pasta", "grains", "spices", "herbs", "oils", "sauces", "condiments", "canned", "baking", "nuts", "legumes", "fruit", "bread", "other"];

function emptyIngredient(): Ingredient {
  return { id: uuidv4(), name: "", quantity: 0, unit: "pcs", category: "other" };
}

export default function RecipeForm({ isOpen, onClose, onSave, initial }: RecipeFormProps) {
  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [cuisine, setCuisine] = useState(initial?.cuisine || "Italian");
  const [tags, setTags] = useState(initial?.tags.join(", ") || "");
  const [servings, setServings] = useState(initial?.servings || 4);
  const [prepTime, setPrepTime] = useState(initial?.prepTime || 15);
  const [cookTime, setCookTime] = useState(initial?.cookTime || 30);
  const [ingredients, setIngredients] = useState<Ingredient[]>(
    initial?.ingredients.length ? initial.ingredients : [emptyIngredient()]
  );
  const [instructions, setInstructions] = useState<string[]>(
    initial?.instructions.length ? initial.instructions : [""]
  );
  const [youtubeVideoId, setYoutubeVideoId] = useState(initial?.youtubeVideoId || "");
  const [youtubeSearchQuery, setYoutubeSearchQuery] = useState(initial?.youtubeSearchQuery || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      description: description.trim(),
      cuisine,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      servings,
      prepTime,
      cookTime,
      ingredients: ingredients.filter((ing) => ing.name.trim()),
      instructions: instructions.filter((s) => s.trim()),
      youtubeVideoId: youtubeVideoId.trim() || null,
      youtubeSearchQuery: youtubeSearchQuery.trim() || null,
      imageUrl: initial?.imageUrl || null,
    });
    onClose();
  };

  const updateIngredient = (idx: number, field: keyof Ingredient, value: string | number) => {
    setIngredients((prev) =>
      prev.map((ing, i) => (i === idx ? { ...ing, [field]: value } : ing))
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initial ? "Edit Recipe" : "New Recipe"} maxWidth="xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Cuisine, Tags, Servings, Times */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Cuisine</label>
            <select
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {CUISINES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Servings</label>
            <input
              type="number"
              min={1}
              value={servings}
              onChange={(e) => setServings(parseInt(e.target.value) || 1)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Prep (min)</label>
            <input
              type="number"
              min={0}
              value={prepTime}
              onChange={(e) => setPrepTime(parseInt(e.target.value) || 0)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Cook (min)</label>
            <input
              type="number"
              min={0}
              value={cookTime}
              onChange={(e) => setCookTime(parseInt(e.target.value) || 0)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Tags (comma separated)</label>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="e.g. quick, comfort-food, vegetarian"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Ingredients */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-muted-foreground">Ingredients</label>
            <button
              type="button"
              onClick={() => setIngredients((prev) => [...prev, emptyIngredient()])}
              className="text-sm text-orange hover:text-orange-dark"
            >
              + Add
            </button>
          </div>
          <div className="space-y-2">
            {ingredients.map((ing, idx) => (
              <div key={ing.id} className="flex gap-2 items-start">
                <input
                  placeholder="Name"
                  value={ing.name}
                  onChange={(e) => updateIngredient(idx, "name", e.target.value)}
                  className="flex-1 rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <input
                  type="number"
                  placeholder="Qty"
                  value={ing.quantity || ""}
                  onChange={(e) => updateIngredient(idx, "quantity", parseFloat(e.target.value) || 0)}
                  className="w-20 rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <input
                  placeholder="Unit"
                  value={ing.unit}
                  onChange={(e) => updateIngredient(idx, "unit", e.target.value)}
                  className="w-16 rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <select
                  value={ing.category}
                  onChange={(e) => updateIngredient(idx, "category", e.target.value)}
                  className="w-28 rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                {ingredients.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setIngredients((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-accent-red hover:opacity-70 p-1"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Instructions */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-muted-foreground">Instructions</label>
            <button
              type="button"
              onClick={() => setInstructions((prev) => [...prev, ""])}
              className="text-sm text-orange hover:text-orange-dark"
            >
              + Add Step
            </button>
          </div>
          <div className="space-y-2">
            {instructions.map((step, idx) => (
              <div key={idx} className="flex gap-2 items-start">
                <span className="shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-orange text-white text-xs font-medium mt-1.5">
                  {idx + 1}
                </span>
                <textarea
                  value={step}
                  onChange={(e) =>
                    setInstructions((prev) => prev.map((s, i) => (i === idx ? e.target.value : s)))
                  }
                  rows={2}
                  className="flex-1 rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                {instructions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setInstructions((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-accent-red hover:opacity-70 p-1 mt-1"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* YouTube */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">YouTube Video ID</label>
            <input
              value={youtubeVideoId}
              onChange={(e) => setYoutubeVideoId(e.target.value)}
              placeholder="e.g. D_2DBLAt57c"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">YouTube Search Query</label>
            <input
              value={youtubeSearchQuery}
              onChange={(e) => setYoutubeSearchQuery(e.target.value)}
              placeholder="e.g. carbonara recipe"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            className="rounded-lg bg-orange px-6 py-2 text-sm font-medium text-white hover:bg-orange-dark transition-colors"
          >
            {initial ? "Save Changes" : "Create Recipe"}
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
