import { prisma } from "@/lib/prisma";
import Header from "@/components/storefront/Header";
import Footer from "@/components/storefront/Footer";
import SearchClient from "./SearchClient";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const query = sp?.q || "";

  // Fetch products matching query from database
  const products = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      ...(query
        ? {
            OR: [
              { name: { contains: query } },
              { description: { contains: query } },
            ],
          }
        : {}),
    },
    include: {
      variants: true,
      category: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const settings = await prisma.storeSettings.findUnique({ where: { id: "1" } });

  return (
    <>
      <Header />
      <main className="bg-slate-50 min-h-screen pt-32 pb-20 font-sans">
        <SearchClient 
          products={products} 
          symbol={settings?.currencySymbol || "TK"} 
          searchParams={sp} 
        />
      </main>
      <Footer />
    </>
  );
}
