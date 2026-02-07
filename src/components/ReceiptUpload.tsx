"use client";

import { useState, useRef } from "react";
import type { ParsedReceiptItem } from "@/types";
import { usePantry } from "@/hooks/usePantry";
import { parseReceiptText } from "@/lib/receipt-parser";
import LoadingSpinner from "./LoadingSpinner";

type Step = "upload" | "processing" | "review" | "done";

export default function ReceiptUpload() {
  const { addBulk } = usePantry();
  const [step, setStep] = useState<Step>("upload");
  const [items, setItems] = useState<(ParsedReceiptItem & { selected: boolean })[]>([]);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [addedCount, setAddedCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (file: File) => {
    setStep("processing");
    setOcrProgress(0);

    try {
      const Tesseract = (await import("tesseract.js")).default;
      const result = await Tesseract.recognize(file, "nld+eng", {
        logger: (info: { status: string; progress: number }) => {
          if (info.status === "recognizing text") {
            setOcrProgress(Math.round(info.progress * 100));
          }
        },
      });

      const parsed = parseReceiptText(result.data.text);
      setItems(parsed.map((item) => ({ ...item, selected: true })));
      setStep("review");
    } catch {
      alert("Failed to process image. Please try again.");
      setStep("upload");
    }
  };

  const handleCsvUpload = async (file: File) => {
    setStep("processing");
    try {
      const formData = new FormData();
      formData.append("type", "csv");
      formData.append("file", file);

      const res = await fetch("/api/upload-receipt", { method: "POST", body: formData });
      const data = await res.json();

      if (data.items) {
        setItems(data.items.map((item: ParsedReceiptItem) => ({ ...item, selected: true })));
        setStep("review");
      } else {
        alert("Failed to parse CSV.");
        setStep("upload");
      }
    } catch {
      alert("Failed to process CSV. Please try again.");
      setStep("upload");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: "image" | "csv") => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (type === "image") handleImageUpload(file);
    else handleCsvUpload(file);
  };

  const handleAddToPantry = async () => {
    const selected = items.filter((i) => i.selected);
    if (selected.length === 0) return;

    await addBulk(
      selected.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        category: "uncategorized",
        source: "receipt",
      }))
    );
    setAddedCount(selected.length);
    setStep("done");
  };

  const toggleItem = (idx: number) => {
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, selected: !item.selected } : item))
    );
  };

  const updateItem = (idx: number, field: keyof ParsedReceiptItem, value: string | number) => {
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  // Upload step
  if (step === "upload") {
    return (
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-2">Upload Receipt</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Scan a grocery receipt photo or upload a CSV file to add items to your pantry.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Image upload */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="rounded-xl border-2 border-dashed border-border bg-card p-8 text-center hover:border-orange hover:bg-orange/5 transition-colors"
          >
            <svg className="mx-auto mb-3 text-muted-foreground" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <p className="font-medium text-foreground mb-1">Scan Receipt</p>
            <p className="text-xs text-muted-foreground">Take a photo or upload an image</p>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFileChange(e, "image")}
          />

          {/* CSV upload */}
          <button
            onClick={() => csvInputRef.current?.click()}
            className="rounded-xl border-2 border-dashed border-border bg-card p-8 text-center hover:border-orange hover:bg-orange/5 transition-colors"
          >
            <svg className="mx-auto mb-3 text-muted-foreground" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            <p className="font-medium text-foreground mb-1">Upload CSV</p>
            <p className="text-xs text-muted-foreground">Import a spreadsheet file</p>
          </button>
          <input
            ref={csvInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => handleFileChange(e, "csv")}
          />
        </div>
      </div>
    );
  }

  // Processing step
  if (step === "processing") {
    return (
      <div className="text-center py-16">
        <LoadingSpinner />
        <p className="text-foreground font-medium mt-4">Processing receipt...</p>
        {ocrProgress > 0 && (
          <div className="max-w-xs mx-auto mt-3">
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-orange transition-all"
                style={{ width: `${ocrProgress}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">{ocrProgress}%</p>
          </div>
        )}
      </div>
    );
  }

  // Review step
  if (step === "review") {
    const selectedCount = items.filter((i) => i.selected).length;
    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Review Items</h2>
            <p className="text-sm text-muted-foreground">
              {items.length} items found. Edit or deselect items before adding to pantry.
            </p>
          </div>
          <button
            onClick={() => {
              setStep("upload");
              setItems([]);
            }}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Start Over
          </button>
        </div>

        <div className="space-y-1.5 mb-6">
          {items.map((item, idx) => (
            <div
              key={idx}
              className={`flex items-center gap-3 rounded-lg border px-3 py-2 transition-colors ${
                item.selected
                  ? "border-border bg-card"
                  : "border-transparent bg-muted/50 opacity-60"
              }`}
            >
              <input
                type="checkbox"
                checked={item.selected}
                onChange={() => toggleItem(idx)}
                className="rounded accent-orange"
              />
              <input
                value={item.name}
                onChange={(e) => updateItem(idx, "name", e.target.value)}
                className="flex-1 bg-transparent text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring rounded px-1"
              />
              <input
                type="number"
                value={item.quantity}
                onChange={(e) => updateItem(idx, "quantity", parseFloat(e.target.value) || 1)}
                className="w-16 bg-transparent text-sm text-foreground text-right focus:outline-none focus:ring-1 focus:ring-ring rounded px-1"
              />
              <input
                value={item.unit}
                onChange={(e) => updateItem(idx, "unit", e.target.value)}
                className="w-12 bg-transparent text-sm text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring rounded px-1"
              />
              {/* Confidence indicator */}
              <div
                className={`w-2 h-2 rounded-full shrink-0 ${
                  item.confidence > 0.8
                    ? "bg-green"
                    : item.confidence > 0.6
                    ? "bg-amber"
                    : "bg-accent-red"
                }`}
                title={`Confidence: ${Math.round(item.confidence * 100)}%`}
              />
            </div>
          ))}
        </div>

        <button
          onClick={handleAddToPantry}
          disabled={selectedCount === 0}
          className="rounded-lg bg-green px-6 py-2 text-sm font-medium text-white hover:bg-green-dark transition-colors disabled:opacity-50"
        >
          Add {selectedCount} Item{selectedCount !== 1 ? "s" : ""} to Pantry
        </button>
      </div>
    );
  }

  // Done step
  return (
    <div className="text-center py-16">
      <svg className="mx-auto mb-4 text-green" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
      <h3 className="text-lg font-semibold text-foreground mb-2">
        {addedCount} item{addedCount !== 1 ? "s" : ""} added to pantry!
      </h3>
      <div className="flex gap-2 justify-center mt-4">
        <button
          onClick={() => {
            setStep("upload");
            setItems([]);
          }}
          className="rounded-lg bg-orange px-4 py-2 text-sm font-medium text-white hover:bg-orange-dark transition-colors"
        >
          Upload Another
        </button>
      </div>
    </div>
  );
}
