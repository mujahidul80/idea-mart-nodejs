
"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { Menu, ChevronRight, ChevronDown } from "lucide-react";

export default function CategorySidebarClient({ allCategories }: { allCategories: any[] }) {
  const [showAll, setShowAll] = useState(false);
  
  const [activeCat, setActiveCat] = useState<any>(null);
  const [hoverTop, setHoverTop] = useState(0);
  const sidebarRef = useRef<HTMLDivElement>(null);

  // যদি showAll true হয়, তবে সবগুলো দেখাবে। না হলে প্রথম ৯টি দেখাবে।
  const visibleCategories = showAll ? allCategories : allCategories.slice(0, 9);

  const handleMouseEnter = (e: React.MouseEvent<HTMLLIElement>, cat: any) => {
    if (cat.subcategories && cat.subcategories.length > 0) {
      setActiveCat(cat);
      if (sidebarRef.current) {
        const liRect = e.currentTarget.getBoundingClientRect();
        const containerRect = sidebarRef.current.getBoundingClientRect();
        // Calculate top position relative to the main container
        setHoverTop(liRect.top - containerRect.top);
      }
    } else {
      setActiveCat(null);
    }
  };

  return (
    <div 
      ref={sidebarRef}
      className="bg-white rounded-xl shadow-sm border border-[#c2c6d4] flex flex-col h-[400px] relative z-50"
      onMouseLeave={() => setActiveCat(null)}
    >
      <div className="bg-[#003e86] text-white px-4 py-3 text-lg font-medium flex items-center gap-2 shrink-0 rounded-t-xl select-none">
        <Menu size={20} />
        <span>All Categories</span>
      </div>
      
      <ul className="divide-y divide-[#c2c6d4] flex-1 flex flex-col overflow-y-auto">
        {visibleCategories.map((cat: any) => (
          <li 
            key={cat.id} 
            className="group shrink-0"
            onMouseEnter={(e) => handleMouseEnter(e, cat)}
          >
            <Link href={`/category/${cat.slug}`} className="flex justify-between items-center w-full">
              <span className={`px-4 py-2.5 text-sm font-medium transition-colors block w-full ${activeCat?.id === cat.id ? 'text-[#003e86] bg-slate-50' : 'text-slate-700 group-hover:text-[#003e86] group-hover:bg-slate-50'}`}>{cat.name}</span>
              {cat.subcategories && cat.subcategories.length > 0 && (
                <ChevronRight size={16} className={`text-[#737783] transition-transform mr-4 ${activeCat?.id === cat.id ? 'translate-x-1' : 'group-hover:translate-x-1'}`} />
              )}
            </Link>
          </li>
        ))}
        
        {/* View All Categories Button */}
        {allCategories.length > 9 && (
          <li className="mt-auto sticky bottom-0 bg-white border-t border-[#c2c6d4] rounded-b-xl z-10">
            <button 
              onClick={() => setShowAll(!showAll)}
              className="w-full flex items-center justify-center gap-1 px-4 py-3 text-sm font-bold text-[#003e86] hover:bg-[#edeeef] transition-colors cursor-pointer rounded-b-xl"
            >
              {showAll ? "Show Less" : "View All Categories"} 
              <ChevronDown size={16} className={`transition-transform duration-300 ${showAll ? "rotate-180" : ""}`} />
            </button>
          </li>
        )}
      </ul>

      {/* Subcategories Flyout - Rendered outside UL so it's not cut off by scrolling */}
      {activeCat && activeCat.subcategories && (
        <div 
          className="absolute left-full pl-2 w-[260px] z-50 animate-in fade-in zoom-in-95 duration-200"
          style={{ top: hoverTop }}
        >
          <div className="bg-white rounded-xl shadow-xl border border-[#c2c6d4] max-h-[400px] overflow-y-auto">
            <ul className="py-2">
              {activeCat.subcategories.map((sub: any) => (
                <li key={sub.id}>
                  <Link href={`/category/${activeCat.slug}/${sub.slug}`} className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-[#edeeef] hover:text-[#003e86] transition-colors">
                    {sub.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
