import { v4 as uuidv4 } from "uuid";
import {
  Recipe,
  PantryItem,
  WeeklyMealPlan,
  DayPlan,
  MealType,
  MealAssignment,
  CookingHistoryEntry,
} from "@/types";
import { getCurrentWeekStart, getWeekDates } from "./utils";
import { getDb, initDb } from "./db";

let initialized = false;

async function ensureInit() {
  if (!initialized) {
    await initDb();
    initialized = true;
  }
}

// === Row to model helpers ===

function rowToRecipe(row: Record<string, unknown>): Recipe {
  return {
    id: row.id as string,
    title: row.title as string,
    description: row.description as string,
    cuisine: row.cuisine as string,
    tags: JSON.parse(row.tags as string),
    servings: row.servings as number,
    prepTime: row.prep_time as number,
    cookTime: row.cook_time as number,
    ingredients: JSON.parse(row.ingredients as string),
    instructions: JSON.parse(row.instructions as string),
    youtubeVideoId: (row.youtube_video_id as string) || null,
    youtubeSearchQuery: (row.youtube_search_query as string) || null,
    imageUrl: (row.image_url as string) || null,
    createdAt: row.created_at as string,
  };
}

function rowToPantryItem(row: Record<string, unknown>): PantryItem {
  return {
    id: row.id as string,
    name: row.name as string,
    quantity: row.quantity as number,
    unit: row.unit as string,
    category: row.category as string,
    addedAt: row.added_at as string,
    expiresAt: (row.expires_at as string) || undefined,
    source: (row.source as string) || undefined,
  };
}

function rowToHistoryEntry(row: Record<string, unknown>): CookingHistoryEntry {
  return {
    id: row.id as string,
    recipeId: row.recipe_id as string,
    cookedAt: row.cooked_at as string,
    rating: row.rating != null ? (row.rating as number) : undefined,
    notes: (row.notes as string) || undefined,
  };
}

// === Recipes ===

export async function getRecipes(): Promise<Recipe[]> {
  await ensureInit();
  const db = getDb();
  const result = await db.execute("SELECT * FROM recipes ORDER BY created_at DESC");
  return result.rows.map((row) => rowToRecipe(row as unknown as Record<string, unknown>));
}

export async function getRecipeById(id: string): Promise<Recipe | null> {
  await ensureInit();
  const db = getDb();
  const result = await db.execute({ sql: "SELECT * FROM recipes WHERE id = ?", args: [id] });
  if (result.rows.length === 0) return null;
  return rowToRecipe(result.rows[0] as unknown as Record<string, unknown>);
}

export async function addRecipe(
  recipe: Omit<Recipe, "id" | "createdAt">
): Promise<Recipe> {
  await ensureInit();
  const db = getDb();
  const id = uuidv4();
  const createdAt = new Date().toISOString();

  await db.execute({
    sql: `INSERT INTO recipes (id, title, description, cuisine, tags, servings, prep_time, cook_time, ingredients, instructions, youtube_video_id, youtube_search_query, image_url, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      recipe.title,
      recipe.description,
      recipe.cuisine,
      JSON.stringify(recipe.tags),
      recipe.servings,
      recipe.prepTime,
      recipe.cookTime,
      JSON.stringify(recipe.ingredients),
      JSON.stringify(recipe.instructions),
      recipe.youtubeVideoId || null,
      recipe.youtubeSearchQuery || null,
      recipe.imageUrl || null,
      createdAt,
    ],
  });

  return { ...recipe, id, createdAt };
}

export async function updateRecipe(
  id: string,
  updates: Partial<Recipe>
): Promise<Recipe> {
  await ensureInit();
  const existing = await getRecipeById(id);
  if (!existing) throw new Error(`Recipe ${id} not found`);

  const merged = { ...existing, ...updates, id };

  await getDb().execute({
    sql: `UPDATE recipes SET title=?, description=?, cuisine=?, tags=?, servings=?, prep_time=?, cook_time=?, ingredients=?, instructions=?, youtube_video_id=?, youtube_search_query=?, image_url=? WHERE id=?`,
    args: [
      merged.title,
      merged.description,
      merged.cuisine,
      JSON.stringify(merged.tags),
      merged.servings,
      merged.prepTime,
      merged.cookTime,
      JSON.stringify(merged.ingredients),
      JSON.stringify(merged.instructions),
      merged.youtubeVideoId || null,
      merged.youtubeSearchQuery || null,
      merged.imageUrl || null,
      id,
    ],
  });

  return merged;
}

export async function deleteRecipe(id: string): Promise<void> {
  await ensureInit();
  await getDb().execute({ sql: "DELETE FROM recipes WHERE id = ?", args: [id] });
}

// === Pantry ===

export async function getPantry(): Promise<PantryItem[]> {
  await ensureInit();
  const result = await getDb().execute("SELECT * FROM pantry_items ORDER BY category, name");
  return result.rows.map((row) => rowToPantryItem(row as unknown as Record<string, unknown>));
}

export async function addPantryItem(
  item: Omit<PantryItem, "id" | "addedAt">
): Promise<PantryItem> {
  await ensureInit();
  const id = uuidv4();
  const addedAt = new Date().toISOString();

  await getDb().execute({
    sql: `INSERT INTO pantry_items (id, name, quantity, unit, category, added_at, expires_at, source)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [id, item.name, item.quantity, item.unit, item.category, addedAt, item.expiresAt || null, item.source || null],
  });

  return { ...item, id, addedAt };
}

export async function updatePantryItem(
  id: string,
  updates: Partial<PantryItem>
): Promise<PantryItem> {
  await ensureInit();
  const db = getDb();
  const result = await db.execute({ sql: "SELECT * FROM pantry_items WHERE id = ?", args: [id] });
  if (result.rows.length === 0) throw new Error(`Pantry item ${id} not found`);

  const existing = rowToPantryItem(result.rows[0] as unknown as Record<string, unknown>);
  const merged = { ...existing, ...updates, id };

  await db.execute({
    sql: `UPDATE pantry_items SET name=?, quantity=?, unit=?, category=?, expires_at=?, source=? WHERE id=?`,
    args: [merged.name, merged.quantity, merged.unit, merged.category, merged.expiresAt || null, merged.source || null, id],
  });

  return merged;
}

export async function removePantryItem(id: string): Promise<void> {
  await ensureInit();
  await getDb().execute({ sql: "DELETE FROM pantry_items WHERE id = ?", args: [id] });
}

export async function addPantryItemsBulk(
  items: Omit<PantryItem, "id" | "addedAt">[]
): Promise<PantryItem[]> {
  await ensureInit();
  const db = getDb();
  const addedAt = new Date().toISOString();
  const newItems: PantryItem[] = [];

  for (const item of items) {
    const id = uuidv4();
    await db.execute({
      sql: `INSERT INTO pantry_items (id, name, quantity, unit, category, added_at, expires_at, source)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [id, item.name, item.quantity, item.unit, item.category, addedAt, item.expiresAt || null, item.source || null],
    });
    newItems.push({ ...item, id, addedAt });
  }

  return newItems;
}

// === Meal Plan ===

function createEmptyWeek(weekStart: string): WeeklyMealPlan {
  const dates = getWeekDates(weekStart);
  return {
    weekStartDate: weekStart,
    days: dates.map((date) => ({
      date,
      meals: { breakfast: null, lunch: null, dinner: null },
    })),
  };
}

export async function getMealPlan(
  weekStartDate?: string
): Promise<WeeklyMealPlan> {
  await ensureInit();
  const weekStart = weekStartDate || getCurrentWeekStart();
  const dates = getWeekDates(weekStart);
  const db = getDb();

  const result = await db.execute({
    sql: "SELECT * FROM meal_assignments WHERE date >= ? AND date <= ?",
    args: [dates[0], dates[dates.length - 1]],
  });

  const plan = createEmptyWeek(weekStart);

  for (const row of result.rows) {
    const r = row as unknown as Record<string, unknown>;
    const date = r.date as string;
    const mealType = r.meal_type as MealType;
    const day = plan.days.find((d) => d.date === date);
    if (day) {
      day.meals[mealType] = {
        recipeId: r.recipe_id as string,
        servings: r.servings as number,
      };
    }
  }

  return plan;
}

export async function updateMealPlan(
  plan: WeeklyMealPlan
): Promise<WeeklyMealPlan> {
  await ensureInit();
  const db = getDb();
  const dates = plan.days.map((d) => d.date);

  await db.execute({
    sql: "DELETE FROM meal_assignments WHERE date >= ? AND date <= ?",
    args: [dates[0], dates[dates.length - 1]],
  });

  for (const day of plan.days) {
    for (const mealType of ["breakfast", "lunch", "dinner"] as MealType[]) {
      const assignment = day.meals[mealType];
      if (assignment) {
        await db.execute({
          sql: "INSERT INTO meal_assignments (date, meal_type, recipe_id, servings) VALUES (?, ?, ?, ?)",
          args: [day.date, mealType, assignment.recipeId, assignment.servings],
        });
      }
    }
  }

  return plan;
}

export async function assignMeal(
  date: string,
  mealType: MealType,
  assignment: MealAssignment | null
): Promise<DayPlan> {
  await ensureInit();
  const db = getDb();

  await db.execute({
    sql: "DELETE FROM meal_assignments WHERE date = ? AND meal_type = ?",
    args: [date, mealType],
  });

  if (assignment) {
    await db.execute({
      sql: "INSERT INTO meal_assignments (date, meal_type, recipe_id, servings) VALUES (?, ?, ?, ?)",
      args: [date, mealType, assignment.recipeId, assignment.servings],
    });
  }

  const result = await db.execute({
    sql: "SELECT * FROM meal_assignments WHERE date = ?",
    args: [date],
  });

  const day: DayPlan = {
    date,
    meals: { breakfast: null, lunch: null, dinner: null },
  };

  for (const row of result.rows) {
    const r = row as unknown as Record<string, unknown>;
    const mt = r.meal_type as MealType;
    day.meals[mt] = {
      recipeId: r.recipe_id as string,
      servings: r.servings as number,
    };
  }

  return day;
}

// === Cooking History ===

export async function getCookingHistory(): Promise<CookingHistoryEntry[]> {
  await ensureInit();
  const result = await getDb().execute("SELECT * FROM cooking_history ORDER BY cooked_at DESC");
  return result.rows.map((row) => rowToHistoryEntry(row as unknown as Record<string, unknown>));
}

export async function logCookedMeal(
  entry: Omit<CookingHistoryEntry, "id">
): Promise<CookingHistoryEntry> {
  await ensureInit();
  const id = uuidv4();

  await getDb().execute({
    sql: "INSERT INTO cooking_history (id, recipe_id, cooked_at, rating, notes) VALUES (?, ?, ?, ?, ?)",
    args: [id, entry.recipeId, entry.cookedAt, entry.rating ?? null, entry.notes || null],
  });

  return { ...entry, id };
}
