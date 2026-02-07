"use client";

import type { MealAssignment, MealType, Recipe } from "@/types";

interface MealSlotProps {
  mealType: MealType;
  assignment: MealAssignment | null;
  recipes: Recipe[];
  onAssign: (recipeId: string, servings: number) => void;
  onClear: () => void;
  onViewRecipe: (recipe: Recipe) => void;
  showPicker: boolean;
  onTogglePicker: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

const mealLabels: Record<MealType, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
};

const mealEmoji: Record<MealType, string> = {
  breakfast: "\u2600",
  lunch: "\uD83C\uDF1E",
  dinner: "\uD83C\uDF19",
};

export default function MealSlot({
  mealType,
  assignment,
  recipes,
  onAssign,
  onClear,
  onViewRecipe,
  showPicker,
  onTogglePicker,
  searchQuery,
  onSearchChange,
}: MealSlotProps) {
  const assignedRecipe = assignment
    ? recipes.find((r) => r.id === assignment.recipeId)
    : null;

  const filteredRecipes = searchQuery.trim()
    ? recipes.filter((r) =>
        r.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : recipes;

  return (
    <div className="space-y-1">
      <div className="text-xs font-medium text-muted-foreground">
        {mealEmoji[mealType]} {mealLabels[mealType]}
      </div>
      {assignment && assignedRecipe ? (
        <div className="rounded-lg bg-orange/10 border border-orange/20 px-2 py-1.5 text-xs">
          <div className="flex items-center justify-between gap-1">
            <button
              onClick={() => onViewRecipe(assignedRecipe)}
              className="text-foreground font-medium hover:text-orange truncate text-left"
            >
              {assignedRecipe.title}
            </button>
            <button
              onClick={onClear}
              className="shrink-0 text-muted-foreground hover:text-accent-red"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={onTogglePicker}
          className="w-full rounded-lg border-2 border-dashed border-border px-2 py-2 text-xs text-muted-foreground hover:border-orange hover:text-orange transition-colors"
        >
          + Add
        </button>
      )}
      {showPicker && (
        <div className="rounded-lg border border-border bg-card shadow-lg p-2 space-y-1 max-h-48 overflow-y-auto">
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded border border-border bg-background px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            autoFocus
          />
          {filteredRecipes.map((r) => (
            <button
              key={r.id}
              onClick={() => {
                onAssign(r.id, r.servings);
                onTogglePicker();
              }}
              className="w-full text-left rounded px-2 py-1 text-xs text-foreground hover:bg-muted transition-colors truncate"
            >
              {r.title}
            </button>
          ))}
          {filteredRecipes.length === 0 && (
            <p className="text-xs text-muted-foreground py-1 text-center">No recipes found</p>
          )}
        </div>
      )}
    </div>
  );
}
