import Link from "next/link";
import { Menu } from "lucide-react";
import { Suspense } from "react";
import { getCachedSettings } from "@/lib/store-data";
import HeaderSearch from "./HeaderSearch";
import HeaderNavigation from "./HeaderNavigation";

export default async function Header() {
  const s = await getCachedSettings();

  const name = s?.storeName || "NEXTECOMMERCE";

  return (
    <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100 shadow-sm transition-all">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 max-w-[1200px] mx-auto">
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Mobile Menu Toggle */}
          <button className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-full transition-all duration-300">
            <Menu size={24} strokeWidth={1.5} />
          </button>

          {/* Brand Logo */}
          <Link href="/" className="flex-shrink-0 block">
            {s?.logoUrl ? (
              <img src={s.logoUrl} alt={name} className="h-8 sm:h-10 w-auto object-contain" />
            ) : (
              <span className="text-2xl font-black tracking-tighter text-slate-900 uppercase">
                {name}
              </span>
            )}
          </Link>
        </div>

        {/* Central Search Bar */}
        <div className="flex flex-1 max-w-xl mx-4 sm:mx-8 lg:mx-12">
          <Suspense fallback={<div className="h-[42px] w-full bg-slate-100 rounded-full animate-pulse"></div>}>
            <HeaderSearch />
          </Suspense>
        </div>

        {/* Navigation Links & Icons */}
        <Suspense fallback={<div className="flex items-center gap-6 xl:gap-8 opacity-0"></div>}>
          <HeaderNavigation />
        </Suspense>
      </div>
    </header>
  );
}