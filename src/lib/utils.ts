export function getCurrentWeekStart(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diff);
  return formatDate(monday);
}

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getWeekDates(weekStart: string): string[] {
  const start = new Date(weekStart + "T00:00:00");
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    dates.push(formatDate(d));
  }
  return dates;
}

export function getDayName(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-US", { weekday: "short" });
}

export function getFullDayName(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-US", { weekday: "long" });
}

export function normalizeIngredientName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\(.*?\)/g, "")
    .trim();
}

const SYNONYMS: Record<string, string[]> = {
  onion: ["ui", "uien", "onions"],
  tomato: ["tomaat", "tomaten", "tomatoes"],
  potato: ["aardappel", "aardappelen", "potatoes"],
  milk: ["melk"],
  butter: ["boter"],
  cheese: ["kaas"],
  egg: ["ei", "eieren", "eggs"],
  chicken: ["kip"],
  garlic: ["knoflook"],
  pepper: ["peper"],
  salt: ["zout"],
  sugar: ["suiker"],
  flour: ["bloem", "meel"],
  rice: ["rijst"],
  bread: ["brood"],
  carrot: ["wortel", "wortelen", "carrots"],
  cucumber: ["komkommer"],
  lettuce: ["sla"],
  olive_oil: ["olive oil", "olijfolie"],
};

function getSynonymGroup(name: string): string | null {
  const normalized = normalizeIngredientName(name);
  for (const [key, synonyms] of Object.entries(SYNONYMS)) {
    if (key === normalized || synonyms.includes(normalized)) {
      return key;
    }
  }
  return null;
}

export function ingredientsMatch(a: string, b: string): boolean {
  const na = normalizeIngredientName(a);
  const nb = normalizeIngredientName(b);

  if (na === nb) return true;
  if (na.includes(nb) || nb.includes(na)) return true;

  const ga = getSynonymGroup(a);
  const gb = getSynonymGroup(b);
  if (ga && gb && ga === gb) return true;

  return false;
}

export function calculatePantryMatch(
  recipeIngredients: { name: string }[],
  pantryItems: { name: string }[]
): number {
  if (recipeIngredients.length === 0) return 100;
  let matched = 0;
  for (const ing of recipeIngredients) {
    if (pantryItems.some((p) => ingredientsMatch(p.name, ing.name))) {
      matched++;
    }
  }
  return Math.round((matched / recipeIngredients.length) * 100);
}
