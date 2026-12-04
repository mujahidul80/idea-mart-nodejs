import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import Header from "@/components/storefront/Header";
import Footer from "@/components/storefront/Footer";
import { ChevronRight } from "lucide-react";
import ProductsClient from "../../ProductsClient"; // আপনার আগের কম্পোনেন্টটি ইমপোর্ট করুন

export default async function CategoryPage({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}) {
  const { slug } = await params;

  // 1. Fetch Category with its Subcategories and Products
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      subcategories: true,
      products: {
        include: { variants: { take: 1 } },
        orderBy: { createdAt: "desc" }
      }
    }
  });

  if (!category) return notFound();

  // 2. Fetch Currency Symbol
  const settings = await prisma.storeSettings.findUnique({ where: { id: "1" } });
  const symbol = settings?.currencySymbol || "TK";

  return (
    <>
      <Header />
      <main className="bg-[#f8fafc] min-h-screen pb-20">
        {/* Breadcrumbs - Styled to match first design */}
        <div className="bg-white border-b border-slate-200 mb-6">
          <nav aria-label="Breadcrumb" className="max-w-[1200px] mx-auto px-4 sm:px-6">
            <ol role="list" className="flex items-center space-x-2 py-4">
              <li className="flex items-center">
                <Link href="/" className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-[#003e86] transition-colors">Home</Link>
              </li>
              <li className="flex items-center gap-2">
                <ChevronRight className="h-4 w-4 text-slate-300" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#003e86]">{category.name}</span>
              </li>
            </ol>
          </nav>
        </div>

        {/* ProductsClient এখন পুরো কন্টেন্ট এরিয়া ম্যানেজ করবে */}
        <ProductsClient 
          products={category.products} 
          symbol={symbol} 
          searchParams={{}}
          title={category.name}
          titlePrefix={
            <div className="flex items-center justify-center md:justify-start gap-2 mb-3">
              <span className="bg-amber-400 text-[#003e86] px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Products Collection</span>
            </div>
          }
          description={category.description || `Explore our premium collection of ${category.name} and find the best deals.`}
          headerExtras={
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl">
               <div className="text-center">
                 <p className="text-3xl font-black text-amber-400">{category.products.length}</p>
                 <p className="text-[10px] uppercase font-bold tracking-widest text-blue-100">Products</p>
               </div>
            </div>
          }
        >
          {/* Subcategory Pills */}
          {category.subcategories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-8 bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
              <span className="text-xs font-bold text-slate-400 uppercase px-3">Sub-Collections:</span>
              {category.subcategories.map((sub) => (
                <Link key={sub.id} href={`/category/${category.slug}/${sub.slug}`} className="px-4 py-2 bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 hover:bg-[#003e86] hover:text-white hover:border-[#003e86] transition-all duration-300">
                  {sub.name}
                </Link>
              ))}
            </div>
          )}
        </ProductsClient>
      </main>
      <Footer />
    </>
  );
}