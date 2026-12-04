"use client";

import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/store/useWishlist";

export default function WishlistButton({ product }: { product: any }) {
  const { addItem, removeItem, isInWishlist } = useWishlist();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="w-10 h-10"></div>; // Prevents hydration error

  const inWishlist = isInWishlist(product.id);

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inWishlist) {
      removeItem(product.id);
    } else {
      // Flying Animation
      const buttonRect = e.currentTarget.getBoundingClientRect();
      const wishlistIcon = document.getElementById("header-wishlist-icon");

      if (wishlistIcon) {
        const iconRect = wishlistIcon.getBoundingClientRect();
        const flyer = document.createElement("img");
        flyer.src = product.images?.[0]?.url || product.variants?.[0]?.imageUrl || "https://placehold.co/600x600?text=Item";
        flyer.style.position = "fixed";
        flyer.style.left = `${buttonRect.left}px`;
        flyer.style.top = `${buttonRect.top}px`;
        flyer.style.width = "40px";
        flyer.style.height = "40px";
        flyer.style.objectFit = "cover";
        flyer.style.borderRadius = "50%";
        flyer.style.zIndex = "9999";
        flyer.style.pointerEvents = "none";
        flyer.style.transition = "all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)";
        flyer.style.boxShadow = "0 10px 25px -5px rgba(0, 0, 0, 0.3)";

        document.body.appendChild(flyer);

        flyer.getBoundingClientRect(); // trigger reflow

        flyer.style.left = `${iconRect.left + iconRect.width / 2 - 10}px`;
        flyer.style.top = `${iconRect.top + iconRect.height / 2 - 10}px`;
        flyer.style.width = "20px";
        flyer.style.height = "20px";
        flyer.style.opacity = "0.2";
        flyer.style.transform = "scale(0.5)";

        setTimeout(() => {
          flyer.remove();
          wishlistIcon.classList.add("scale-110", "-translate-y-1");
          setTimeout(() => wishlistIcon.classList.remove("scale-110", "-translate-y-1"), 200);
        }, 700);
      }

      addItem({
        productId: product.id,
        name: product.name,
        price: product.isFlashDeal && product.flashDealPrice ? product.flashDealPrice : product.basePrice,
        image: product.images?.[0]?.url || product.variants?.[0]?.imageUrl || "https://placehold.co/600x600?text=No+Image",
        slug: product.slug,
      });
    }
  };

  return (
    <button 
      onClick={toggleWishlist} 
      className="p-2 rounded-full bg-white/80 backdrop-blur-sm text-slate-400 hover:text-pink-600 hover:bg-pink-50 transition-all shadow-sm" 
      title={inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
    >
      <Heart size={20} className={inWishlist ? "fill-pink-600 text-pink-600" : ""} />
    </button>
  );
}