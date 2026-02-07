"use client";

import { useState, useMemo } from "react";
import type { Recipe, MealType } from "@/types";
import { useRecipes } from "@/hooks/useRecipes";
import { usePantry } from "@/hooks/usePantry";
import { useMealPlan } from "@/hooks/useMealPlan";
import { useCookingHistory } from "@/hooks/useCookingHistory";
import RecipeCard from "./RecipeCard";
import RecipeDetail from "./RecipeDetail";
import RecipeForm from "./RecipeForm";
import LogCookModal from "./LogCookModal";
import LoadingSpinner from "./LoadingSpinner";
import EmptyState from "./EmptyState";

const CUISINES = ["All", "Italian", "Mexican", "Dutch", "Asian", "Mediterranean", "Indian"];

export default function RecipeBrowser() {
  const { recipes, loading, addRecipe, updateRecipe, deleteRecipe } = useRecipes();
  const { items: pantryItems } = usePantry();
  const { assignMeal } = useMealPlan();
  const { logMeal } = useCookingHistory();

  const [search, setSearch] = useState("");
  const [cuisineFilter, setCuisineFilter] = useState("All");
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | undefined>(undefined);
  const [cookRecipeId, setCookRecipeId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let result = recipes;
    if (cuisineFilter !== "All") {
      result = result.filter((r) => r.cuisine === cuisineFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return result;
  }, [recipes, cuisineFilter, search]);

  const handleSave = async (recipe: Omit<Recipe, "id" | "createdAt">) => {
    if (editingRecipe) {
      await updateRecipe(editingRecipe.id, recipe);
    } else {
      await addRecipe(recipe);
    }
    setEditingRecipe(undefined);
  };

  const handleEdit = (recipe: Recipe) => {
    setSelectedRecipe(null);
    setEditingRecipe(recipe);
    setShowForm(true);
  };

  const handleAddToMealPlan = async (recipeId: string, date: string, mealType: MealType) => {
    await assignMeal(date, mealType, { recipeId, servings: 4 });
  };

  const handleCookThis = (recipeId: string) => {
    setSelectedRecipe(null);
    setCookRecipeId(recipeId);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search recipes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto">
          {CUISINES.map((c) => (
            <button
              key={c}
              onClick={() => setCuisineFilter(c)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                cuisineFilter === c
                  ? "bg-orange text-white"
                  : "bg-muted text-muted-foreground hover:bg-border"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Recipe Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
            </svg>
          }
          title={search || cuisineFilter !== "All" ? "No recipes found" : "No recipes yet"}
          description={
            search || cuisineFilter !== "All"
              ? "Try adjusting your search or filters."
              : "Add your first recipe to get started!"
          }
          action={
            <button
              onClick={() => {
                setEditingRecipe(undefined);
                setShowForm(true);
              }}
              className="rounded-lg bg-orange px-4 py-2 text-sm font-medium text-white hover:bg-orange-dark transition-colors"
            >
              Add Recipe
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onClick={() => setSelectedRecipe(recipe)}
            />
          ))}
        </div>
      )}

      {/* FAB */}
      <button
        onClick={() => {
          setEditingRecipe(undefined);
          setShowForm(true);
        }}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-orange text-white shadow-lg hover:bg-orange-dark transition-colors flex items-center justify-center z-30"
        title="Add Recipe"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>

      {/* Detail Modal */}
      {selectedRecipe && (
        <RecipeDetail
          recipe={selectedRecipe}
          pantryItems={pantryItems}
          isOpen={!!selectedRecipe}
          onClose={() => setSelectedRecipe(null)}
          onCookThis={handleCookThis}
          onAddToMealPlan={handleAddToMealPlan}
          onEdit={handleEdit}
          onDelete={async (id) => {
            await deleteRecipe(id);
            setSelectedRecipe(null);
          }}
        />
      )}

      {/* Form Modal */}
      {showForm && (
        <RecipeForm
          isOpen={showForm}
          onClose={() => {
            setShowForm(false);
            setEditingRecipe(undefined);
          }}
          onSave={handleSave}
          initial={editingRecipe}
        />
      )}

      {/* Cook Modal */}
      {cookRecipeId && (
        <LogCookModal
          isOpen={!!cookRecipeId}
          onClose={() => setCookRecipeId(null)}
          recipes={recipes}
          defaultRecipeId={cookRecipeId}
          onSave={async (entry) => {
            await logMeal(entry);
            setCookRecipeId(null);
          }}
        />
      )}
    </div>
  );
}
