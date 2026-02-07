"use client";

import { useState } from "react";
import TabNav, { type TabId } from "@/components/TabNav";
import RecipeBrowser from "@/components/RecipeBrowser";
import PantryManager from "@/components/PantryManager";
import MealPlanner from "@/components/MealPlanner";
import CookingHistory from "@/components/CookingHistory";
import Recommendations from "@/components/Recommendations";
import ReceiptUpload from "@/components/ReceiptUpload";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("recipes");

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <h1 className="text-2xl font-bold text-orange flex items-center gap-2">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
              <path d="M12 6v6l4 2" />
            </svg>
            Recipe Manager
          </h1>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-2">
          <TabNav activeTab={activeTab} onTabChange={setActiveTab} />
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-6xl px-4 py-6">
        {activeTab === "recipes" && <RecipeBrowser />}
        {activeTab === "pantry" && <PantryManager />}
        {activeTab === "meal-plan" && <MealPlanner />}
        {activeTab === "history" && <CookingHistory />}
        {activeTab === "recommendations" && <Recommendations />}
        {activeTab === "receipt" && <ReceiptUpload />}
      </main>
    </div>
  );
}
