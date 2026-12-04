"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useWishlist } from "@/lib/store/useWishlist";

export default function WishlistClient() {
  const { items, removeItem } = useWishlist();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null; // Hydration error prevent

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 flex flex-col items-center text-center">
        <div className="w-24 h-24 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-6">
          <Heart size={40} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Your wishlist is empty</h2>
        <p className="text-slate-500 max-w-md mx-auto mb-8">
          You haven't added any products to your wishlist yet. Browse our products and click the heart icon to save them here.
        </p>
        <Link 
          href="/products" 
          className="inline-flex items-center gap-2 bg-[#003e86] text-white px-8 py-3.5 rounded-xl font-bold text-sm hover:bg-blue-800 transition-colors shadow-sm active:scale-95"
        >
          <ShoppingBag size={18} /> 
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
        {items.map((item) => (
          <div key={item.productId} className="flex gap-4 border border-slate-100 p-4 rounded-xl relative group hover:shadow-md transition-all bg-white">
            <div className="w-24 h-24 bg-slate-50 rounded-lg overflow-hidden shrink-0 relative border border-slate-100">
              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col flex-1">
              <Link href={`/${item.slug || 'products'}`} className="font-semibold text-[15px] text-slate-800 hover:text-[#003e86] line-clamp-2">
                {item.name}
              </Link>
              <div className="mt-auto flex items-center justify-between">
                <span className="font-bold text-[#003e86] text-lg">TK {item.price.toLocaleString("en-US")}</span>
                <button 
                  onClick={() => removeItem(item.productId)}
                  className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Remove from wishlist"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
