import { ParsedReceiptItem } from "@/types";

const SKIP_PATTERNS = [
  /^(sub)?totaa?l/i,
  /^btw/i,
  /^pin\b/i,
  /^contant/i,
  /^te betalen/i,
  /^terug/i,
  /^korting/i,
  /^statiegeld/i,
  /^bonus/i,
  /^\d{13}$/,
  /^-+$/,
  /^=+$/,
  /^\*+$/,
  /^jumbo\b/i,
  /^albert\s?heijn/i,
  /^ah\b/i,
  /^datum/i,
  /^tijd/i,
  /^kas[s]?a/i,
  /^bon\s?nr/i,
  /^winkel/i,
  /^adres/i,
  /^\s*€/,
];

const PRICE_PATTERN = /€?\s*\d+[.,]\d{2}\s*$/;
const QUANTITY_PREFIX = /^(\d+)\s*[xX×]\s*/;
const WEIGHT_SUFFIX = /\b(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l|liter|gram)\b/i;

export function parseReceiptText(ocrText: string): ParsedReceiptItem[] {
  const lines = ocrText.split("\n").map((l) => l.trim()).filter(Boolean);
  const items: ParsedReceiptItem[] = [];

  for (const line of lines) {
    if (SKIP_PATTERNS.some((p) => p.test(line))) continue;
    if (line.length < 3) continue;

    let name = line.replace(PRICE_PATTERN, "").trim();
    let quantity = 1;
    let unit = "pcs";
    let confidence = 0.7;

    const qMatch = name.match(QUANTITY_PREFIX);
    if (qMatch) {
      quantity = parseInt(qMatch[1]);
      name = name.replace(QUANTITY_PREFIX, "").trim();
      confidence = 0.8;
    }

    const wMatch = name.match(WEIGHT_SUFFIX);
    if (wMatch) {
      quantity = parseFloat(wMatch[1].replace(",", "."));
      unit = wMatch[2].toLowerCase();
      name = name.replace(WEIGHT_SUFFIX, "").trim();
      confidence = 0.85;
    }

    name = name.replace(/\s+/g, " ").trim();

    if (name.length < 2) continue;
    if (/^\d+$/.test(name)) continue;

    items.push({ name, quantity, unit, confidence });
  }

  return items;
}

export function parseCsvReceipt(csvContent: string): ParsedReceiptItem[] {
  const lines = csvContent.split("\n").map((l) => l.trim()).filter(Boolean);
  const items: ParsedReceiptItem[] = [];

  let delimiter = ",";
  if (lines[0]?.includes(";")) delimiter = ";";
  else if (lines[0]?.includes("\t")) delimiter = "\t";

  const startIdx = lines[0]?.match(/^(item|product|naam|name)/i) ? 1 : 0;

  for (let i = startIdx; i < lines.length; i++) {
    const parts = lines[i].split(delimiter).map((p) => p.trim());
    const name = parts[0];
    if (!name || name.length < 2) continue;

    const quantity = parts[1] ? parseFloat(parts[1]) || 1 : 1;
    const unit = parts[2] || "pcs";

    items.push({ name, quantity, unit, confidence: 0.9 });
  }

  return items;
}
