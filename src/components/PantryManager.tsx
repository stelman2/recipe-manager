"use client";

import { useState, useMemo } from "react";
import { usePantry } from "@/hooks/usePantry";
import PantryItemRow from "./PantryItemRow";
import LoadingSpinner from "./LoadingSpinner";
import EmptyState from "./EmptyState";

const CATEGORIES = [
  "vegetables", "meat", "seafood", "dairy", "pasta", "grains",
  "spices", "herbs", "oils", "sauces", "condiments", "canned",
  "baking", "nuts", "legumes", "fruit", "bread", "other", "uncategorized",
];

export default function PantryManager() {
  const { items, loading, addItem, updateItem, removeItem } = usePantry();
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  // Add form state
  const [newName, setNewName] = useState("");
  const [newQuantity, setNewQuantity] = useState(1);
  const [newUnit, setNewUnit] = useState("pcs");
  const [newCategory, setNewCategory] = useState("other");
  const [newExpiry, setNewExpiry] = useState("");

  const filteredItems = useMemo(() => {
    if (!search.trim()) return items;
    const q = search.toLowerCase();
    return items.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  }, [items, search]);

  const grouped = useMemo(() => {
    const groups: Record<string, typeof items> = {};
    for (const item of filteredItems) {
      const cat = item.category || "uncategorized";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    }
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredItems]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await addItem({
      name: newName.trim(),
      quantity: newQuantity,
      unit: newUnit,
      category: newCategory,
      expiresAt: newExpiry ? new Date(newExpiry + "T00:00:00").toISOString() : undefined,
    });
    setNewName("");
    setNewQuantity(1);
    setNewUnit("pcs");
    setNewCategory("other");
    setNewExpiry("");
    setShowAddForm(false);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search pantry..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="rounded-lg bg-orange px-4 py-2 text-sm font-medium text-white hover:bg-orange-dark transition-colors"
        >
          + Add Item
        </button>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form onSubmit={handleAdd} className="rounded-xl border border-border bg-muted p-4 mb-6 space-y-3">
          <h3 className="text-sm font-medium text-foreground">Add Pantry Item</h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <input
              placeholder="Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="col-span-2 sm:col-span-1 rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              required
            />
            <input
              type="number"
              placeholder="Qty"
              value={newQuantity}
              onChange={(e) => setNewQuantity(parseFloat(e.target.value) || 1)}
              className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <input
              placeholder="Unit"
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value)}
              className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="date"
              value={newExpiry}
              onChange={(e) => setNewExpiry(e.target.value)}
              className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              title="Expiry date (optional)"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-green px-4 py-1.5 text-sm font-medium text-white hover:bg-green-dark transition-colors"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg bg-card border border-border px-4 py-1.5 text-sm text-muted-foreground hover:bg-border transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Items */}
      {items.length === 0 ? (
        <EmptyState
          icon={
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
            </svg>
          }
          title="Your pantry is empty"
          description="Add items manually or upload a grocery receipt to get started!"
          action={
            <button
              onClick={() => setShowAddForm(true)}
              className="rounded-lg bg-orange px-4 py-2 text-sm font-medium text-white hover:bg-orange-dark transition-colors"
            >
              Add Item
            </button>
          }
        />
      ) : filteredItems.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">No items matching &ldquo;{search}&rdquo;</p>
      ) : (
        <div className="space-y-6">
          {grouped.map(([category, catItems]) => (
            <div key={category}>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2 capitalize">
                {category}
              </h3>
              <div className="space-y-1.5">
                {catItems.map((item) => (
                  <PantryItemRow
                    key={item.id}
                    item={item}
                    onUpdate={updateItem}
                    onRemove={removeItem}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 text-xs text-muted-foreground text-right">
        {items.length} item{items.length !== 1 ? "s" : ""} in pantry
      </div>
    </div>
  );
}
