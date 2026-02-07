import { createClient, type Client } from "@libsql/client";

let client: Client | null = null;

export function getDb(): Client {
  if (client) return client;

  if (process.env.TURSO_DATABASE_URL) {
    client = createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  } else {
    client = createClient({
      url: "file:local.db",
    });
  }

  return client;
}

export async function initDb(): Promise<void> {
  const db = getDb();

  await db.execute(`
    CREATE TABLE IF NOT EXISTS recipes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      cuisine TEXT NOT NULL DEFAULT '',
      tags TEXT NOT NULL DEFAULT '[]',
      servings INTEGER NOT NULL DEFAULT 4,
      prep_time INTEGER NOT NULL DEFAULT 0,
      cook_time INTEGER NOT NULL DEFAULT 0,
      ingredients TEXT NOT NULL DEFAULT '[]',
      instructions TEXT NOT NULL DEFAULT '[]',
      youtube_video_id TEXT,
      youtube_search_query TEXT,
      image_url TEXT,
      created_at TEXT NOT NULL
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS pantry_items (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      quantity REAL NOT NULL DEFAULT 0,
      unit TEXT NOT NULL DEFAULT 'pcs',
      category TEXT NOT NULL DEFAULT 'other',
      added_at TEXT NOT NULL,
      expires_at TEXT,
      source TEXT
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS meal_assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      meal_type TEXT NOT NULL,
      recipe_id TEXT NOT NULL,
      servings INTEGER NOT NULL DEFAULT 4,
      UNIQUE(date, meal_type)
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS cooking_history (
      id TEXT PRIMARY KEY,
      recipe_id TEXT NOT NULL,
      cooked_at TEXT NOT NULL,
      rating INTEGER,
      notes TEXT
    )
  `);
}
