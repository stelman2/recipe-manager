import { getRecipes, getPantry, getCookingHistory } from "./data";
import { calculatePantryMatch } from "./utils";
import { RecipeRecommendation, Recipe, PantryItem, CookingHistoryEntry } from "@/types";

const CUISINE_ADJACENCY: Record<string, string[]> = {
  Italian: ["Mediterranean"],
  Mediterranean: ["Italian", "Greek"],
  Mexican: ["Tex-Mex"],
  Asian: ["Japanese", "Chinese", "Thai", "Korean"],
  Indian: ["Asian"],
  Dutch: ["German", "Belgian"],
};

export async function getRecommendations(
  limit: number = 5
): Promise<RecipeRecommendation[]> {
  const [recipes, pantry, history] = await Promise.all([
    getRecipes(),
    getPantry(),
    getCookingHistory(),
  ]);

  const scored = recipes.map((recipe) =>
    scoreRecipe(recipe, pantry, history, recipes)
  );

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

function scoreRecipe(
  recipe: Recipe,
  pantry: PantryItem[],
  history: CookingHistoryEntry[],
  allRecipes: Recipe[]
): RecipeRecommendation {
  const reasons: string[] = [];
  let score = 0;

  // 1. Cuisine preference (0-30)
  const cuisineScore = getCuisineScore(recipe, history, allRecipes);
  score += cuisineScore;
  if (cuisineScore > 15) {
    reasons.push(`Matches your ${recipe.cuisine} preference`);
  }

  // 2. Pantry match (0-35)
  const pantryMatch = calculatePantryMatch(recipe.ingredients, pantry);
  const pantryScore = (pantryMatch / 100) * 35;
  score += pantryScore;

  if (pantry.length === 0) {
    reasons.push("You don't have these ingredients — check Jumbo for availability");
  } else if (pantryMatch === 100) {
    reasons.push("You have all the ingredients!");
  } else if (pantryMatch > 0) {
    const matched = Math.round(
      (pantryMatch / 100) * recipe.ingredients.length
    );
    reasons.push(
      `You have ${matched} of ${recipe.ingredients.length} ingredients`
    );
  } else {
    reasons.push("You don't have these ingredients — check Jumbo for availability");
  }

  // 3. Recency penalty (-20 to 0)
  const recencyPenalty = getRecencyPenalty(recipe.id, history);
  score += recencyPenalty;
  if (recencyPenalty < -10) {
    reasons.push("Recently cooked");
  }

  // 4. Rating bonus (0-15)
  const ratingBonus = getRatingBonus(recipe.id, history);
  score += ratingBonus;
  if (ratingBonus > 9) {
    reasons.push("Highly rated by you");
  }

  // Small base score so uncooked recipes still appear
  if (history.filter((h) => h.recipeId === recipe.id).length === 0) {
    score += 5;
    if (reasons.length === 1 && pantry.length === 0) {
      reasons.push("Try something new!");
    }
  }

  return {
    recipe,
    score: Math.round(score * 10) / 10,
    reasons,
    pantryMatchPercent: pantryMatch,
  };
}

function getCuisineScore(
  recipe: Recipe,
  history: CookingHistoryEntry[],
  allRecipes: Recipe[]
): number {
  if (history.length === 0) return 10; // neutral score when no history

  const cuisineCounts: Record<string, number> = {};
  for (const entry of history) {
    const r = allRecipes.find((rec) => rec.id === entry.recipeId);
    if (r) {
      cuisineCounts[r.cuisine] = (cuisineCounts[r.cuisine] || 0) + 1;
      // Adjacent cuisines get half credit
      const adjacent = CUISINE_ADJACENCY[r.cuisine] || [];
      for (const adj of adjacent) {
        cuisineCounts[adj] = (cuisineCounts[adj] || 0) + 0.5;
      }
    }
  }

  const maxCount = Math.max(...Object.values(cuisineCounts), 1);
  const recipeCount = cuisineCounts[recipe.cuisine] || 0;
  return (recipeCount / maxCount) * 30;
}

function getRecencyPenalty(
  recipeId: string,
  history: CookingHistoryEntry[]
): number {
  const entries = history
    .filter((h) => h.recipeId === recipeId)
    .sort(
      (a, b) =>
        new Date(b.cookedAt).getTime() - new Date(a.cookedAt).getTime()
    );

  if (entries.length === 0) return 0;

  const lastCooked = new Date(entries[0].cookedAt);
  const daysSince = Math.floor(
    (Date.now() - lastCooked.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysSince < 7) return -20;
  if (daysSince < 14) return -10;
  if (daysSince < 30) return -5;
  return 0;
}

function getRatingBonus(
  recipeId: string,
  history: CookingHistoryEntry[]
): number {
  const ratings = history
    .filter((h) => h.recipeId === recipeId && h.rating != null)
    .map((h) => h.rating!);

  if (ratings.length === 0) return 0;
  const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
  return avg * 3; // max 15 for 5-star rating
}
