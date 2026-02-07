"use client";

import { useState, useMemo } from "react";
import { useCookingHistory } from "@/hooks/useCookingHistory";
import { useRecipes } from "@/hooks/useRecipes";
import LogCookModal from "./LogCookModal";
import StarRating from "./StarRating";
import LoadingSpinner from "./LoadingSpinner";
import EmptyState from "./EmptyState";

export default function CookingHistory() {
  const { entries, loading, logMeal } = useCookingHistory();
  const { recipes } = useRecipes();
  const [showLog, setShowLog] = useState(false);

  const recipeMap = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes]);

  const sorted = useMemo(
    () =>
      [...entries].sort(
        (a, b) => new Date(b.cookedAt).getTime() - new Date(a.cookedAt).getTime()
      ),
    [entries]
  );

  const grouped = useMemo(() => {
    const groups: Record<string, typeof entries> = {};
    for (const entry of sorted) {
      const date = new Date(entry.cookedAt);
      const key = date.toLocaleDateString("en-US", { year: "numeric", month: "long" });
      if (!groups[key]) groups[key] = [];
      groups[key].push(entry);
    }
    return Object.entries(groups);
  }, [sorted]);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-foreground">Cooking History</h2>
        <button
          onClick={() => setShowLog(true)}
          className="rounded-lg bg-green px-4 py-2 text-sm font-medium text-white hover:bg-green-dark transition-colors"
        >
          Log a Meal
        </button>
      </div>

      {entries.length === 0 ? (
        <EmptyState
          icon={
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
            </svg>
          }
          title="No cooking history yet"
          description="Start cooking and log your meals here to track your culinary journey!"
          action={
            <button
              onClick={() => setShowLog(true)}
              className="rounded-lg bg-green px-4 py-2 text-sm font-medium text-white hover:bg-green-dark transition-colors"
            >
              Log a Meal
            </button>
          }
        />
      ) : (
        <div className="space-y-6">
          {grouped.map(([month, monthEntries]) => (
            <div key={month}>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                {month}
              </h3>
              <div className="space-y-2">
                {monthEntries.map((entry) => {
                  const recipe = recipeMap.get(entry.recipeId);
                  return (
                    <div
                      key={entry.id}
                      className="rounded-xl border border-border bg-card p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="font-medium text-foreground">
                            {recipe?.title || "Unknown Recipe"}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {new Date(entry.cookedAt).toLocaleDateString("en-US", {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                        {entry.rating != null && (
                          <StarRating value={entry.rating} size="sm" />
                        )}
                      </div>
                      {entry.notes && (
                        <p className="mt-2 text-sm text-muted-foreground italic">
                          {entry.notes}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {showLog && (
        <LogCookModal
          isOpen={showLog}
          onClose={() => setShowLog(false)}
          recipes={recipes}
          onSave={async (entry) => {
            await logMeal(entry);
            setShowLog(false);
          }}
        />
      )}
    </div>
  );
}
