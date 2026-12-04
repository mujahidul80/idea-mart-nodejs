import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { deleteLocalImage } from '@/lib/fileHelper';

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
        subcategory: true,
        variants: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    return NextResponse.json(products);
  } catch (error) {
    console.error("PRODUCT_GET_ERROR:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { 
      name, 
      slug, 
      description, 
      basePrice, 
      status, 
      variants, 
      categoryId, 
      subcategoryId 
    } = body;

    // 1. Validate required fields
    if (!name || !slug || !basePrice || !categoryId) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    // 2. Check for duplicate slug
    const existingProduct = await prisma.product.findUnique({ where: { slug } });
    if (existingProduct) {
      return new NextResponse("Product slug already exists", { status: 400 });
    }

    // 3. Create Product with Variants
    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        status: status || "PENDING",
        basePrice: parseFloat(basePrice.toString()),
        categoryId: categoryId,
        subcategoryId: subcategoryId || null, 

        variants: {
          create: variants.map((v: any) => {
            const currentStock = parseInt(v.stock.toString()) || 0;
            return {
              color: v.color || null,
              size: v.size || null,
              // 'stock' is the current balance (decreases on sale)
              stock: currentStock,
              // 'initialStock' is the starting point (stays 300)
              initialStock: currentStock, 
              price: v.price ? parseFloat(v.price.toString()) : null,
              imageUrl: v.imageUrl || null,
            };
          }),
        },
      },
      include: {
        variants: true,
        category: true
      }
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error("PRODUCT_CREATE_ERROR:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, status } = body;

    if (!id || !status) {
      return new NextResponse("Product ID and Status are required", { status: 400 });
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json(updatedProduct);
  } catch (error) {
    console.error("PRODUCT_UPDATE_ERROR:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
    }

    // 1. Find product and its variants to delete associated images before deleting from DB
    const product = await prisma.product.findUnique({
      where: { id },
      include: { variants: true }
    });
    if (product && product.variants) {
      product.variants.forEach((variant) => deleteLocalImage(variant.imageUrl));
    }

    // The schema is correctly configured with `onDelete: Cascade` and `onDelete: SetNull`.
    // A direct delete call will trigger the database to handle related records automatically.
    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("Error deleting product:", error);
    // P2003: Foreign key constraint failed
    if (error.code === 'P2003') {
      return NextResponse.json({
          error: `Database constraint error. Please run 'npx prisma db push' to sync your schema.`
      }, { status: 500 });
    }
    return NextResponse.json({ error: error.message || "Failed to delete product." }, { status: 500 });
  }
}