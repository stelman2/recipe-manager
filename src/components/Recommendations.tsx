"use client";

import { useRecommendations } from "@/hooks/useRecommendations";
import LoadingSpinner from "./LoadingSpinner";
import EmptyState from "./EmptyState";

export default function Recommendations() {
  const { recommendations, loading } = useRecommendations();

  if (loading) return <LoadingSpinner />;

  if (recommendations.length === 0) {
    return (
      <EmptyState
        icon={
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        }
        title="No recommendations yet"
        description="Add some recipes and pantry items to get personalized recommendations!"
      />
    );
  }

  const maxScore = Math.max(...recommendations.map((r) => r.score), 1);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-foreground">Recommended For You</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Based on your preferences, pantry, and cooking history
        </p>
      </div>

      <div className="space-y-3">
        {recommendations.map((rec, idx) => (
          <div
            key={rec.recipe.id}
            className="rounded-xl border border-border bg-card p-4"
          >
            <div className="flex items-start gap-4">
              {/* Rank */}
              <div className="shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-orange/10 text-orange font-bold text-sm">
                {idx + 1}
              </div>

              <div className="flex-1 min-w-0">
                {/* Title and cuisine */}
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-foreground truncate">
                    {rec.recipe.title}
                  </h3>
                  <span className="shrink-0 rounded-full bg-orange-light/20 px-2 py-0.5 text-xs font-medium text-orange-dark">
                    {rec.recipe.cuisine}
                  </span>
                </div>

                {/* Score bar */}
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange to-orange-light transition-all"
                      style={{ width: `${(rec.score / maxScore) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    {rec.score.toFixed(1)}
                  </span>
                </div>

                {/* Pantry match */}
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden max-w-[120px]">
                    <div
                      className="h-full rounded-full bg-green transition-all"
                      style={{ width: `${rec.pantryMatchPercent}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {rec.pantryMatchPercent}% pantry match
                  </span>
                </div>

                {/* Reasons */}
                <div className="flex flex-wrap gap-1.5">
                  {rec.reasons.map((reason, i) => (
                    <span
                      key={i}
                      className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                    >
                      {reason}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground text-center mt-6">
        Add items to your pantry and cook some recipes to improve recommendations!
      </p>
    </div>
  );
}
