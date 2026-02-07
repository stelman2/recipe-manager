import { NextRequest, NextResponse } from "next/server";
import {
  getPantry,
  addPantryItem,
  addPantryItemsBulk,
  updatePantryItem,
  removePantryItem,
} from "@/lib/data";

export async function GET() {
  try {
    const pantry = await getPantry();
    return NextResponse.json(pantry);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch pantry" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.action === "add") {
      const item = await addPantryItem(body.item);
      return NextResponse.json(item);
    } else if (body.action === "addBulk") {
      const items = await addPantryItemsBulk(body.items);
      return NextResponse.json(items);
    } else if (body.action === "update") {
      const item = await updatePantryItem(body.id, body.updates);
      return NextResponse.json(item);
    } else if (body.action === "remove") {
      await removePantryItem(body.id);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update pantry" },
      { status: 500 }
    );
  }
}
