import { prisma } from "@/lib/prisma";
import ProductListClient from "./ProductListClient";

export default async function AdminProducts() {
  // 1. Fetch Products, Store Settings, and Categories in parallel
  const [products, settings, categories] = await Promise.all([
    prisma.product.findMany({
      include: { variants: true, category: true },
      orderBy: { createdAt: "desc" }
    }),
    prisma.storeSettings.findUnique({
      where: { id: "1" }
    }),
    prisma.category.findMany() // Fetch real categories from DB
  ]);

  const symbol = settings?.currencySymbol || "TK";

  return <ProductListClient initialProducts={products} categories={categories} symbol={symbol} />;
}