"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Heart, User, Zap, Truck, Package } from "lucide-react";
import CartIcon from "@/components/CartIcon";
import { useState, useEffect } from "react";
import { useWishlist } from "@/lib/store/useWishlist";

export default function HeaderNavigation() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const isProductsActive = pathname === "/products" || pathname === "/search";
  const isFlashDealsActive = pathname === "/flash-deals";
  const isTrackOrderActive = pathname === "/orders/track";
  const isWishlistActive = pathname === "/wishlist";
  const isDashboardActive = pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  const { items } = useWishlist();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="flex items-center gap-6 xl:gap-8">
      <nav className="hidden lg:flex items-center gap-7">
        <Link className={`transition-colors duration-300 py-2 relative group flex items-center gap-1.5 ${isProductsActive ? "text-emerald-700 font-bold" : "text-slate-600 font-medium hover:text-emerald-700"}`} href="/products">
          <Package size={16} className={`${isProductsActive ? "text-emerald-600" : "text-slate-400 group-hover:text-emerald-600"} transition-colors`} />
          Products
          <span className={`absolute bottom-0 left-0 h-0.5 bg-emerald-600 rounded-full transition-all duration-300 ${isProductsActive ? "w-full" : "w-0 group-hover:w-full"}`}></span>
        </Link>
        
        <Link className={`transition-colors duration-300 py-2 relative group flex items-center gap-1.5 ${isFlashDealsActive ? "text-emerald-700 font-bold" : "text-slate-600 font-medium hover:text-emerald-700"}`} href="/flash-deals">
          <Zap size={16} className={`${isFlashDealsActive ? "fill-emerald-600 text-emerald-600" : "text-slate-400 group-hover:text-emerald-600"} transition-colors`} />
          Flash Deals
          <span className={`absolute bottom-0 left-0 h-0.5 bg-emerald-600 rounded-full transition-all duration-300 ${isFlashDealsActive ? "w-full" : "w-0 group-hover:w-full"}`}></span>
        </Link>
        
        <Link className={`transition-colors duration-300 py-2 relative group flex items-center gap-1.5 ${isTrackOrderActive ? "text-emerald-700 font-bold" : "text-slate-600 font-medium hover:text-emerald-700"}`} href="/orders/track">
          <Truck size={16} className={`${isTrackOrderActive ? "text-emerald-600" : "text-slate-400 group-hover:text-emerald-600"} transition-colors`} />
          Track Order
          <span className={`absolute bottom-0 left-0 h-0.5 bg-emerald-600 rounded-full transition-all duration-300 ${isTrackOrderActive ? "w-full" : "w-0 group-hover:w-full"}`}></span>
        </Link>
      </nav>
      
      <div className="flex items-center gap-1 sm:gap-2">
        <Link href="/wishlist" id="header-wishlist-icon" title="Wishlist" className={`relative hidden sm:flex p-2.5 rounded-full transition-all duration-300 ${isWishlistActive ? "bg-emerald-50 text-emerald-700" : "text-slate-600 hover:text-emerald-700 hover:bg-emerald-50"}`}>
          <Heart size={22} strokeWidth={isWishlistActive ? 2 : 1.5} className={isWishlistActive ? "fill-emerald-100" : ""} />
          {mounted && items.length > 0 && (
            <span className="absolute top-0 right-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-bold text-white shadow-sm border-2 border-white">
              {items.length}
            </span>
          )}
        </Link>
        <Link href="/dashboard" title="My Account" className={`hidden sm:flex p-2.5 rounded-full transition-all duration-300 items-center justify-center ${isDashboardActive ? "bg-emerald-50 text-emerald-700" : "text-slate-600 hover:text-emerald-700 hover:bg-emerald-50"}`}>
          <User size={22} strokeWidth={isDashboardActive ? 2 : 1.5} className={isDashboardActive ? "fill-emerald-100" : ""} />
        </Link>
        <div id="header-cart-icon" className="transition-all duration-300 flex items-center justify-center">
          <CartIcon />
        </div>
      </div>
    </div>
  );
}