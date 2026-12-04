"use client";

import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/store/useWishlist";
import Link from "next/link";

export default function DashboardWishlistStat() {
  const { items } = useWishlist();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <Link href="/wishlist" className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4 hover:border-pink-200 hover:shadow-md transition-all group">
      <div className="w-12 h-12 rounded-full bg-pink-50 flex items-center justify-center text-pink-600 group-hover:scale-110 transition-transform">
        <Heart size={24} className={mounted && items.length > 0 ? "fill-pink-600" : ""} />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500 group-hover:text-pink-600 transition-colors">Wishlist</p>
        <p className="text-2xl font-bold text-slate-900">
          {mounted ? items.length : 0}
        </p>
      </div>
    </Link>
  );
}