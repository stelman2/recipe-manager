export interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  cuisine: string;
  tags: string[];
  servings: number;
  prepTime: number;
  cookTime: number;
  ingredients: Ingredient[];
  instructions: string[];
  youtubeVideoId?: string | null;
  youtubeSearchQuery?: string | null;
  imageUrl?: string | null;
  createdAt: string;
}

export interface PantryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
  addedAt: string;
  expiresAt?: string;
  source?: string;
}

export type MealType = "breakfast" | "lunch" | "dinner";

export interface MealAssignment {
  recipeId: string;
  servings: number;
}

export interface DayPlan {
  date: string;
  meals: {
    breakfast: MealAssignment | null;
    lunch: MealAssignment | null;
    dinner: MealAssignment | null;
  };
}

export interface WeeklyMealPlan {
  weekStartDate: string;
  days: DayPlan[];
}

export interface CookingHistoryEntry {
  id: string;
  recipeId: string;
  cookedAt: string;
  rating?: number;
  notes?: string;
}

export interface GroceryListItem {
  ingredientName: string;
  neededQuantity: number;
  unit: string;
  category: string;
  pantryQuantity: number;
  inPantry: boolean;
  jumboSearchUrl: string;
}

export interface RecipeRecommendation {
  recipe: Recipe;
  score: number;
  reasons: string[];
  pantryMatchPercent: number;
}

export interface ParsedReceiptItem {
  name: string;
  quantity: number;
  unit: string;
  confidence: number;
}
