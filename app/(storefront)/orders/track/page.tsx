"use client";

import { useState } from "react";
import { Search, ShoppingBag, AlertCircle, Check, Copy, Package, Truck, MapPin, Box } from "lucide-react";

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) return;

    setLoading(true);
    setError("");
    setOrder(null);

    try {
      // Remove any leading '#' and encode the ID properly for the URL
      const cleanOrderId = orderId.trim().replace(/^#/, "");
      const res = await fetch(`/api/orders/track?id=${encodeURIComponent(cleanOrderId)}`, {
        cache: "no-store"
      });
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Order not found. Please check the ID.");
      }
      const data = await res.json();
      
      if (!data || (typeof data === "object" && Object.keys(data).length === 0)) {
        throw new Error("Order not found. Please check the ID.");
      }
      
      setOrder(data?.order || data?.data || data);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusIndex = (status: string) => {
    const s = status?.toUpperCase() || "";
    if (s === "DELIVERED") return 3;
    if (s === "OUT FOR DELIVERY" || s === "SHIPPED") return 2;
    if (s === "PROCESSING") return 1;
    return 0; // Default to PENDING
  };

  const copyToClipboard = () => {
    const isLink = order?.trackingLink && (order.trackingLink.includes('.') || order.trackingLink.startsWith('http'));
    const idToCopy = (order?.trackingLink && !isLink && order.trackingLink.toUpperCase() !== "N/A") 
      ? order.trackingLink 
      : (order?.id || orderId)?.slice(-8).toUpperCase();
      
    if (idToCopy) {
      navigator.clipboard.writeText(idToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Safe Math Calculations
  const shippingCharge = order?.shippingCharge || 0;
  const grandTotal = order?.total || 0;
  const subtotal = grandTotal - shippingCharge;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 py-12 md:py-20 px-4 sm:px-6">
      
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* 01. App-like Hero & Search Section */}
        <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-sm border border-slate-100 text-center relative overflow-hidden">
          {/* Decorative background blur */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 opacity-60"></div>
          
          <div className="relative z-10">
            <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 rotate-3">
              <Package size={32} />
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900 mb-4">Track Your Package</h1>
            <p className="text-slate-500 font-medium mb-10 max-w-md mx-auto">
              Enter your tracking number or order ID to see the current status of your delivery.
            </p>

            <form onSubmit={handleTrack} className="max-w-2xl mx-auto flex flex-col sm:flex-row items-center bg-slate-50/50 sm:bg-white sm:border border-slate-200 rounded-full p-2 gap-3 sm:gap-0 focus-within:border-indigo-500 transition-colors shadow-sm">
              <div className="flex-1 flex items-center w-full bg-white border border-slate-200 sm:border-none rounded-full sm:rounded-none px-4 py-1.5 focus-within:ring-2 sm:focus-within:ring-0 ring-indigo-100">
                <Search className="text-slate-400" size={20} />
                <input
                  type="text"
                  placeholder="Order ID (e.g. cmnj...)"
                  required
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  className="w-full pl-3 pr-4 py-3 bg-transparent text-sm font-bold text-slate-800 placeholder:text-slate-400 placeholder:font-medium outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-4 sm:py-3.5 rounded-full transition-all disabled:opacity-60 flex items-center justify-center gap-2 shadow-md shadow-indigo-200"
              >
                {loading ? (
                  <span className="flex items-center gap-2"><Search size={18} className="animate-spin" /></span>
                ) : "Track Order"}
              </button>
            </form>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="flex items-center gap-3 p-5 bg-red-50 text-red-600 rounded-2xl border border-red-100 animate-in fade-in zoom-in-95 duration-300">
            <AlertCircle size={20} />
            <p className="font-bold text-sm">{error}</p>
          </div>
        )}

        {/* 02. Loading Skeleton */}
        {loading && (
          <div className="animate-pulse space-y-6">
            <div className="bg-white h-40 rounded-[2rem] border border-slate-100 p-8">
              <div className="h-6 bg-slate-100 rounded-full w-1/3 mb-8"></div>
              <div className="h-2 bg-slate-50 rounded-full w-full"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white h-64 rounded-[2rem] border border-slate-100"></div>
              <div className="bg-white h-64 rounded-[2rem] border border-slate-100"></div>
            </div>
          </div>
        )}

        {/* 03. Results Area */}
        {order && !loading && (
          <div className="space-y-6 animate-in slide-in-from-bottom-8 fade-in duration-500">
            
            {/* Status Card & Stepper */}
            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 mb-1">Order #{(order?.id || orderId)?.slice(-8).toUpperCase()}</h2>
                  <p className="text-sm font-medium text-slate-500">
                    Placed on <span className="text-slate-700">{order?.createdAt ? new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "N/A"}</span>
                  </p>
                </div>
                <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl font-bold text-sm uppercase tracking-wider flex items-center gap-2 border border-indigo-100">
                   <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                   {order?.status === "SHIPPED" ? "OUT FOR DELIVERY" : (order?.status || "UNKNOWN")}
                </div>
              </div>

              {/* Colorful Stepper */}
              <div className="relative px-2 sm:px-6">
                {/* Track Background */}
                <div className="absolute top-6 left-0 right-0 h-1.5 bg-slate-100 rounded-full z-0"></div>
                {/* Track Progress */}
                <div 
                  className="absolute top-6 left-0 h-1.5 bg-indigo-500 rounded-full z-0 transition-all duration-1000 ease-out"
                  style={{ width: `${(getStatusIndex(order?.status) / 3) * 100}%` }}
                ></div>

                {/* Steps */}
                <div className="flex justify-between relative z-10">
                  {/* PENDING */}
                  <div className="flex flex-col items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors duration-500 ${getStatusIndex(order?.status) >= 0 ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-200' : 'bg-white border-2 border-slate-200 text-slate-400'}`}>
                      <ShoppingBag size={20} />
                    </div>
                    <span className={`text-[11px] font-bold uppercase tracking-wider hidden sm:block ${getStatusIndex(order?.status) >= 0 ? 'text-slate-900' : 'text-slate-400'}`}>Pending</span>
                  </div>

                  {/* PROCESSING */}
                  <div className="flex flex-col items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors duration-500 ${getStatusIndex(order?.status) >= 1 ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-200' : 'bg-white border-2 border-slate-200 text-slate-400'}`}>
                      <Box size={20} />
                    </div>
                    <span className={`text-[11px] font-bold uppercase tracking-wider hidden sm:block ${getStatusIndex(order?.status) >= 1 ? 'text-slate-900' : 'text-slate-400'}`}>Processing</span>
                  </div>

                  {/* SHIPPED */}
                  <div className="flex flex-col items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors duration-500 ${getStatusIndex(order?.status) >= 2 ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-200' : 'bg-white border-2 border-slate-200 text-slate-400'}`}>
                      <Truck size={20} />
                    </div>
                    <span className={`text-[11px] font-bold uppercase tracking-wider hidden sm:block ${getStatusIndex(order?.status) >= 2 ? 'text-slate-900' : 'text-slate-400'}`}>Out for Delivery</span>
                  </div>

                  {/* DELIVERED */}
                  <div className="flex flex-col items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors duration-500 ${getStatusIndex(order?.status) >= 3 ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-white border-2 border-slate-200 text-slate-400'}`}>
                      <MapPin size={20} />
                    </div>
                    <span className={`text-[11px] font-bold uppercase tracking-wider hidden sm:block ${getStatusIndex(order?.status) >= 3 ? 'text-slate-900' : 'text-slate-400'}`}>Delivered</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Info Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Delivery Info Card */}
              <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><MapPin size={18} /></div>
                  <h3 className="font-bold text-slate-800">Delivery Details</h3>
                </div>
                
                <div className="space-y-5 flex-1">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold mb-1">Shipping Address</p>
                    <p className="text-sm font-medium text-slate-800 leading-relaxed">{order?.address || "Address not provided"}</p>
                  </div>
                  
                  <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div className="flex-1">
                      <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold mb-1">
                        {order?.courierName ? `Courier: ${order.courierName}` : "Courier Tracking"}
                      </p>
                      {order?.trackingLink && order.trackingLink.trim() !== "" ? (
                        order.trackingLink.includes('.') || order.trackingLink.startsWith('http') ? (
                          <a href={order.trackingLink.startsWith('http') ? order.trackingLink : `https://${order.trackingLink}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 mt-1 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md shadow-indigo-200 active:scale-95">
                            <Truck size={16} /> Track Package Live
                          </a>
                        ) : (
                          <p className="text-sm font-bold text-slate-800">{order.trackingLink}</p>
                        )
                      ) : (
                        <p className="text-sm font-bold text-slate-800">{(order?.id || orderId)?.slice(-8).toUpperCase()} <span className="text-[10px] font-normal text-slate-500 ml-1">(Pending)</span></p>
                      )}
                    </div>
                    {(!order?.trackingLink || order.trackingLink.trim() === "" || (!order.trackingLink.includes('.') && !order.trackingLink.startsWith('http'))) && (
                      <button 
                        onClick={copyToClipboard}
                        className="text-slate-400 hover:text-indigo-600 bg-white p-2 rounded-xl shadow-sm border border-slate-100 transition-colors shrink-0 ml-4"
                        title="Copy Tracking ID"
                      >
                        {copied ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Order Summary Card */}
              <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><ShoppingBag size={18} /></div>
                  <h3 className="font-bold text-slate-800">Payment Summary</h3>
                </div>
                
                <div className="space-y-4 flex-1">
                  <div className="flex justify-between items-center text-sm font-medium text-slate-600">
                    <span>Subtotal</span>
                    <span className="text-slate-800">৳ {subtotal.toLocaleString()}</span>
                  </div>
                  
                  <div className="flex justify-between items-center text-sm font-medium text-slate-600">
                    <span>Shipping Fee</span>
                    <span className="text-slate-800">৳ {shippingCharge.toLocaleString()}</span>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 border-dashed">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-800">Total Amount</span>
                      <span className="text-xl font-black text-indigo-600">৳ {grandTotal.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                
                <button className="w-full mt-6 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold py-3.5 rounded-2xl transition-colors border border-slate-200 text-sm">
                  Download Invoice
                </button>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}