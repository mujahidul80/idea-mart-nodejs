
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: { subcategories: true },
      orderBy: { createdAt: "desc" }
    });
    return NextResponse.json(categories);
  } catch (error: any) {
    console.error("Error fetching categories:", error);
    return new NextResponse(`Error fetching categories: ${error.message || "Unknown error"}`, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name, slug, icon } = await req.json();
    const category = await prisma.category.create({
      data: { name, slug, icon }
    });
    return NextResponse.json(category);
  } catch (error: any) {
    console.error("Error creating category:", error);
    return new NextResponse(`Error creating category: ${error.message || "Unknown error"}`, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { id, name, slug, icon } = await req.json();
    const category = await prisma.category.update({
      where: { id },
      data: { name, slug, icon }
    });
    return NextResponse.json(category);
  } catch (error: any) {
    console.error("Error updating category:", error);
    return new NextResponse(`Error updating category: ${error.message || "Unknown error"}`, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    let id = null;
    const { searchParams } = new URL(req.url);
    id = searchParams.get("id");

    // যদি URL-এ ID না থাকে, তবে Request Body থেকে নেওয়ার চেষ্টা
    if (!id) {
      try {
        const body = await req.json();
        id = body?.id;
      } catch (e) {}
    }

    if (!id) {
      return NextResponse.json({ error: "Category ID is required" }, { status: 400 });
    }
    
    // ক্যাটাগরিতে কোনো প্রোডাক্ট আছে কিনা তা চেক করা হচ্ছে
    const productsCount = await prisma.product.count({
      where: { categoryId: id }
    });

    if (productsCount > 0) {
      return NextResponse.json({ 
        error: `Cannot delete: This category contains ${productsCount} product(s). Please delete or move them first.` 
      }, { status: 400 });
    }

    // সাব-ক্যাটাগরি ডিলিট করা হচ্ছে
    await prisma.subcategory.deleteMany({ where: { categoryId: id } });
    await prisma.category.delete({ where: { id } });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("Error deleting category:", error);
    if (error.code === 'P2003') {
      return NextResponse.json({ error: "Cannot delete category due to existing related data." }, { status: 400 });
    }
    return NextResponse.json({ error: error.message || "Failed to delete category." }, { status: 500 });
  }
}