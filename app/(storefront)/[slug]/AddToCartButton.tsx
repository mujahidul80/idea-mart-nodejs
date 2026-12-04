"use client";

import { useState } from "react";
import { useCart } from "@/lib/store/useCart";
import { ShoppingCart, ArrowRight, CreditCard, Loader2, CheckCircle2, Plus, Minus } from "lucide-react";
import { useRouter } from "next/navigation";

export function AddToCartButton({ product, selectedVariant }: { product: any, selectedVariant: any }) {
  const router = useRouter();
  const { items, addItem, removeItem } = useCart();
  const [isRedirecting, setIsRedirecting] = useState(false);

  const cartItem = items.find((item) => item.variantId === selectedVariant?.id);
  const isAlreadyInCart = !!cartItem;
  const isOutOfStock = !selectedVariant || selectedVariant.stock <= 0;

  const handleAddToCart = (e?: React.MouseEvent) => {
    if (!selectedVariant) return;

    if (e) {
      // Flying Animation
      const buttonRect = e.currentTarget.getBoundingClientRect();
      const cartIcon = document.getElementById("header-cart-icon");

      if (cartIcon) {
        const cartRect = cartIcon.getBoundingClientRect();
        const flyer = document.createElement("img");
        flyer.src = selectedVariant.imageUrl || product.variants?.[0]?.imageUrl || "https://placehold.co/600x600?text=Item";
        flyer.style.position = "fixed";
        flyer.style.left = `${buttonRect.left + buttonRect.width / 2 - 20}px`;
        flyer.style.top = `${buttonRect.top + buttonRect.height / 2 - 20}px`;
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
    }

    addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      name: product.name,
      price: selectedVariant.price || product.basePrice,
      image: selectedVariant.imageUrl,
      color: selectedVariant.color,
      size: selectedVariant.size,
      quantity: 1,
    });
  };

  const handleBuyNow = () => {
    if (!selectedVariant) return;
    setIsRedirecting(true);
    if (!isAlreadyInCart) handleAddToCart();
    router.push("/checkout");
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex flex-col sm:flex-row gap-3">
        {isAlreadyInCart ? (
          <div className="flex-1 flex items-center justify-between bg-emerald-50 border-2 border-emerald-100 px-2 py-2 sm:py-2.5 rounded-full animate-in fade-in zoom-in-95 duration-300">
            <button onClick={() => { if (cartItem.quantity > 1) addItem({ ...cartItem, quantity: -1 }); else removeItem(cartItem.variantId); }} className="w-10 h-10 rounded-full bg-white text-emerald-600 flex items-center justify-center shadow-sm hover:bg-emerald-100 transition-colors">
              <Minus size={18} />
            </button>
            <span className="font-bold text-emerald-700 text-lg select-none">
              {cartItem.quantity} <span className="text-sm font-medium opacity-80">in bag</span>
            </span>
            <button onClick={() => addItem({ ...cartItem, quantity: 1 })} className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm hover:bg-emerald-700 transition-colors">
              <Plus size={18} />
            </button>
          </div>
        ) : (
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className="flex-1 flex items-center justify-center gap-2 bg-white text-indigo-600 border-2 border-indigo-100 px-8 py-3.5 sm:py-4 rounded-full font-bold text-sm hover:border-indigo-600 hover:bg-indigo-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingCart size={18} /> Add to Cart
          </button>
        )}

        <button
          onClick={handleBuyNow}
          disabled={isOutOfStock || isRedirecting}
          className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white px-8 py-3.5 sm:py-4 rounded-full font-bold text-sm hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isRedirecting ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <><CreditCard size={18} /> Buy Now</>
          )}
        </button>
      </div>
      
      {/* Soft & Modern Success Message */}
      {isAlreadyInCart && (
        <p className="text-xs font-medium text-slate-500 text-center flex items-center justify-center gap-1.5 mt-1 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 size={14} className="text-emerald-500" /> 
          You have {cartItem.quantity} of this item in your bag
        </p>
      )}
    </div>
  );
}