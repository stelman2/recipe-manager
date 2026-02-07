import { NextRequest, NextResponse } from "next/server";
import { getRecipes, addRecipe, updateRecipe, deleteRecipe } from "@/lib/data";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    let recipes = await getRecipes();

    const cuisine = searchParams.get("cuisine");
    const search = searchParams.get("search");
    const tags = searchParams.get("tags");

    if (cuisine) {
      recipes = recipes.filter(
        (r) => r.cuisine.toLowerCase() === cuisine.toLowerCase()
      );
    }
    if (search) {
      const q = search.toLowerCase();
      recipes = recipes.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q)
      );
    }
    if (tags) {
      const tagList = tags.split(",").map((t) => t.trim());
      recipes = recipes.filter((r) =>
        tagList.some((t) => r.tags.includes(t))
      );
    }

    return NextResponse.json(recipes);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch recipes" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const newRecipe = await addRecipe(body);
    return NextResponse.json(newRecipe, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to add recipe" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }
    const updated = await updateRecipe(id, updates);
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update recipe" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }
    await deleteRecipe(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete recipe" },
      { status: 500 }
    );
  }
}
