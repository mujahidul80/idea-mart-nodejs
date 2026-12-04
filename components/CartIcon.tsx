"use client";

import { useCart } from "@/lib/store/useCart";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function CartIcon() {
  const { items } = useCart();
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  // This ensures the 0 doesn't flash before the real number loads
  useEffect(() => {
    setMounted(true);
  }, []);

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const isActive = pathname === "/cart";

  return (
    <Link href="/cart" title="Shopping Cart" className={`relative p-2.5 rounded-full transition-all duration-300 group flex items-center justify-center ${isActive ? "bg-emerald-50 text-emerald-700" : "text-slate-600 hover:text-emerald-700 hover:bg-emerald-50"}`}>
      <ShoppingBag size={22} strokeWidth={isActive ? 2 : 1.5} className={`transition-transform ${isActive ? "scale-110 fill-emerald-100" : "group-hover:scale-110"}`} />
      
      {mounted && totalItems > 0 && (
        <span className="absolute top-0.5 right-0.5 bg-red-500 text-white text-[9px] font-bold min-w-[18px] h-[18px] flex items-center justify-center rounded-full border-2 border-white shadow-sm leading-none transform group-hover:scale-110 transition-transform">
          {totalItems}
        </span>
      )}
    </Link>
  );
}