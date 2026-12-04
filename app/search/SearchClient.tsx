"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Eye, Package, Filter, Search as SearchIcon } from "lucide-react";
import QuickAddToCartButton from "@/components/storefront/QuickAddToCartButton";

export default function SearchClient({ products, symbol, searchParams }: any) {
  const initialSort = searchParams?.sort === "newest" ? "newest" : "default";
  const [sortOrder, setSortOrder] = useState<"default" | "newest" | "asc" | "desc">(initialSort);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sorting Logic (Filter Feature)
  const sortedProducts = [...products].sort((a, b) => {
    if (sortOrder === "newest") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    const priceA = a.isFlashDeal && a.flashDealPrice ? a.flashDealPrice : a.basePrice;
    const priceB = b.isFlashDeal && b.flashDealPrice ? b.flashDealPrice : b.basePrice;
    if (sortOrder === "asc") return priceA - priceB;
    if (sortOrder === "desc") return priceB - priceA;
    return 0; // Default uses the database order
  });

  if (!mounted) return null;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
      {/* Hero Banner Section */}
      <div className="bg-[#003e86] rounded-2xl p-6 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6 mb-8 shadow-lg relative overflow-hidden">
        <div className="absolute -top-10 -right-10 opacity-10 pointer-events-none">
          <Package size={250} />
        </div>
        <div className="relative z-10">
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter mb-2 flex items-center gap-2">
            <Package className="text-amber-400 fill-amber-400" />
            {searchParams?.q ? `Search: ${searchParams.q}` : "Products Collection"}
          </h1>
          <p className="text-blue-100 font-medium">
            {searchParams?.q 
              ? "Showing results for your search query." 
              : searchParams?.sort === "newest" 
                ? "Discover our newly arrived premium collection." 
                : "Discover our complete collection of premium products."}
          </p>
        </div>
      </div>

      {/* Filter / Toolbar Section */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-8">
        <div className="flex items-center gap-2 text-slate-600 font-medium text-sm">
          <Filter size={18} />
          <span>Showing {sortedProducts.length} products</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-slate-500">Sort by:</span>
          <select 
            className="bg-slate-50 border border-slate-200 text-slate-800 text-sm font-medium rounded-lg focus:ring-2 focus:ring-[#003e86] focus:border-[#003e86] block p-2.5 outline-none transition-all cursor-pointer"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as any)}
          >
            <option value="default">Default Sorting</option>
            <option value="newest">New Arrivals</option>
            <option value="asc">Price: Low to High</option>
            <option value="desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Product Grid Section */}
      {sortedProducts.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {sortedProducts.map((prod: any) => {
            const img = prod.variants?.[0]?.imageUrl || "https://placehold.co/600x600?text=No+Image";
            const oldPrice = prod.basePrice;
            const newPrice = prod.isFlashDeal && prod.flashDealPrice ? prod.flashDealPrice : prod.basePrice;
            const discount = oldPrice > newPrice ? Math.round(((oldPrice - newPrice) / oldPrice) * 100) : 0;

            return (
              <div key={prod.id} className="bg-white rounded-xl p-3 border border-transparent hover:border-[#003e86] transition-all group shadow-sm flex flex-col relative overflow-hidden">
                <div className="relative rounded-lg overflow-hidden mb-3 aspect-square group/img">
                  <img alt={prod.name} className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-500" src={img} />
                  {discount > 0 && <span className="absolute top-2 left-2 bg-[#ba1a1a] text-white px-2 py-1 rounded text-[10px] font-bold z-10">-{discount}%</span>}
                  {prod.isFlashDeal && <span className="absolute top-2 right-2 bg-amber-500 text-white px-2 py-1 rounded text-[10px] font-bold shadow-sm z-10">⚡ FLASH</span>}
                  
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 z-20">
                    <Link href={`/${prod.slug}`} className="bg-white text-[#003e86] p-2.5 rounded-full hover:scale-110 transition-transform shadow-lg" title="Quick View">
                      <Eye size={18} />
                    </Link>
                    <QuickAddToCartButton product={prod} variant="primary" />
                  </div>
                </div>
                <h4 className="text-base font-medium text-[#191c1d] line-clamp-1 mb-1">{prod.name}</h4>
                <div className="flex items-center gap-2 mb-2 mt-auto">
                  <span className="text-[#003e86] text-xl font-bold">{symbol}{newPrice.toLocaleString("en-US")}</span>
                  {discount > 0 && <span className="text-[#737783] line-through text-[12px]">{symbol}{oldPrice.toLocaleString("en-US")}</span>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-16 text-center shadow-sm border border-slate-200 flex flex-col items-center">
          <SearchIcon size={64} className="text-slate-300 mb-4" />
          <h3 className="text-2xl font-bold text-slate-800 mb-2">No Products Found</h3>
          <p className="text-slate-500 max-w-md mx-auto">We couldn't find any products matching your search criteria. Try using different keywords or clear the search.</p>
          <Link href="/search" className="mt-8 inline-block bg-[#003e86] text-white font-bold px-8 py-3.5 rounded-xl hover:bg-blue-800 hover:shadow-lg transition-all active:scale-95">
            View All Products
          </Link>
        </div>
      )}
    </div>
  );
}