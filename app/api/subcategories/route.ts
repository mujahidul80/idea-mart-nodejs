import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { name, slug, categoryId } = await req.json();
    const subcategory = await prisma.subcategory.create({
      data: { name, slug, categoryId }
    });
    return NextResponse.json(subcategory);
  } catch (error) {
    return new NextResponse("Error creating subcategory", { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { id, name, slug, categoryId } = await req.json();
    const subcategory = await prisma.subcategory.update({
      where: { id },
      data: { name, slug, categoryId }
    });
    return NextResponse.json(subcategory);
  } catch (error) {
    return new NextResponse("Error updating subcategory", { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const queryId = searchParams.get("id");
    let bodyId = null;
    try {
      const body = await req.json();
      bodyId = body.id;
    } catch (e) {}
    const id = queryId || bodyId;

    if (!id) return NextResponse.json({ error: "Subcategory ID is required" }, { status: 400 });
    await prisma.subcategory.delete({ where: { id } });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Database error" }, { status: 500 });
  }
}