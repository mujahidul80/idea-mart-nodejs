"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function HeroSlider({ banners }: { banners: any[] }) {
  const [current, setCurrent] = useState(0);

  // Fallback if no banners exist in the database yet
  const displayBanners = banners && banners.length > 0 ? banners : [
   // {
      //  imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070",
     //   title: "ELEVATE YOUR LIFESTYLE",
      //  subtitle: "Discover our premium collection of authentic and modern wear.",
      //  linkUrl: "/products"
    //  },
     // {
      //  imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070",
      //  title: "NEW ARRIVALS",
       // subtitle: "Check out our latest premium collections.",
      //  linkUrl: "/products"
    //  }
  ];

  useEffect(() => {
    if (displayBanners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % displayBanners.length);
    }, 3000); // 3 seconds per slide for faster auto-sliding
    return () => clearInterval(timer);
  }, [displayBanners.length, current]); // Added 'current' so manual clicks perfectly reset the auto-slide timer

  return (
    <div className="relative w-full h-full min-h-[150px] overflow-hidden bg-slate-100 group">
      {displayBanners.map((banner, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-all duration-500 ease-in-out ${index === current ? "opacity-100 translate-x-0 z-10" : "opacity-0 translate-x-4 z-0"}`}
        >
          {/* Clickable Banner Image Without Text/Buttons */}
        <Link href={banner.targetUrl || banner.linkUrl || "/products"} className="block w-full h-full">
            <img 
              src={banner.imageUrl || "https://placehold.co/1920x1080?text=Banner"} 
              alt={banner.title} 
              className="w-full h-full object-cover" 
            />
          </Link>
        </div>
      ))}

      {/* Navigation Arrows */}
      {displayBanners.length > 1 && (
        <div className="absolute z-20 inset-0 flex items-center justify-between px-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <button onClick={() => setCurrent(p => p === 0 ? displayBanners.length - 1 : p - 1)} className="bg-black/30 hover:bg-black/50 p-3 rounded-full backdrop-blur-md text-white transition border border-white/10 pointer-events-auto">
            <ChevronLeft size={28} />
          </button>
          <button onClick={() => setCurrent(p => (p + 1) % displayBanners.length)} className="bg-black/30 hover:bg-black/50 p-3 rounded-full backdrop-blur-md text-white transition border border-white/10 pointer-events-auto">
            <ChevronRight size={28} />
          </button>
        </div>
      )}
    </div>
  );
}