"use client";

import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function HeaderSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize query from URL
  useEffect(() => {
    setQuery(searchParams?.get("q") || "");
  }, [searchParams]);

  // Keyboard shortcut for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    } else {
      router.push(`/search`);
    }
  };

  return (
    <form action="/search" onSubmit={handleSearch} className="relative w-full group">
      <input 
        ref={inputRef}
        name="q"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full bg-slate-100/70 border border-slate-200/50 rounded-full py-2.5 pl-12 pr-14 text-sm text-slate-800 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none placeholder:text-slate-400 shadow-inner" 
        placeholder="Search heritage, panjabis, collections..." 
        type="text" 
      />
      <button type="submit" className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-600 transition-colors duration-300">
        <Search size={18} />
      </button>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-50 group-focus-within:opacity-0 transition-opacity">
        <span className="hidden sm:inline-block border border-slate-300 bg-white rounded px-1.5 py-0.5 text-[10px] font-bold text-slate-500 shadow-sm">⌘K</span>
      </div>
    </form>
  );
}