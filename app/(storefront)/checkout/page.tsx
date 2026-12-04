"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useCart } from "@/lib/store/useCart";
import { useRouter } from "next/navigation";
import { MapPin, Phone, User, Home, Loader2, CheckCircle2, ShieldCheck, ArrowRight, ShoppingBag, CreditCard, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useSettings } from "@/components/SettingsContext";

export default function CheckoutPage() {
  const { items, clearCart } = useCart();
  const router = useRouter();
  const { data: session, status } = useSession();
  
  const contextData = useSettings() as any;
  
  // Bulletproof recursive extraction handling Arrays, { data }, or { settings } nesting
  const getSettings = (data: any): any => {
    if (!data) return {};
    if (Array.isArray(data)) return getSettings(data[0]);
    if (typeof data === 'object' && data !== null) {
      if ('deliveryInsideDhaka' in data || 'shippingInside' in data || 'currencySymbol' in data || 'codEnabled' in data || 'currency' in data || 'deliveryChargeInside' in data || 'bkashEnabled' in data) {
        return data;
      }
      if (data.data) return getSettings(data.data);
      if (data.settings) return getSettings(data.settings);
    }
    return data || {};
  };
  const settings = getSettings(contextData);

  // Safely parse booleans even if the database passes them as 0/1 or "true"/"false" strings
  const parseBool = (val: any, defaultVal: boolean) => {
    if (val === undefined || val === null) return defaultVal;
    if (typeof val === 'boolean') return val;
    const str = String(val).toLowerCase();
    return str === 'true' || str === '1';
  };

  const parseNum = (val: any, defaultVal: number) => {
    if (val === undefined || val === null || val === "") return defaultVal;
    const num = Number(val);
    return isNaN(num) ? defaultVal : num;
  };

  // States
  const [mounted, setMounted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCheckingUser, setIsCheckingUser] = useState(false);
  const [step, setStep] = useState(1); // Step 1: Phone, Step 2: Full Details
  const [fetchedSettings, setFetchedSettings] = useState<any>(null);

  // Form Data
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH ON DELIVERY");
  const [deliveryZone, setDeliveryZone] = useState<"inside" | "outside">("inside"); // Default to inside Dhaka

  const activeSettings = fetchedSettings || settings || {};
  
  const currencySymbol = activeSettings.currencySymbol || activeSettings.currency || activeSettings.currencyCode || "TK";
  const isCodEnabled = parseBool(activeSettings.codEnabled ?? activeSettings.cashOnDelivery ?? activeSettings.cod, true);
  const isBkashEnabled = parseBool(activeSettings.bkashEnabled ?? activeSettings.bkashPayment ?? activeSettings.bkash, false);
  const isGuestCheckoutEnabled = parseBool(activeSettings.guestCheckoutEnabled ?? activeSettings.guestCheckout, true);
  const insideDhaka = parseNum(activeSettings.deliveryInsideDhaka ?? activeSettings.shippingInsideDhaka ?? activeSettings.deliveryChargeInside ?? activeSettings.shippingInside ?? activeSettings.insideDhaka ?? activeSettings.shippingCharge ?? 60, 60);
  const outsideDhaka = parseNum(activeSettings.deliveryOutsideDhaka ?? activeSettings.shippingOutsideDhaka ?? activeSettings.deliveryChargeOutside ?? activeSettings.shippingOutside ?? activeSettings.outsideDhaka ?? activeSettings.shippingCharge ?? 120, 120);

  const subtotal = items.reduce((acc, item) => acc + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0);
  const shipping = deliveryZone === "inside" ? insideDhaka : outsideDhaka;
  const total = subtotal + shipping;

  useEffect(() => {
    // Set initial payment method safely based on enabled options
    if (!isCodEnabled && isBkashEnabled) {
      setPaymentMethod("BKASH");
    } else if (isCodEnabled && !isBkashEnabled) {
      setPaymentMethod("CASH ON DELIVERY");
    }
  }, [isCodEnabled, isBkashEnabled]);

  useEffect(() => {
    setMounted(true);
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => setFetchedSettings(data))
      .catch((err) => console.error("Failed to fetch settings:", err));
  }, []);

  // Auto-check phone number
  useEffect(() => {
    if (phone.length === 11) {
      checkCustomer(phone);
    } else if (phone.length < 11) {
      setStep(1);
    }
  }, [phone]);

  const checkCustomer = async (num: string) => {
    setIsCheckingUser(true);
    try {
      const res = await fetch(`/api/customers/check?phone=${num}`);
      const data = await res.json();
      if (data.exists) {
        setName(data.name);
        setAddress(data.address);
      }
      setStep(2); // Reveal the rest of the form
    } catch (err) {
      setStep(2);
    } finally {
      setIsCheckingUser(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, phone, address, name, total, shippingCharge: shipping, paymentMethod }),
      });
      if (response.ok) {
        const order = await response.json();
        
        console.log("Backend Order Response:", order); // For debugging
        
        // Check for bKash or other payment gateway redirect URLs
        const redirectUrl = order.bkashURL || order.bkashUrl || order.paymentUrl || order.paymentURL || order.url || order.redirectUrl;
        if (redirectUrl) {
          // Redirect to bKash. Do not clear cart yet so items remain if user cancels.
          window.location.href = redirectUrl;
        } else {
          clearCart(); // Clear cart for Cash on Delivery immediately
          router.push(`/orders/success?id=${order.id || order.orderId || ''}`);
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert(errorData.message || "Failed to place order!");
      }
    } catch (error) {
      alert("Something went wrong!");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!mounted || status === "loading") return null;

  if (!isGuestCheckoutEnabled && status === "unauthenticated") {
    return (
      <div className="max-w-[1200px] mx-auto px-4 pt-32 pb-16 text-center font-sans">
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-3xl border border-slate-100 shadow-sm max-w-lg mx-auto">
          <User size={64} className="text-slate-300 mb-6" />
          <h1 className="text-2xl font-black text-slate-900 mb-3">Login Required</h1>
          <p className="text-slate-500 mb-8 font-medium">Guest checkout is currently disabled. Please login or register to place your order.</p>
          <div className="flex gap-4">
              <Link href="/login" className="bg-slate-900 text-white px-8 py-3.5 rounded-full font-bold text-sm hover:bg-black transition-all">
                Login
              </Link>
              <Link href="/register" className="bg-slate-100 text-slate-900 px-8 py-3.5 rounded-full font-bold text-sm hover:bg-slate-200 transition-all">
                Register
              </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 pt-32 pb-16 text-center font-sans">
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-3xl border border-slate-100 shadow-sm max-w-lg mx-auto">
          <ShoppingBag size={64} className="text-slate-300 mb-6" />
          <h1 className="text-2xl font-black text-slate-900 mb-3">Your checkout is empty</h1>
          <p className="text-slate-500 mb-8 font-medium">Add some items to your bag to proceed to checkout.</p>
          <Link href="/cart" className="bg-slate-900 text-white px-8 py-3.5 rounded-full font-bold text-sm hover:bg-black transition-all">
            Return to Cart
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
            Checkout
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-2 flex items-center gap-1.5">
            <ShieldCheck size={16} className="text-emerald-500" /> Secure & Encrypted Payment
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 xl:gap-14 items-start">
          
        {/* LEFT: INFORMATION FORM */}
        <div className="xl:col-span-7 space-y-8">
          <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-6">
              
            {/* STEP 1: CONTACT */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm transition-all duration-300">
              <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
                <h2 className="text-lg font-black tracking-tight text-slate-900 flex items-center gap-3">
                  <span className="bg-slate-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
                  Contact Information
                </h2>
                {step === 2 && <CheckCircle2 className="text-emerald-500" size={20} />}
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Mobile Number</label>
                <div className="relative group">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={18} />
                  <input 
                    required 
                    type="tel"
                    maxLength={11}
                    value={phone}
                    // Force strictly numeric input so validation works smoothly
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g. 017XXXXXXXX"
                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-base font-bold focus:bg-white focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 outline-none transition-all placeholder:text-slate-400 placeholder:font-medium"
                  />
                  {isCheckingUser && <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-slate-400" />}
                </div>
              </div>
            </div>

            {/* STEP 2: SHIPPING DETAILS (REVEALED) */}
            {step === 2 && (
              <div className="space-y-6 animate-in slide-in-from-top-4 fade-in duration-500">
                  
                {/* Delivery Address */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100">
                  <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
                    <h2 className="text-lg font-black tracking-tight text-slate-900 flex items-center gap-3">
                      <span className="bg-slate-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
                      Delivery Address
                    </h2>
                  </div>
                  
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
                      <div className="relative group">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={18} />
                        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. John Doe" className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:bg-white focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 outline-none transition-all placeholder:text-slate-400 placeholder:font-medium" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Full Location</label>
                      <div className="relative group">
                        <Home className="absolute left-4 top-4 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={18} />
                        <textarea required rows={3} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House, Road, Area details..." className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:bg-white focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 outline-none transition-all resize-y placeholder:text-slate-400" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Delivery Zone Dropdown */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100">
                  <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
                    <h2 className="text-lg font-black tracking-tight text-slate-900 flex items-center gap-3">
                      <span className="bg-slate-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span>
                      Delivery Zone
                    </h2>
                  </div>
                  <div className="relative group">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={20} />
                    <select
                      value={deliveryZone}
                      onChange={(e) => setDeliveryZone(e.target.value as "inside" | "outside")}
                      className="w-full pl-12 pr-10 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-base font-bold text-slate-900 focus:bg-white focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 outline-none transition-all appearance-none cursor-pointer shadow-sm"
                    >
                      <option value="inside">Inside Dhaka ({currencySymbol}{insideDhaka})</option>
                      <option value="outside">Outside Dhaka ({currencySymbol}{outsideDhaka})</option>
                    </select>
                    <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={20} />
                  </div>
                </div>

                {/* Payment */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100">
                  <h2 className="text-lg font-black tracking-tight text-slate-900 flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                    <span className="bg-slate-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">4</span>
                    Payment Method
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {isCodEnabled && (
                      <button type="button" onClick={() => setPaymentMethod("CASH ON DELIVERY")} className={`relative p-5 rounded-2xl border-2 text-left transition-all duration-300 ${paymentMethod === 'CASH ON DELIVERY' ? 'border-emerald-500 bg-emerald-50/50' : 'border-slate-100 hover:border-slate-200 opacity-60 hover:opacity-100'}`}>
                        <div className="flex items-center gap-3 mb-1">
                          <div className={`p-2.5 rounded-xl ${paymentMethod === 'CASH ON DELIVERY' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}><MapPin size={20} /></div>
                          <p className="font-bold text-slate-900">Cash on Delivery</p>
                        </div>
                        <p className="text-xs text-slate-500 font-medium ml-12 pl-1">Pay when you receive</p>
                        {paymentMethod === 'CASH ON DELIVERY' && <CheckCircle2 className="absolute top-4 right-4 text-emerald-500" size={20} />}
                      </button>
                    )}
                    {isBkashEnabled && (
                      <button type="button" onClick={() => setPaymentMethod("BKASH")} className={`relative p-5 rounded-2xl border-2 text-left transition-all duration-300 ${paymentMethod === 'BKASH' ? 'border-pink-500 bg-pink-50/50' : 'border-slate-100 hover:border-slate-200 opacity-60 hover:opacity-100'}`}>
                        <div className="flex items-center gap-3 mb-1">
                          <div className={`p-2.5 rounded-xl ${paymentMethod === 'BKASH' ? 'bg-pink-100 text-pink-600' : 'bg-slate-100 text-slate-500'}`}><CreditCard size={20} /></div>
                          <p className="font-bold text-slate-900">bKash Payment</p>
                        </div>
                        <p className="text-xs text-slate-500 font-medium ml-12 pl-1">Pay securely via bKash</p>
                        {paymentMethod === 'BKASH' && <CheckCircle2 className="absolute top-4 right-4 text-pink-500" size={20} />}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* RIGHT: ORDER SUMMARY */}
        <div className="xl:col-span-5">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm xl:sticky xl:top-28">
            <h2 className="text-xl font-black text-slate-900 tracking-tight mb-6 flex items-center gap-2">
              <ShoppingBag size={20} className="text-slate-400" /> Order Summary
            </h2>
              
            <div className="space-y-5 mb-8 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
              {items.map((item) => (
                <div key={item.variantId} className="flex items-center gap-4 group">
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex-shrink-0 overflow-hidden border border-slate-100 relative">
                    <img src={item.image || item.imageUrl || "https://placehold.co/150x150?text=No+Image"} className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute -top-2 -right-2 w-5 h-5 bg-slate-900 text-white text-[10px] font-bold rounded-full flex items-center justify-center z-10">
                      {item.quantity}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 line-clamp-1 mb-1">{item.name}</p>
                    <div className="flex items-center gap-2">
                      {item.color && (
                        <span className="text-[10px] font-bold text-slate-500 uppercase bg-slate-50 px-2 py-0.5 rounded-md border border-slate-100">
                          {item.color}
                        </span>
                      )}
                      {item.size && (
                        <span className="text-[10px] font-bold text-slate-500 uppercase bg-slate-50 px-2 py-0.5 rounded-md border border-slate-100">
                          {item.size}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-black text-slate-900">{currencySymbol}{(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 text-sm font-medium text-slate-500 mb-6 border-b border-slate-100 pb-6">
              <div className="flex justify-between items-center">
                <span>Subtotal</span>
                <span className="font-bold text-slate-800">
                  {currencySymbol}{subtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Delivery Charge</span>
                <span className="font-bold text-slate-800">
                  {currencySymbol}{shipping.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-end mb-8">
              <span className="text-sm font-bold text-slate-800">Total Amount</span>
              <span className="text-3xl font-black text-slate-900 tracking-tight">
                <span className="text-xl mr-1 text-slate-400 font-bold">{currencySymbol}</span>
                {total.toLocaleString()}
              </span>
            </div>
            
            <button 
              type="submit" 
              form="checkout-form"
              disabled={step < 2 || isProcessing}
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-sm shadow-md hover:bg-black transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
            >
              {isProcessing ? <><Loader2 className="animate-spin" size={18} /> Processing...</> : <>Confirm Order <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}