"use client";

import { useState } from "react";
import type { Recipe, MealType } from "@/types";
import { useMealPlan } from "@/hooks/useMealPlan";
import { useRecipes } from "@/hooks/useRecipes";
import { usePantry } from "@/hooks/usePantry";
import MealSlot from "./MealSlot";
import GroceryList from "./GroceryList";
import RecipeDetail from "./RecipeDetail";
import LogCookModal from "./LogCookModal";
import LoadingSpinner from "./LoadingSpinner";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MEAL_TYPES: MealType[] = ["breakfast", "lunch", "dinner"];

export default function MealPlanner() {
  const { plan, weekStart, loading, assignMeal, navigateWeek } = useMealPlan();
  const { recipes } = useRecipes();
  const { items: pantryItems } = usePantry();
  const [activePicker, setActivePicker] = useState<string | null>(null);
  const [pickerSearch, setPickerSearch] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [cookRecipeId, setCookRecipeId] = useState<string | null>(null);
  const [showGrocery, setShowGrocery] = useState(false);

  if (loading || !plan) return <LoadingSpinner />;

  const weekEnd = plan.days[plan.days.length - 1]?.date || weekStart;

  return (
    <div>
      {/* Week Navigation */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigateWeek(-1)}
          className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm text-foreground hover:bg-muted transition-colors"
        >
          &larr; Prev
        </button>
        <h2 className="text-base font-semibold text-foreground">
          {weekStart} to {weekEnd}
        </h2>
        <button
          onClick={() => navigateWeek(1)}
          className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm text-foreground hover:bg-muted transition-colors"
        >
          Next &rarr;
        </button>
      </div>

      {/* Weekly Grid - Desktop */}
      <div className="hidden lg:grid grid-cols-7 gap-2 mb-6">
        {plan.days.map((day, dayIdx) => (
          <div key={day.date} className="rounded-xl border border-border bg-card p-3 space-y-2">
            <div className="text-center">
              <div className="text-sm font-semibold text-foreground">{DAY_NAMES[dayIdx]}</div>
              <div className="text-xs text-muted-foreground">{day.date.slice(5)}</div>
            </div>
            {MEAL_TYPES.map((mt) => {
              const pickerId = `${day.date}-${mt}`;
              return (
                <MealSlot
                  key={mt}
                  mealType={mt}
                  assignment={day.meals[mt]}
                  recipes={recipes}
                  onAssign={(recipeId, servings) =>
                    assignMeal(day.date, mt, { recipeId, servings })
                  }
                  onClear={() => assignMeal(day.date, mt, null)}
                  onViewRecipe={setSelectedRecipe}
                  showPicker={activePicker === pickerId}
                  onTogglePicker={() => {
                    setActivePicker(activePicker === pickerId ? null : pickerId);
                    setPickerSearch("");
                  }}
                  searchQuery={activePicker === pickerId ? pickerSearch : ""}
                  onSearchChange={setPickerSearch}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Weekly Grid - Mobile */}
      <div className="lg:hidden space-y-3 mb-6">
        {plan.days.map((day, dayIdx) => (
          <div key={day.date} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold text-foreground">{DAY_NAMES[dayIdx]}</span>
              <span className="text-sm text-muted-foreground">{day.date}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {MEAL_TYPES.map((mt) => {
                const pickerId = `${day.date}-${mt}`;
                return (
                  <MealSlot
                    key={mt}
                    mealType={mt}
                    assignment={day.meals[mt]}
                    recipes={recipes}
                    onAssign={(recipeId, servings) =>
                      assignMeal(day.date, mt, { recipeId, servings })
                    }
                    onClear={() => assignMeal(day.date, mt, null)}
                    onViewRecipe={setSelectedRecipe}
                    showPicker={activePicker === pickerId}
                    onTogglePicker={() => {
                      setActivePicker(activePicker === pickerId ? null : pickerId);
                      setPickerSearch("");
                    }}
                    searchQuery={activePicker === pickerId ? pickerSearch : ""}
                    onSearchChange={setPickerSearch}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Grocery List Toggle */}
      <div className="border-t border-border pt-4">
        <button
          onClick={() => setShowGrocery(!showGrocery)}
          className="rounded-lg bg-orange px-4 py-2 text-sm font-medium text-white hover:bg-orange-dark transition-colors"
        >
          {showGrocery ? "Hide Grocery List" : "Generate Grocery List"}
        </button>
        {showGrocery && (
          <div className="mt-4">
            <GroceryList plan={plan} recipes={recipes} pantryItems={pantryItems} />
          </div>
        )}
      </div>

      {/* Recipe Detail Modal */}
      {selectedRecipe && (
        <RecipeDetail
          recipe={selectedRecipe}
          pantryItems={pantryItems}
          isOpen={!!selectedRecipe}
          onClose={() => setSelectedRecipe(null)}
          onCookThis={(id) => {
            setSelectedRecipe(null);
            setCookRecipeId(id);
          }}
          onAddToMealPlan={async (recipeId, date, mealType) => {
            await assignMeal(date, mealType, { recipeId, servings: 4 });
          }}
          onEdit={() => {}}
          onDelete={() => {}}
        />
      )}

      {/* Cook Modal */}
      {cookRecipeId && (
        <LogCookModal
          isOpen={!!cookRecipeId}
          onClose={() => setCookRecipeId(null)}
          recipes={recipes}
          defaultRecipeId={cookRecipeId}
          onSave={async () => {
            setCookRecipeId(null);
          }}
        />
      )}
    </div>
  );
}
