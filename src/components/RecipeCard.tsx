"use client";

import type { Recipe } from "@/types";

const cuisineColors: Record<string, string> = {
  Italian: "border-t-red-400",
  Mexican: "border-t-lime-500",
  Dutch: "border-t-amber-500",
  Asian: "border-t-teal-500",
  Mediterranean: "border-t-olive-500",
  Indian: "border-t-yellow-600",
};

interface RecipeCardProps {
  recipe: Recipe;
  onClick: () => void;
}

export default function RecipeCard({ recipe, onClick }: RecipeCardProps) {
  const topBorder = cuisineColors[recipe.cuisine] || "border-t-orange";
  const totalTime = recipe.prepTime + recipe.cookTime;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-xl border border-border ${topBorder} border-t-4 bg-card p-4 shadow-sm hover:shadow-md transition-shadow`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-semibold text-foreground leading-tight line-clamp-2">
          {recipe.title}
        </h3>
        <span className="shrink-0 rounded-full bg-orange-light/20 px-2 py-0.5 text-xs font-medium text-orange-dark">
          {recipe.cuisine}
        </span>
      </div>
      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
        {recipe.description}
      </p>
      {recipe.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {recipe.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
          </svg>
          {totalTime} min
        </span>
        <span className="flex items-center gap-1">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4-4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" />
          </svg>
          {recipe.servings}
        </span>
        <span className="flex items-center gap-1">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
          {recipe.ingredients.length} items
        </span>
      </div>
    </button>
  );
}
