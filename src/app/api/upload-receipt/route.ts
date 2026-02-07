import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const type = formData.get("type") as string;

    if (type === "ocr-result") {
      const itemsRaw = formData.get("items") as string;
      const parsedItems = JSON.parse(itemsRaw);
      return NextResponse.json({
        items: parsedItems,
        status: "pending-confirmation",
      });
    } else if (type === "csv") {
      const file = formData.get("file") as File;
      if (!file) {
        return NextResponse.json(
          { error: "No file provided" },
          { status: 400 }
        );
      }
      const text = await file.text();
      const lines = text
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

      let delimiter = ",";
      if (lines[0]?.includes(";")) delimiter = ";";
      else if (lines[0]?.includes("\t")) delimiter = "\t";

      const startIdx = lines[0]?.match(/^(item|product|naam|name)/i) ? 1 : 0;

      const items = [];
      for (let i = startIdx; i < lines.length; i++) {
        const parts = lines[i].split(delimiter).map((p) => p.trim());
        const name = parts[0];
        if (!name || name.length < 2) continue;
        items.push({
          name,
          quantity: parts[1] ? parseFloat(parts[1]) || 1 : 1,
          unit: parts[2] || "pcs",
          confidence: 0.9,
        });
      }

      return NextResponse.json({
        items,
        status: "pending-confirmation",
      });
    }

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to process receipt" },
      { status: 500 }
    );
  }
}
