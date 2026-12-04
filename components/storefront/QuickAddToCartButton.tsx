"use client";

import { useState, useEffect } from "react";
import { ShoppingCart, Plus, Minus } from "lucide-react";
import { useCart } from "@/lib/store/useCart";

export default function QuickAddToCartButton({ product, variant = "primary" }: { product: any, variant?: "primary" | "secondary" }) {
  const { items, addItem, removeItem } = useCart();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const productVariant = product.variants?.[0];
  const cartItem = items.find((item) => item.variantId === productVariant?.id);
  const isAlreadyInCart = !!cartItem;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault(); // লিংক বা পেজ রিফ্রেশ হওয়া থেকে রক্ষা করবে
    e.stopPropagation();

    if (isAlreadyInCart) return;

    // Flying Animation
    const buttonRect = e.currentTarget.getBoundingClientRect();
    const cartIcon = document.getElementById("header-cart-icon");

    if (cartIcon) {
      const cartRect = cartIcon.getBoundingClientRect();
      const flyer = document.createElement("img");
      flyer.src = productVariant?.imageUrl || "https://placehold.co/600x600?text=Item";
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

      flyer.style.left = `${cartRect.left + cartRect.width / 2 - 10}px`;
      flyer.style.top = `${cartRect.top + cartRect.height / 2 - 10}px`;
      flyer.style.width = "20px";
      flyer.style.height = "20px";
      flyer.style.opacity = "0.2";
      flyer.style.transform = "scale(0.5)";

      setTimeout(() => {
        flyer.remove();
        cartIcon.classList.add("scale-110", "-translate-y-1");
        setTimeout(() => cartIcon.classList.remove("scale-110", "-translate-y-1"), 200);
      }, 700);
    }

    addItem({
      productId: product.id,
      variantId: productVariant?.id,
      name: product.name,
      price: product.isFlashDeal && product.flashDealPrice ? product.flashDealPrice : product.basePrice,
      image: productVariant?.imageUrl || "https://placehold.co/600x600?text=No+Image",
      color: productVariant?.color,
      size: productVariant?.size,
      quantity: 1,
    });
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (cartItem) {
      addItem({ ...cartItem, quantity: 1 });
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (cartItem && cartItem.quantity > 1) {
      addItem({ ...cartItem, quantity: -1 });
    } else if (cartItem && cartItem.quantity === 1) {
      removeItem(cartItem.variantId);
    }
  };

  if (!mounted) return <div className="w-10 h-10"></div>; // Prevents hydration layout shift

  if (variant === "secondary") {
    if (isAlreadyInCart) {
      return (
        <div className="flex items-center bg-emerald-50 border border-emerald-200 rounded-lg h-[36px] shadow-sm animate-in fade-in duration-300" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
          <button onClick={handleDecrement} className="w-8 h-full flex items-center justify-center text-emerald-600 hover:bg-emerald-100 rounded-l-lg transition-colors">
            <Minus size={14} />
          </button>
          <span className="w-5 text-center text-sm font-bold text-emerald-700 select-none">
            {cartItem.quantity}
          </span>
          <button onClick={handleIncrement} className="w-8 h-full flex items-center justify-center text-emerald-600 hover:bg-emerald-100 rounded-r-lg transition-colors">
            <Plus size={14} />
          </button>
        </div>
      );
    }

    return (
      <button onClick={handleAdd} className="p-2 rounded-lg bg-[#1455ac]/10 text-[#003e86] hover:bg-[#003e86] hover:text-white transition-all" title="Add to Cart">
        <ShoppingCart size={20} />
      </button>
    );
  }

  if (isAlreadyInCart) {
    return (
      <div className="flex items-center bg-emerald-50 border border-emerald-200 rounded-full h-[38px] shadow-sm animate-in fade-in zoom-in duration-300" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
        <button onClick={handleDecrement} className="w-8 h-full flex items-center justify-center text-emerald-600 hover:bg-emerald-100 rounded-l-full transition-colors">
          <Minus size={14} />
        </button>
        <span className="w-5 text-center text-sm font-bold text-emerald-700 select-none">
          {cartItem.quantity}
        </span>
        <button onClick={handleIncrement} className="w-8 h-full flex items-center justify-center text-emerald-600 hover:bg-emerald-100 rounded-r-full transition-colors">
          <Plus size={14} />
        </button>
      </div>
    );
  }

  return (
    <button onClick={handleAdd} className="bg-[#003e86] text-white p-2.5 rounded-full hover:scale-110 transition-transform duration-300 shadow-lg" title="Add to Cart">
      <ShoppingCart size={18} />
    </button>
  );
}