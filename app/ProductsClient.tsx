"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Eye, Package, Filter, Search as SearchIcon, Heart, LayoutGrid } from "lucide-react";
import QuickAddToCartButton from "@/components/storefront/QuickAddToCartButton";
import WishlistButton from "@/components/storefront/WishlistButton";

export default function ProductsClient({ 
  products, 
  symbol, 
  searchParams,
  title,
  titlePrefix,
  description,
  headerExtras,
  children
}: any) {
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
      <div className="bg-[#003e86] rounded-2xl p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6 mb-8 shadow-lg relative overflow-hidden">
        <div className="absolute -top-10 -right-10 opacity-10 pointer-events-none">
          <LayoutGrid size={280} />
        </div>
        <div className="relative z-10 text-center md:text-left">
          {titlePrefix}
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-3">
            {title || (searchParams?.q ? `Search: "${searchParams.q}"` : "All Products")}
          </h1>
          <p className="text-blue-100 font-medium max-w-xl text-sm sm:text-base opacity-90">
            {description || (searchParams?.q 
              ? "Showing results for your search query." 
              : searchParams?.sort === "newest" 
                ? "Discover our newly arrived premium collection." 
                : "Discover our complete collection of premium products.")}
          </p>
        </div>
        {headerExtras && (
          <div className="relative z-10 shrink-0 hidden md:block">
            {headerExtras}
          </div>
        )}
      </div>

      {children}

      {/* Filter / Toolbar Section */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-8">
        <div className="flex items-center gap-2 text-slate-600 font-medium text-sm">
          <Filter size={18} />
          <span>Showing {sortedProducts.length} products</span>
        </div>
        <div className="flex items-center gap-3">
        <Link href="/wishlist" className="flex items-center gap-1.5 text-sm font-medium text-pink-600 bg-pink-50 px-3 py-2 rounded-lg hover:bg-pink-100 transition-colors mr-1 sm:mr-2">
          <Heart size={16} className="fill-pink-600" />
          <span className="hidden sm:inline">My Wishlist</span>
        </Link>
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
              <div key={prod.id} className="bg-white rounded-2xl p-4 border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col relative">
                <div className="relative rounded-xl overflow-hidden mb-4 aspect-square bg-slate-50">
                  <img alt={prod.name} className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-500" src={img} />
                  
                  <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
                    {discount > 0 && <span className="bg-[#ba1a1a] text-white px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold shadow-sm w-fit">-{discount}%</span>}
                    {prod.isFlashDeal && <span className="bg-amber-500 text-white px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold shadow-sm w-fit">⚡ FLASH</span>}
                  </div>
                  <div className="absolute top-3 right-3 z-30">
                    <WishlistButton product={prod} />
                  </div>
                  
                  {/* View Overlay - Frosted Glass */}
                  <div className="absolute inset-0 bg-white/30 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center z-20">
                    <Link href={`/${prod.slug}`} className="bg-white text-[#003e86] p-3 rounded-full hover:bg-[#003e86] hover:text-white transition-colors shadow-lg hover:scale-110" title="Quick View">
                      <Eye size={20} />
                    </Link>
                  </div>
                </div>
                <div className="flex flex-col flex-1">
                  <h4 className="text-[14px] sm:text-[15px] font-semibold text-slate-800 line-clamp-2 mb-2 leading-tight group-hover:text-[#003e86] transition-colors">{prod.name}</h4>
                  <div className="flex items-end justify-between mt-auto pt-3 border-t border-slate-50">
                    <div className="flex flex-col">
                      {discount > 0 && <span className="text-slate-400 line-through text-[11px] sm:text-xs font-medium">{symbol}{oldPrice.toLocaleString("en-US")}</span>}
                      <span className="text-[#003e86] text-lg sm:text-xl font-black leading-none">{symbol}{newPrice.toLocaleString("en-US")}</span>
                    </div>
                    <div className="shrink-0 mb-[-4px]">
                      <QuickAddToCartButton product={prod} variant="primary" />
                    </div>
                  </div>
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
          <Link href="/products" className="mt-8 inline-block bg-[#003e86] text-white font-bold px-8 py-3.5 rounded-xl hover:bg-blue-800 hover:shadow-lg transition-all active:scale-95">
            View All Products
          </Link>
        </div>
      )}
    </div>
  );
}
