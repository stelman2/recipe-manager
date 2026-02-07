"use client";

import { useState } from "react";
import type { Recipe, PantryItem, MealType } from "@/types";
import Modal from "./Modal";
import { ingredientsMatch } from "@/lib/utils";
import { getJumboSearchUrl } from "@/lib/jumbo";

interface RecipeDetailProps {
  recipe: Recipe;
  pantryItems: PantryItem[];
  isOpen: boolean;
  onClose: () => void;
  onCookThis: (recipeId: string) => void;
  onAddToMealPlan: (recipeId: string, date: string, mealType: MealType) => void;
  onEdit: (recipe: Recipe) => void;
  onDelete: (id: string) => void;
}

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MEAL_TYPES: MealType[] = ["breakfast", "lunch", "dinner"];

function getWeekDatesFromMonday(): { label: string; value: string }[] {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diff);
  return DAYS_OF_WEEK.map((name, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return { label: `${name} (${m}/${dd})`, value: `${y}-${m}-${dd}` };
  });
}

export default function RecipeDetail({
  recipe,
  pantryItems,
  isOpen,
  onClose,
  onCookThis,
  onAddToMealPlan,
  onEdit,
  onDelete,
}: RecipeDetailProps) {
  const [showMealPicker, setShowMealPicker] = useState(false);
  const [selectedDay, setSelectedDay] = useState("");
  const [selectedMeal, setSelectedMeal] = useState<MealType>("dinner");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const totalTime = recipe.prepTime + recipe.cookTime;
  const weekDates = getWeekDatesFromMonday();

  const handleAddToMealPlan = () => {
    if (selectedDay) {
      onAddToMealPlan(recipe.id, selectedDay, selectedMeal);
      setShowMealPicker(false);
      setSelectedDay("");
    }
  };

  const handleDelete = () => {
    if (confirmDelete) {
      onDelete(recipe.id);
      onClose();
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={recipe.title} maxWidth="xl">
      <div className="space-y-6">
        {/* Meta info */}
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-orange-light/20 px-3 py-1 text-sm font-medium text-orange-dark">
            {recipe.cuisine}
          </span>
          {recipe.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground">
              {tag}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <span>Prep: {recipe.prepTime} min</span>
          <span>Cook: {recipe.cookTime} min</span>
          <span className="font-medium text-foreground">Total: {totalTime} min</span>
          <span>Serves {recipe.servings}</span>
        </div>

        <p className="text-foreground">{recipe.description}</p>

        {/* YouTube */}
        {recipe.youtubeVideoId && (
          <div className="aspect-video rounded-xl overflow-hidden bg-black">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube-nocookie.com/embed/${recipe.youtubeVideoId}`}
              title={recipe.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
        {!recipe.youtubeVideoId && recipe.youtubeSearchQuery && (
          <a
            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(recipe.youtubeSearchQuery)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-orange hover:text-orange-dark"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
            Search on YouTube
          </a>
        )}

        {/* Ingredients */}
        <div>
          <h3 className="text-base font-semibold text-foreground mb-3">Ingredients</h3>
          <div className="space-y-2">
            {recipe.ingredients.map((ing) => {
              const inPantry = pantryItems.some((p) => ingredientsMatch(p.name, ing.name));
              return (
                <div
                  key={ing.id}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
                    inPantry ? "bg-green/10" : "bg-muted"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {inPantry ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="2.5">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--border)" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                      </svg>
                    )}
                    <span className="text-foreground">{ing.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span>{ing.quantity} {ing.unit}</span>
                    {!inPantry && (
                      <a
                        href={getJumboSearchUrl(ing.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-orange hover:text-orange-dark"
                        title="Search on Jumbo"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Instructions */}
        <div>
          <h3 className="text-base font-semibold text-foreground mb-3">Instructions</h3>
          <ol className="space-y-3">
            {recipe.instructions.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="shrink-0 flex items-center justify-center w-7 h-7 rounded-full bg-orange text-white text-sm font-medium">
                  {i + 1}
                </span>
                <p className="text-foreground text-sm leading-relaxed pt-0.5">{step}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Meal plan picker */}
        {showMealPicker && (
          <div className="rounded-xl border border-border bg-muted p-4 space-y-3">
            <h4 className="text-sm font-medium text-foreground">Add to Meal Plan</h4>
            <div className="flex flex-wrap gap-2">
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              >
                <option value="">Select day...</option>
                {weekDates.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
              <select
                value={selectedMeal}
                onChange={(e) => setSelectedMeal(e.target.value as MealType)}
                className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground capitalize"
              >
                {MEAL_TYPES.map((mt) => (
                  <option key={mt} value={mt}>{mt}</option>
                ))}
              </select>
              <button
                onClick={handleAddToMealPlan}
                disabled={!selectedDay}
                className="rounded-lg bg-orange px-4 py-2 text-sm font-medium text-white hover:bg-orange-dark transition-colors disabled:opacity-50"
              >
                Add
              </button>
              <button
                onClick={() => setShowMealPicker(false)}
                className="rounded-lg bg-muted px-4 py-2 text-sm text-muted-foreground border border-border hover:bg-border transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
          <button
            onClick={() => onCookThis(recipe.id)}
            className="rounded-lg bg-green px-4 py-2 text-sm font-medium text-white hover:bg-green-dark transition-colors"
          >
            I Cooked This!
          </button>
          <button
            onClick={() => setShowMealPicker(true)}
            className="rounded-lg bg-orange px-4 py-2 text-sm font-medium text-white hover:bg-orange-dark transition-colors"
          >
            Add to Meal Plan
          </button>
          <button
            onClick={() => onEdit(recipe)}
            className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            className="rounded-lg bg-accent-red px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
          >
            {confirmDelete ? "Confirm Delete?" : "Delete"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
