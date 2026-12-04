"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Eye, SlidersHorizontal } from "lucide-react";
import QuickAddToCartButton from "@/components/storefront/QuickAddToCartButton";

export default function ProductsClient({ initialProducts, categories, symbol, initialCategory, initialSort, initialSearch }: any) {
  const [searchTerm, setSearchTerm] = useState(initialSearch || "");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || "All");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000]);
  const [sortOption, setSortOption] = useState(initialSort || "newest");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const filteredProducts = useMemo(() => {
    return initialProducts.filter((product: any) => {
      // Category Filter
      if (selectedCategory !== "All" && product.category?.slug !== selectedCategory && product.categoryId !== selectedCategory) return false;
      
      // Search Filter
      if (searchTerm && !product.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      
      // Price Filter
      const price = product.isFlashDeal && product.flashDealPrice ? product.flashDealPrice : product.basePrice;
      if (price < priceRange[0] || price > priceRange[1]) return false;
      
      return true;
    }).sort((a: any, b: any) => {
      const priceA = a.isFlashDeal && a.flashDealPrice ? a.flashDealPrice : a.basePrice;
      const priceB = b.isFlashDeal && b.flashDealPrice ? b.flashDealPrice : b.basePrice;
      
      if (sortOption === "price_asc") return priceA - priceB;
      if (sortOption === "price_desc") return priceB - priceA;
      if (sortOption === "trending") return b.stock - a.stock;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(); // newest
    });
  }, [initialProducts, searchTerm, selectedCategory, priceRange, sortOption]);

  return (
    <div className="bg-[#f8f9fa] min-h-screen pt-28 pb-20 font-sans">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <h1 className="text-3xl font-black text-[#191c1d] uppercase tracking-tight">All Products</h1>
          <button 
            className="md:hidden flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200 text-sm font-bold"
            onClick={() => setShowMobileFilters(!showMobileFilters)}
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className={`w-full md:w-64 flex-shrink-0 space-y-6 ${showMobileFilters ? 'block' : 'hidden md:block'}`}>
            <div className="bg-white p-6 rounded-xl border border-[#c2c6d4] shadow-sm sticky top-28">
              <h3 className="font-bold text-lg mb-4 border-b border-slate-100 pb-3 text-[#191c1d]">Filters</h3>
              
              {/* Search */}
              <div className="mb-6 relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search products..." 
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-[#003e86] focus:ring-1 focus:ring-[#003e86] transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Categories */}
              <div className="mb-6">
                <h4 className="font-semibold text-sm mb-3 text-slate-700">Categories</h4>
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                  <label className="flex items-center gap-3 text-sm cursor-pointer text-slate-600 hover:text-[#003e86] transition-colors">
                    <input type="radio" name="category" checked={selectedCategory === "All"} onChange={() => setSelectedCategory("All")} className="accent-[#003e86] w-4 h-4 cursor-pointer" />
                    All Products
                  </label>
                  {categories.map((cat: any) => (
                    <label key={cat.id} className="flex items-center gap-3 text-sm cursor-pointer text-slate-600 hover:text-[#003e86] transition-colors">
                      <input type="radio" name="category" checked={selectedCategory === cat.slug || selectedCategory === cat.id} onChange={() => setSelectedCategory(cat.slug)} className="accent-[#003e86] w-4 h-4 cursor-pointer" />
                      {cat.name}
                    </label>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div>
                <h4 className="font-semibold text-sm mb-3 text-slate-700">Price Range ({symbol})</h4>
                <div className="flex items-center gap-2 mb-4">
                  <input type="number" value={priceRange[0]} onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])} className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-sm outline-none focus:border-[#003e86] transition-all" min={0} placeholder="Min" />
                  <span className="text-slate-400">-</span>
                  <input type="number" value={priceRange[1]} onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])} className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-sm outline-none focus:border-[#003e86] transition-all" min={0} placeholder="Max" />
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid Area */}
          <div className="flex-1">
            {/* Sort Bar */}
            <div className="flex flex-wrap justify-between items-center mb-6 bg-white p-4 rounded-xl border border-[#c2c6d4] shadow-sm gap-4">
              <span className="text-sm font-medium text-slate-600">Showing <strong className="text-[#191c1d]">{filteredProducts.length}</strong> products</span>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-slate-500">Sort by:</span>
                <select value={sortOption} onChange={(e) => setSortOption(e.target.value)} className="border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:border-[#003e86] bg-slate-50 font-medium text-slate-700 cursor-pointer transition-all">
                  <option value="newest">Newest Arrivals</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="trending">Trending</option>
                </select>
              </div>
            </div>

            {/* Grid */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredProducts.map((prod: any) => {
                  const img = prod.variants?.[0]?.imageUrl || "https://placehold.co/600x600?text=No+Image";
                  const price = prod.isFlashDeal && prod.flashDealPrice ? prod.flashDealPrice : prod.basePrice;
                  const oldPrice = prod.basePrice;
                  const discount = prod.isFlashDeal && oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
                  return (
                    <div key={prod.id} className="bg-white rounded-2xl p-4 border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col relative">
                      <div className="relative rounded-xl overflow-hidden mb-4 aspect-square bg-slate-50">
                        <img alt={prod.name} className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-500" src={img} />
                        {discount > 0 && <span className="absolute top-3 left-3 bg-[#ba1a1a] text-white px-2.5 py-1 rounded-full text-xs font-bold shadow-sm z-10">-{discount}%</span>}
                        {prod.isFlashDeal && <span className="absolute top-3 right-3 bg-amber-500 text-white px-2.5 py-1 rounded-full text-xs font-bold shadow-sm z-10">⚡ FLASH</span>}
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
                            <span className="text-[#003e86] text-lg sm:text-xl font-black leading-none">{symbol}{price.toLocaleString("en-US")}</span>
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
              <div className="text-center py-24 bg-white rounded-xl border border-dashed border-slate-300">
                <h3 className="text-xl font-bold text-slate-700">No products found</h3>
                <p className="text-slate-500 mt-2 mb-6">Try adjusting your filters or search query to find what you're looking for.</p>
                <button onClick={() => { setSearchTerm(""); setSelectedCategory("All"); setPriceRange([0, 100000]); }} className="bg-[#003e86] text-white px-8 py-2.5 rounded-full font-bold text-sm hover:bg-blue-800 transition-colors shadow-md hover:shadow-lg active:scale-95">Clear All Filters</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}