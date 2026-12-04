import { prisma } from "@/lib/prisma";
import ProductsClient from "./ProductsClient";
import Header from "@/components/storefront/Header";
import Footer from "@/components/storefront/Footer";

export const revalidate = 60;

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ category?: string, sort?: string, search?: string }> }) {
  const sp = await searchParams;
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: { subcategories: true }
  });

  const products = await prisma.product.findMany({
    where: { status: "ACTIVE" },
    include: { variants: true, category: true },
    orderBy: { createdAt: 'desc' }
  });

  const settings = await prisma.storeSettings.findUnique({ where: { id: "1" } });

  return (
    <>
      <Header />
      <ProductsClient initialProducts={products} categories={categories} symbol={settings?.currencySymbol || "TK"} initialCategory={sp?.category} initialSort={sp?.sort} initialSearch={sp?.search} />
      <Footer />
    </>
  );
}