"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, LayoutGrid, ChevronUp } from "lucide-react";

export default function CategoryGridClient({ allCategories }: { allCategories: any[] }) {
  const [showAll, setShowAll] = useState(false);
  const visibleCategories = showAll ? allCategories : allCategories.slice(0, 8);

  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-[#191c1d]">Browse by Category</h3>
        {allCategories.length > 8 && (
          <button 
            onClick={() => setShowAll(!showAll)}
            className="flex items-center gap-2 bg-white text-slate-800 px-5 py-2.5 rounded-full font-bold text-sm hover:bg-slate-50 transition-all active:scale-95 shadow-sm border border-slate-200 hover:border-slate-300"
          >
            {showAll ? "Show Less" : "All Categories"} 
            {showAll ? <ChevronUp size={16} /> : <ArrowRight size={16} />}
          </button>
        )}
      </div>
      <div className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-8 gap-6 text-center">
        {visibleCategories.map((cat: any) => (
          <Link href={`/category/${cat.slug}`} key={cat.id} className="group cursor-pointer">
            <div className="w-20 h-20 mx-auto rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center mb-2 group-hover:border-[#003e86] group-hover:shadow-md transition-all overflow-hidden p-4">
              {cat.icon ? (
                <img src={cat.icon} alt={cat.name} className="w-full h-full object-contain group-hover:scale-110 transition-transform" />
              ) : (
                <LayoutGrid size={32} className="text-slate-400 group-hover:text-[#003e86] transition-colors" />
              )}
            </div>
            <span className="text-sm font-semibold text-slate-800 group-hover:text-[#003e86] transition-colors line-clamp-1">{cat.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
