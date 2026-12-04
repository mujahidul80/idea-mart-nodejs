"use client";

import { useState } from "react";
import { AddToCartButton } from "./AddToCartButton";
import { Share2, Copy, Check, Truck, RefreshCcw, Info } from "lucide-react";
import { useSettings } from "@/components/SettingsContext";

export default function ProductClient({ product }: { product: any }) {
  const { currencySymbol } = useSettings(); 
  
  const [selectedColor, setSelectedColor] = useState<string | null>(product.variants[0]?.color || null);
  const [selectedSize, setSelectedSize] = useState<string | null>(product.variants[0]?.size || null);
  const [copied, setCopied] = useState(false);

  // Find the exact variant based on selection, or fallback to nearest available
  const activeVariant = product.variants.find(
    (v: any) => v.color === selectedColor && v.size === selectedSize
  ) || product.variants.find((v: any) => v.color === selectedColor) 
    || product.variants[0];

  const availableColors = Array.from(new Set(product.variants.map((v: any) => v.color).filter(Boolean))) as string[];
  
  // Get all unique sizes for the selected color to show stock status
  const sizesForSelectedColor = product.variants.filter((v: any) => v.color === selectedColor);
  const uniqueSizes = Array.from(new Set(sizesForSelectedColor.map((v: any) => v.size).filter(Boolean))) as string[];

  // Filter unique images for the gallery to avoid duplicate thumbnails
  const uniqueGalleryImages = Array.from(
    new Map(product.variants.filter((v: any) => v.imageUrl).map((v: any) => [v.imageUrl, v])).values()
  ) as any[];

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 md:py-12 font-sans text-slate-900">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
        
        {/* LEFT: Image Section (App-like & Soft) */}
        <div className="space-y-4 md:sticky md:top-28">
          {/* Main Image */}
          <div className="bg-white p-2 sm:p-3 rounded-[2.5rem] shadow-sm border border-slate-100 relative group overflow-hidden">
            <div className="aspect-[4/5] sm:aspect-square lg:aspect-[4/5] overflow-hidden rounded-[2rem] bg-slate-50 relative">
              <img 
                src={activeVariant?.imageUrl || product.variants[0]?.imageUrl} 
                alt={product.name} 
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              {/* Sold Out Overlay */}
              {activeVariant?.stock <= 0 && (
                <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center z-10">
                  <span className="bg-slate-900 text-white px-6 py-2.5 rounded-full font-bold text-sm uppercase tracking-widest shadow-xl">
                    Sold Out
                  </span>
                </div>
              )}
            </div>
          </div>
          
          {/* Gallery Thumbnails (Unique Images Only) */}
          {uniqueGalleryImages.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {uniqueGalleryImages.map((v: any, i: number) => (
                <button 
                  key={i} 
                  onClick={() => { setSelectedColor(v.color); setSelectedSize(v.size); }}
                  className={`flex-shrink-0 w-20 h-20 rounded-2xl overflow-hidden transition-all duration-300 p-1 ${
                    activeVariant?.imageUrl === v.imageUrl 
                      ? "border-2 border-indigo-500 ring-4 ring-indigo-50" 
                      : "border-2 border-transparent hover:border-slate-200 opacity-70 hover:opacity-100"
                  }`}
                >
                  <div className="w-full h-full rounded-xl overflow-hidden bg-slate-50">
                    <img src={v.imageUrl} className="w-full h-full object-cover" alt={`${product.name} thumbnail`} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: Info Section */}
        <div className="flex flex-col">
          
          {/* Title & Meta */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
               <span className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider">
                 Premium
               </span>
            </div>
            
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 mb-4 leading-tight">
              {product.name}
            </h1>
            
            <div className="flex items-end gap-4 mt-6">
              <span className="text-4xl font-black text-indigo-600 tracking-tight">
                <span className="text-2xl mr-1 text-indigo-400 font-bold">{currencySymbol}</span>
                {(activeVariant?.price || product.basePrice).toLocaleString()}
              </span>
              
              <div className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5 ${
                activeVariant?.stock > 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
              }`}>
                <div className={`w-1.5 h-1.5 rounded-full ${activeVariant?.stock > 0 ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`}></div>
                {activeVariant?.stock > 0 ? `In Stock (${activeVariant.stock})` : "Out of Stock"}
              </div>
            </div>
          </div>

          <hr className="border-slate-100 mb-8" />

          {/* Product Description / About This Item */}
          {product.description && (
            <div className="mb-10">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-1.5 h-5 bg-indigo-600 rounded-full"></div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight">
                  Product Details
                </h3>
              </div>
              <div 
                className="text-[15px] text-slate-600 leading-relaxed font-medium space-y-4 pl-4 border-l-2 border-slate-100"
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            </div>
          )}

          {/* Selection Logic */}
          <div className="space-y-8 mb-10">
            {/* Color Selection */}
            {availableColors.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center justify-between">
                  Color: <span className="text-slate-500 font-medium text-sm ml-1">{selectedColor}</span>
                </h3>
                <div className="flex flex-wrap gap-3">
                  {availableColors.map((color) => (
                    <button 
                      key={color}
                      onClick={() => {
                          setSelectedColor(color);
                          const matchingSize = product.variants.find((v:any) => v.color === color && v.size === selectedSize);
                          if (!matchingSize) {
                              setSelectedSize(product.variants.find((v:any) => v.color === color)?.size || null);
                          }
                      }}
                      className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all duration-300 ${
                        selectedColor === color 
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-200 border-indigo-600" 
                          : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {uniqueSizes.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center justify-between">
                  Size <span className="text-indigo-600 font-bold text-xs cursor-pointer hover:underline">Size Guide</span>
                </h3>
                <div className="flex flex-wrap gap-3">
                  {uniqueSizes.map((size) => {
                    const variantForSize = sizesForSelectedColor.find((v: any) => v.size === size);
                    const isOutOfStock = !variantForSize || variantForSize.stock <= 0;

                    return (
                      <button 
                        key={size}
                        disabled={isOutOfStock}
                        onClick={() => setSelectedSize(size)}
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-sm transition-all duration-300 relative overflow-hidden ${
                          selectedSize === size 
                            ? "bg-indigo-600 text-white shadow-md shadow-indigo-200 border-2 border-indigo-600" 
                            : isOutOfStock 
                              ? "bg-slate-50 border-2 border-slate-100 text-slate-400 opacity-60 cursor-not-allowed"
                              : "bg-white border-2 border-slate-100 text-slate-600 hover:border-indigo-200 hover:bg-indigo-50"
                        }`}
                      >
                        {size}
                        {isOutOfStock && (
                          <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                             <span className="w-full h-[2px] bg-slate-300 rotate-45 absolute"></span>
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Add to Cart Component */}
          <div className="mb-10">
            <AddToCartButton product={product} selectedVariant={activeVariant} />
          </div>
          
          {/* Features (App-like Cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
            <div className="flex items-start gap-4 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
               <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                 <Truck size={20} />
               </div>
               <div>
                 <h4 className="font-bold text-slate-800 text-sm mb-0.5">Free Delivery</h4>
                 <p className="text-xs text-slate-500 font-medium">Nationwide express shipping</p>
               </div>
            </div>
            <div className="flex items-start gap-4 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
               <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
                 <RefreshCcw size={20} />
               </div>
               <div>
                 <h4 className="font-bold text-slate-800 text-sm mb-0.5">Easy Returns</h4>
                 <p className="text-xs text-slate-500 font-medium">7-day hassle free exchange</p>
               </div>
            </div>
          </div>

          {/* Action Links */}
          <div className="flex items-center gap-6 pt-4 border-t border-slate-100">
            <button 
              onClick={copyLink} 
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-indigo-600 transition-colors bg-slate-50 hover:bg-indigo-50 px-4 py-2 rounded-full"
            >
              {copied ? <Check size={16} className="text-emerald-500"/> : <Copy size={16}/>} 
              {copied ? "Copied!" : "Copy Link"}
            </button>
            <button className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-indigo-600 transition-colors bg-slate-50 hover:bg-indigo-50 px-4 py-2 rounded-full">
              <Share2 size={16}/> Share
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}