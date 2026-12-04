"use client";

import { useCart } from "@/lib/store/useCart";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShieldCheck, MapPin, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSettings } from "@/components/SettingsContext";

export default function CartPage() {
  const { items, addItem, removeItem, clearCart } = useCart();
  
  const contextData = useSettings() as any;
  
  const getSettings = (data: any): any => {
    if (!data) return {};
    // Recursive extraction to completely bypass any deep nesting from the API/Database
    if (Array.isArray(data)) return getSettings(data[0]);
    if (typeof data === 'object' && data !== null) {
      if ('deliveryInsideDhaka' in data || 'shippingInside' in data || 'currencySymbol' in data || 'codEnabled' in data || 'currency' in data || 'deliveryChargeInside' in data) {
        return data;
      }
      if (data.data) return getSettings(data.data);
      if (data.settings) return getSettings(data.settings);
    }
    return data || {};
  };
  const settings = getSettings(contextData);
  
  const parseNum = (val: any, defaultVal: number) => {
    if (val === undefined || val === null || val === "") return defaultVal;
    const num = Number(val);
    return isNaN(num) ? defaultVal : num;
  };

  const [mounted, setMounted] = useState(false);
  const [deliveryZone, setDeliveryZone] = useState<"inside" | "outside">("inside");
  const [fetchedSettings, setFetchedSettings] = useState<any>(null);

  useEffect(() => {
    setMounted(true);
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => setFetchedSettings(data))
      .catch((err) => console.error("Failed to fetch settings:", err));
  }, []);

  if (!mounted) return null;

  const activeSettings = fetchedSettings || settings || {};
  const currencySymbol = activeSettings.currencySymbol || activeSettings.currency || activeSettings.currencyCode || "TK";
  const insideDhaka = parseNum(activeSettings.deliveryInsideDhaka ?? activeSettings.shippingInsideDhaka ?? activeSettings.deliveryChargeInside ?? activeSettings.shippingInside ?? activeSettings.insideDhaka ?? activeSettings.shippingCharge ?? 60, 60);
  const outsideDhaka = parseNum(activeSettings.deliveryOutsideDhaka ?? activeSettings.shippingOutsideDhaka ?? activeSettings.deliveryChargeOutside ?? activeSettings.shippingOutside ?? activeSettings.outsideDhaka ?? activeSettings.shippingCharge ?? 120, 120);

  const subtotal = items.reduce((acc, item) => acc + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0);
  const shipping = deliveryZone === "inside" ? insideDhaka : outsideDhaka;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-32 pb-16 md:pt-40 md:pb-24 font-sans text-slate-900">
        <div className="flex flex-col items-center justify-center p-12 sm:p-20 bg-white rounded-3xl border border-slate-100 max-w-2xl mx-auto text-center shadow-sm">
          <div className="w-20 h-20 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mb-6">
            <ShoppingBag size={32} strokeWidth={1.5} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 mb-3">
            Your bag is empty
          </h1>
          <p className="text-slate-500 font-medium mb-8 max-w-sm text-sm leading-relaxed">
            Looks like you haven't added any items to your bag yet. Start shopping to fill it in.
          </p>
          <Link 
            href="/" 
            className="bg-slate-900 text-white px-8 py-3.5 rounded-full font-bold text-sm shadow-md hover:bg-black transition-all active:scale-95"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-32 pb-12 md:pt-40 md:pb-20 font-sans text-slate-900">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-10 border-b border-slate-100 pb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-tight">
            Shopping Bag
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-2">
            {items.length} {items.length === 1 ? 'item' : 'items'} in your bag
          </p>
        </div>
        <button 
          onClick={clearCart} 
          className="text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-red-600 transition-colors flex items-center gap-1.5"
        >
          <Trash2 size={16} /> Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 xl:gap-14 items-start">
        
        {/* Left: Item List */}
        <div className="xl:col-span-7 space-y-5">
          {items.map((item) => (
            <div key={item.variantId} className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row gap-5 group">
              {/* Product Image */}
              <Link href={`/product/${item.slug || '#'}`} className="w-full sm:w-32 aspect-[4/5] bg-slate-50 rounded-2xl overflow-hidden flex-shrink-0 relative">
                <img 
                  src={item.imageUrl || item.image || "https://placehold.co/150x150?text=No+Image"} 
                  alt={item.name} 
                  className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-700 ease-out" 
                />
              </Link>
              
              {/* Product Details */}
              <div className="flex flex-col flex-1 justify-between py-1">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className="font-bold text-base text-slate-900 tracking-tight mb-2 leading-snug">
                      <Link href={`/product/${item.slug || '#'}`} className="hover:text-slate-600 transition-colors">
                        {item.name}
                      </Link>
                    </h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {item.color && (
                        <span className="bg-slate-50 text-slate-500 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider border border-slate-100">
                          {item.color}
                        </span>
                      )}
                      {item.size && (
                        <span className="bg-slate-50 text-slate-500 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider border border-slate-100">
                          Size: {item.size.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                     <span className="text-lg font-black text-slate-900 tracking-tight block">
                       <span className="text-sm mr-0.5 text-slate-500 font-bold">{currencySymbol}</span>
                       {(item.price * item.quantity).toLocaleString()}
                     </span>
                     {item.quantity > 1 && (
                       <span className="text-[11px] text-slate-400 font-bold mt-1 block">
                         {currencySymbol}{item.price.toLocaleString()} each
                       </span>
                     )}
                  </div>
                </div>

                <div className="flex justify-between items-center mt-4">
                  {/* Quantity Selector */}
                  <div className="flex items-center bg-slate-50 border border-slate-100 rounded-full p-0.5">
                    <button 
                       onClick={() => removeItem(item.variantId)} 
                       className="w-8 h-8 rounded-full flex items-center justify-center bg-white text-slate-500 hover:text-slate-900 hover:shadow-sm transition-all border border-transparent hover:border-slate-200"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center text-[13px] font-bold text-slate-700">
                      {item.quantity}
                    </span>
                    <button 
                       onClick={() => addItem({...item, quantity: 1})}
                       className="w-8 h-8 rounded-full flex items-center justify-center bg-white text-slate-500 hover:text-slate-900 hover:shadow-sm transition-all border border-transparent hover:border-slate-200"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  
                  {/* Remove Item */}
                  <button 
                    onClick={() => removeItem(item.variantId)}
                    className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors uppercase tracking-wider underline underline-offset-4"
                    aria-label={`Remove ${item.name} from cart`}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Order Summary */}
        <div className="xl:col-span-5">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm xl:sticky xl:top-28">
            <h2 className="text-xl font-black text-slate-900 tracking-tight mb-6">Order Summary</h2>
            
            <div className="space-y-5 mb-6 border-b border-slate-100 pb-6">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Delivery Zone</label>
                <div className="relative group">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={16} />
                  <select
                    value={deliveryZone}
                    onChange={(e) => setDeliveryZone(e.target.value as "inside" | "outside")}
                    className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:bg-white focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 outline-none transition-all appearance-none cursor-pointer shadow-sm"
                  >
                    <option value="inside">Inside Dhaka ({currencySymbol}{insideDhaka})</option>
                    <option value="outside">Outside Dhaka ({currencySymbol}{outsideDhaka})</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>
              </div>
              
              <div className="space-y-3 pt-2 text-sm font-medium text-slate-500">
                <div className="flex justify-between items-center">
                  <span>Subtotal</span>
                  <span className="font-bold text-slate-800">{currencySymbol}{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Delivery Charge</span>
                  <span className="font-bold text-slate-800">{currencySymbol}{shipping.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-end mb-10">
              <span className="text-sm font-bold text-slate-800">Total Amount</span>
              <span className="text-3xl font-black text-slate-900 tracking-tight">
                <span className="text-xl mr-1 text-slate-400 font-bold">{currencySymbol}</span>
                {total.toLocaleString()}
              </span>
            </div>

            <Link 
              href="/checkout" 
              className="w-full bg-slate-900 text-white py-4 rounded-full font-bold text-sm shadow-md flex items-center justify-center gap-2 hover:bg-black transition-all active:scale-95 mb-6"
            >
              Proceed to Checkout <ArrowRight size={18} />
            </Link>

            {/* Trust Badge */}
            <div className="flex items-center justify-center gap-2 text-xs text-slate-500 font-bold uppercase tracking-wider">
               <ShieldCheck size={16} className="text-emerald-500" />
               <span>Secure Checkout</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}