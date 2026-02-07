"use client";

import { useState } from "react";
import type { PantryItem } from "@/types";

interface PantryItemRowProps {
  item: PantryItem;
  onUpdate: (id: string, updates: Partial<PantryItem>) => void;
  onRemove: (id: string) => void;
}

export default function PantryItemRow({ item, onUpdate, onRemove }: PantryItemRowProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [quantity, setQuantity] = useState(item.quantity);
  const [unit, setUnit] = useState(item.unit);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isExpired = item.expiresAt && new Date(item.expiresAt) < new Date();
  const isExpiringSoon =
    item.expiresAt &&
    !isExpired &&
    new Date(item.expiresAt).getTime() - Date.now() < 3 * 24 * 60 * 60 * 1000;

  const handleSave = () => {
    onUpdate(item.id, { name, quantity, unit });
    setEditing(false);
  };

  const handleDelete = () => {
    if (confirmDelete) {
      onRemove(item.id);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  if (editing) {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-muted p-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 rounded-lg border border-border bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
          className="w-20 rounded-lg border border-border bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <input
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          className="w-16 rounded-lg border border-border bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          onClick={handleSave}
          className="text-green hover:text-green-dark p-1"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </button>
        <button
          onClick={() => {
            setEditing(false);
            setName(item.name);
            setQuantity(item.quantity);
            setUnit(item.unit);
          }}
          className="text-muted-foreground hover:text-foreground p-1"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between rounded-lg bg-card border border-border px-3 py-2">
      <div className="flex items-center gap-3">
        <span className="font-medium text-foreground text-sm">{item.name}</span>
        <span className="text-xs text-muted-foreground">
          {item.quantity} {item.unit}
        </span>
        {item.source && (
          <span className="rounded-full bg-orange-light/20 px-2 py-0.5 text-xs text-orange-dark">
            {item.source}
          </span>
        )}
        {isExpired && (
          <span className="rounded-full bg-accent-red-light px-2 py-0.5 text-xs text-accent-red font-medium">
            Expired
          </span>
        )}
        {isExpiringSoon && (
          <span className="rounded-full bg-amber/20 px-2 py-0.5 text-xs text-amber font-medium">
            Expires soon
          </span>
        )}
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => setEditing(true)}
          className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
          title="Edit"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </button>
        <button
          onClick={handleDelete}
          className={`p-1.5 transition-colors ${confirmDelete ? "text-accent-red" : "text-muted-foreground hover:text-accent-red"}`}
          title={confirmDelete ? "Click again to confirm" : "Delete"}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
          </svg>
        </button>
      </div>
    </div>
  );
}
