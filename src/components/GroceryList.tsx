"use client";

import type { Recipe, PantryItem, WeeklyMealPlan, GroceryListItem } from "@/types";
import { ingredientsMatch, normalizeIngredientName } from "@/lib/utils";
import { getJumboSearchUrl } from "@/lib/jumbo";

interface GroceryListProps {
  plan: WeeklyMealPlan;
  recipes: Recipe[];
  pantryItems: PantryItem[];
}

function generateGroceryList(
  plan: WeeklyMealPlan,
  recipes: Recipe[],
  pantryItems: PantryItem[]
): GroceryListItem[] {
  const recipeMap = new Map(recipes.map((r) => [r.id, r]));
  const needed: Record<string, { quantity: number; unit: string; category: string }> = {};

  for (const day of plan.days) {
    for (const mealType of ["breakfast", "lunch", "dinner"] as const) {
      const assignment = day.meals[mealType];
      if (!assignment) continue;
      const recipe = recipeMap.get(assignment.recipeId);
      if (!recipe) continue;

      const scale = assignment.servings / recipe.servings;
      for (const ing of recipe.ingredients) {
        const key = normalizeIngredientName(ing.name);
        if (!needed[key]) {
          needed[key] = { quantity: 0, unit: ing.unit, category: ing.category };
        }
        needed[key].quantity += ing.quantity * scale;
      }
    }
  }

  return Object.entries(needed).map(([name, { quantity, unit, category }]) => {
    const pantryMatch = pantryItems.find((p) => ingredientsMatch(p.name, name));
    const pantryQty = pantryMatch ? pantryMatch.quantity : 0;
    return {
      ingredientName: name,
      neededQuantity: Math.round(quantity * 100) / 100,
      unit,
      category,
      pantryQuantity: pantryQty,
      inPantry: pantryMatch != null && pantryQty > 0,
      jumboSearchUrl: getJumboSearchUrl(name),
    };
  });
}

export default function GroceryList({ plan, recipes, pantryItems }: GroceryListProps) {
  const items = generateGroceryList(plan, recipes, pantryItems);

  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-4">
        Assign meals to your plan to generate a grocery list.
      </p>
    );
  }

  const toBuy = items.filter((i) => !i.inPantry);
  const inPantry = items.filter((i) => i.inPantry);

  return (
    <div className="space-y-4">
      {toBuy.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-foreground mb-2">
            To Buy ({toBuy.length})
          </h4>
          <div className="space-y-1">
            {toBuy.map((item) => (
              <div
                key={item.ingredientName}
                className="flex items-center justify-between rounded-lg bg-card border border-border px-3 py-2 text-sm"
              >
                <span className="text-foreground capitalize">{item.ingredientName}</span>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span>
                    {item.neededQuantity} {item.unit}
                  </span>
                  <a
                    href={item.jumboSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-orange hover:text-orange-dark"
                    title="Search on Jumbo"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {inPantry.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-green mb-2">
            In Pantry ({inPantry.length})
          </h4>
          <div className="space-y-1">
            {inPantry.map((item) => (
              <div
                key={item.ingredientName}
                className="flex items-center justify-between rounded-lg bg-green/5 border border-green/20 px-3 py-2 text-sm"
              >
                <div className="flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span className="text-foreground capitalize">{item.ingredientName}</span>
                </div>
                <span className="text-muted-foreground">
                  {item.neededQuantity} {item.unit} (have {item.pantryQuantity})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
