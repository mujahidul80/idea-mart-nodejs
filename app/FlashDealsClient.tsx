"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, Zap, Filter } from "lucide-react";
import QuickAddToCartButton from "@/components/storefront/QuickAddToCartButton";
import FlashDealTimer from "@/components/storefront/FlashDealTimer";
import WishlistButton from "@/components/storefront/WishlistButton";

export default function FlashDealsClient({ products, symbol, endTime }: any) {
  const [sortOrder, setSortOrder] = useState<"default" | "asc" | "desc">("default");

  // Sorting Logic (Filter Feature)
  const sortedProducts = [...products].sort((a, b) => {
    const priceA = a.flashDealPrice || a.basePrice;
    const priceB = b.flashDealPrice || b.basePrice;
    if (sortOrder === "asc") return priceA - priceB;
    if (sortOrder === "desc") return priceB - priceA;
    return 0;
  });

  const isDealActive = endTime && new Date(endTime).getTime() > new Date().getTime();

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
      {/* Hero Banner Section */}
      <div className="bg-[#003e86] rounded-2xl p-6 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6 mb-8 shadow-lg relative overflow-hidden">
        <div className="absolute -top-10 -right-10 opacity-10 pointer-events-none">
          <Zap size={250} />
        </div>
        <div className="relative z-10">
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter mb-2 flex items-center gap-2">
            <Zap className="text-amber-400 fill-amber-400" />
            Super Flash Deals
          </h1>
          <p className="text-blue-100 font-medium">
            Hurry up! Grab your favorite products at unbelievable prices.
          </p>
        </div>
        <div className="relative z-10 bg-white/10 backdrop-blur-md px-6 py-4 rounded-xl border border-white/20">
          {isDealActive ? (
            <FlashDealTimer endTime={new Date(endTime).toISOString()} />
          ) : (
            <div className="text-amber-400 font-bold uppercase tracking-widest text-sm">Campaign Ended</div>
          )}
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
            <option value="asc">Price: Low to High</option>
            <option value="desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Product Grid Section */}
      {sortedProducts.length > 0 && isDealActive ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {sortedProducts.map((deal: any) => {
            const img = deal.variants?.[0]?.imageUrl || "https://placehold.co/600x600?text=No+Image";
            const oldPrice = deal.basePrice;
            const newPrice = deal.flashDealPrice || deal.basePrice;
            const discount = oldPrice > newPrice ? Math.round(((oldPrice - newPrice) / oldPrice) * 100) : 0;
            const totalStock = deal.variants?.reduce((acc: number, v: any) => acc + v.stock, 0) || 0;
            const initialStock = deal.variants?.reduce((acc: number, v: any) => acc + (v.initialStock || v.stock || 1), 0) || 1;
            const sold = Math.max(0, initialStock - totalStock);
            const widthPercent = `${Math.min(100, Math.round((sold / initialStock) * 100))}%`;

            return (
              <div key={deal.id} className="bg-white rounded-2xl p-4 border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col relative">
                <div className="relative rounded-xl overflow-hidden mb-4 aspect-square bg-slate-50">
                  <img alt={deal.name} className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-500" src={img} />
                  
                  <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
                    {discount > 0 && <span className="bg-[#ba1a1a] text-white px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold shadow-sm w-fit">-{discount}%</span>}
                  </div>
                  <div className="absolute top-3 right-3 z-30">
                    <WishlistButton product={deal} />
                  </div>
                  
                  {/* View Overlay - Frosted Glass */}
                  <div className="absolute inset-0 bg-white/30 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center z-20">
                    <Link href={`/${deal.slug}`} className="bg-white text-[#003e86] p-3 rounded-full hover:bg-[#003e86] hover:text-white transition-colors shadow-lg hover:scale-110" title="Quick View">
                      <Eye size={20} />
                    </Link>
                  </div>
                </div>
                <div className="flex flex-col flex-1">
                  <h4 className="text-[14px] sm:text-[15px] font-semibold text-slate-800 line-clamp-2 mb-2 leading-tight group-hover:text-[#003e86] transition-colors">{deal.name}</h4>
                  <div className="mt-auto flex flex-col gap-3">
                    <div className="flex items-end justify-between pt-2 border-t border-slate-50">
                      <div className="flex flex-col">
                        {discount > 0 && <span className="text-slate-400 line-through text-[11px] sm:text-xs font-medium">{symbol}{oldPrice.toLocaleString("en-US")}</span>}
                        <span className="text-[#003e86] text-lg sm:text-xl font-black leading-none">{symbol}{newPrice.toLocaleString("en-US")}</span>
                      </div>
                      <div className="shrink-0 mb-[-4px]">
                        <QuickAddToCartButton product={deal} variant="primary" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] sm:text-xs font-semibold text-slate-500 mb-1.5">
                        <span className="text-[#ba1a1a]">Sold: {sold}</span>
                        <span>Available: {totalStock}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 sm:h-2 overflow-hidden">
                        <div className="bg-gradient-to-r from-[#003e86] to-blue-400 h-1.5 sm:h-2 rounded-full" style={{ width: widthPercent }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-16 text-center shadow-sm border border-slate-200 flex flex-col items-center">
          <Zap size={64} className="text-slate-300 mb-4" />
          <h3 className="text-2xl font-bold text-slate-800 mb-2">No Flash Deals Right Now</h3>
          <p className="text-slate-500 max-w-md mx-auto">Our flash deal campaign has ended or no products are available at the moment. Check back later for exciting new deals and discounts!</p>
          <Link href="/products" className="mt-8 inline-block bg-[#003e86] text-white font-bold px-8 py-3.5 rounded-xl hover:bg-blue-800 hover:shadow-lg transition-all active:scale-95">
            Continue Shopping
          </Link>
        </div>
      )}
    </div>
  );
}