"use client";

import { useState, useEffect } from "react";
import { Search, Package, MapPin, ShoppingBag, Mail, Copy, Check, ArrowRight } from "lucide-react";

export default function TrackOrderClient() {
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [trackedData, setTrackedData] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const id = searchParams.get("id");
    if (id) {
      setOrderId(id.length > 8 ? id.slice(-8).toUpperCase() : id);
      fetchOrder(id);
    }
  }, []);

  const fetchOrder = async (id: string) => {
    if (!id.trim()) return;

    setLoading(true);
    setError("");
    setTrackedData(null);
    
    try {
      const cleanOrderId = id.trim().replace(/^#/, "");
      const res = await fetch(`/api/orders/track?id=${encodeURIComponent(cleanOrderId)}`, {
        cache: "no-store"
      });
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Order not found.");
      }
      const data = await res.json();
      
      if (!data || Object.keys(data).length === 0 || data.error) throw new Error(data.error || "Order not found.");
      
      const orderData = data?.order || data?.data || data;
      setTrackedData(orderData);
      
      if (orderData?.id && cleanOrderId === orderData.id) {
        setOrderId(orderData.id.slice(-8).toUpperCase());
      }
    } catch (err: any) {
      setError(err.message || "Failed to track order");
    } finally {
      setLoading(false);
    }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrder(orderId);
  };

  const copyToClipboard = () => {
    if (trackedData?.trackingNumber || trackedData?.id) {
      navigator.clipboard.writeText(trackedData.trackingNumber || `#${String(trackedData.id).slice(-8).toUpperCase()}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-16 md:py-24 font-sans text-neutral-900 bg-white min-h-screen">
      
      {/* 01. Minimal Header */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-3xl md:text-4xl font-light tracking-tight mb-4">Track Your Order</h1>
        <p className="text-neutral-500 text-sm">
          Enter your tracking number or order ID below to receive real-time updates on your shipment status.
        </p>
      </div>

      {/* 02. Search Form (Sleek & Editorial) */}
      <form onSubmit={handleTrack} className="max-w-3xl mx-auto mb-16">
        <div className="flex flex-col md:flex-row border border-neutral-200 rounded-sm overflow-hidden focus-within:border-black transition-colors duration-300">
          
          <div className="flex-1 relative flex items-center border-b md:border-b-0 md:border-r border-neutral-200">
            <ShoppingBag className="absolute left-4 text-neutral-400" size={18} strokeWidth={1.5} />
            <input
              type="text"
              placeholder="Order ID or Tracking Number"
              required
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-transparent text-[13px] text-black font-medium placeholder:text-neutral-400 outline-none"
            />
          </div>
          
          <div className="flex-1 relative flex items-center">
            <Mail className="absolute left-4 text-neutral-400" size={18} strokeWidth={1.5} />
            <input
              type="email"
              placeholder="Email Address (Optional)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-transparent text-[13px] text-black font-medium placeholder:text-neutral-400 outline-none"
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="bg-black hover:bg-neutral-800 text-white px-8 py-4 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shrink-0 text-[12px] font-semibold tracking-widest uppercase"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Search size={16} className="animate-spin" /> Tracking
              </span>
            ) : (
              <>
                Track <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Error Message */}
      {error && (
        <div className="max-w-3xl mx-auto mb-8 p-4 bg-red-50 text-red-600 text-sm font-medium text-center rounded-sm border border-red-100">
          {error}
        </div>
      )}

      {/* 03. Loading Skeleton (Minimalist) */}
      {loading && (
        <div className="animate-pulse space-y-8 max-w-3xl mx-auto">
          <div className="h-4 bg-neutral-100 rounded w-1/3"></div>
          <div className="h-[1px] bg-neutral-100 w-full"></div>
          <div className="flex justify-between">
             <div className="w-8 h-8 bg-neutral-100 rounded-full"></div>
             <div className="w-8 h-8 bg-neutral-100 rounded-full"></div>
             <div className="w-8 h-8 bg-neutral-100 rounded-full"></div>
          </div>
        </div>
      )}

      {/* 04. Results Area */}
      {trackedData && !loading && (
        <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
          
          {/* Order Meta */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 pb-6 border-b border-neutral-200 gap-4">
            <div>
              <h2 className="text-xl font-medium tracking-tight mb-1">Order #{String(trackedData.id).slice(-8).toUpperCase()}</h2>
              <p className="text-[13px] text-neutral-500">Placed on {new Date(trackedData.createdAt || trackedData.date || Date.now()).toLocaleDateString('en-GB')}</p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-[11px] uppercase tracking-widest text-neutral-500 font-semibold mb-1">Status</p>
              <p className="text-lg font-medium text-black uppercase">{trackedData.status || "PENDING"}</p>
            </div>
          </div>

          {/* Minimalist Stepper */}
          <div className="mb-16 px-2 sm:px-10">
            <div className="relative">
              {/* Background Line */}
              <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-neutral-200 -translate-y-1/2 z-0"></div>
              {/* Progress Line */}
              <div 
                className="absolute top-1/2 left-0 h-[1.5px] bg-black -translate-y-1/2 z-0 transition-all duration-1000"
                style={{ width: trackedData.status === 'DELIVERED' ? '100%' : trackedData.status === 'SHIPPED' ? '66%' : trackedData.status === 'PROCESSING' ? '33%' : trackedData.status === 'CANCELLED' ? '0%' : '10%' }}
              ></div>

              {/* Steps */}
              <div className="flex justify-between relative z-10">
                
                {/* Step 1 */}
                <div className="flex flex-col items-center gap-3 bg-white px-2">
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center border-2 border-white ${['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED'].includes(trackedData.status) ? 'bg-black' : 'bg-neutral-300'}`}>
                    {['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED'].includes(trackedData.status) && <Check size={10} className="text-white" strokeWidth={3} />}
                  </div>
                  <div className="text-center">
                    <span className="block text-[10px] font-bold uppercase tracking-widest text-black mb-0.5">Confirmed</span>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex flex-col items-center gap-3 bg-white px-2">
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center border-2 border-white ${['PROCESSING', 'SHIPPED', 'DELIVERED'].includes(trackedData.status) ? 'bg-black' : 'bg-neutral-300'}`}>
                    {['PROCESSING', 'SHIPPED', 'DELIVERED'].includes(trackedData.status) && <Check size={10} className="text-white" strokeWidth={3} />}
                  </div>
                  <div className="text-center">
                    <span className="block text-[10px] font-bold uppercase tracking-widest text-black mb-0.5">Processing</span>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex flex-col items-center gap-3 bg-white px-2">
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center border-2 border-white relative ${['SHIPPED', 'DELIVERED'].includes(trackedData.status) ? 'bg-black' : 'bg-neutral-300'}`}>
                     {trackedData.status === 'SHIPPED' && <span className="absolute inset-0 rounded-full border border-black animate-ping"></span>}
                     {trackedData.status === 'DELIVERED' && <Check size={10} className="text-white" strokeWidth={3} />}
                  </div>
                  <div className="text-center">
                    <span className="block text-[10px] font-bold uppercase tracking-widest text-black mb-0.5">On the Way</span>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="flex flex-col items-center gap-3 bg-white px-2">
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center border-2 border-white ${trackedData.status === 'DELIVERED' ? 'bg-black' : 'bg-neutral-300'}`}>
                    {trackedData.status === 'DELIVERED' && <Check size={10} className="text-white" strokeWidth={3} />}
                  </div>
                  <div className="text-center">
                    <span className={`block text-[10px] font-bold uppercase tracking-widest mb-0.5 ${trackedData.status === 'DELIVERED' ? 'text-black' : 'text-neutral-400'}`}>Delivered</span>
                  </div>
                </div>

              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            
            {/* Package Contents */}
            <div className="md:col-span-2 order-2 md:order-1">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-neutral-500 border-b border-neutral-200 pb-3 mb-6">Package Contents</h3>
              <div className="space-y-6">
                {(trackedData.items || trackedData.orderItems || []).map((item: any, idx: number) => (
                  <div key={item.id || idx} className="flex gap-4 group">
                    <div className="w-20 h-20 bg-neutral-100 flex-shrink-0 rounded-md overflow-hidden">
                       <img src={item.img || item.variant?.imageUrl || item.product?.images?.[0] || "https://placehold.co/150x150?text=No+Image"} alt={item.name || item.variant?.product?.name || item.product?.name || "Product"} className="w-full h-full object-cover mix-blend-multiply" />
                    </div>
                    <div className="flex flex-col justify-center flex-1">
                      <h4 className="text-[13px] font-medium text-black line-clamp-1 mb-1">{item.name || item.variant?.product?.name || item.product?.name || "Product"}</h4>
                      <p className="text-[12px] text-neutral-500">Qty: {item.qty || item.quantity}</p>
                    </div>
                    <div className="flex items-center justify-end">
                      <span className="text-[14px] font-medium text-black">{item.price} TK</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Info Sidebar */}
            <div className="md:col-span-1 order-1 md:order-2">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-neutral-500 border-b border-neutral-200 pb-3 mb-6">Shipping Details</h3>
              
              <div className="bg-neutral-50 p-6 rounded-sm space-y-6">
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-neutral-500 font-semibold mb-1">Courier</p>
                  <p className="text-[14px] font-medium text-black">{trackedData.courier || "Standard Delivery"}</p>
                </div>
                
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-neutral-500 font-semibold mb-1">Tracking Info</p>
                  <div className="flex items-center gap-3">
                    {trackedData.trackingNumber ? (
                      trackedData.trackingNumber.startsWith('http') ? (
                        <a href={trackedData.trackingNumber} target="_blank" rel="noreferrer" className="text-[15px] font-medium text-blue-600 underline tracking-wide hover:text-blue-800 transition-colors">
                          Track Parcel Live ↗
                        </a>
                      ) : (
                        <p className="text-[15px] font-medium text-black tracking-wide">{trackedData.trackingNumber}</p>
                      )
                    ) : (
                      <p className="text-[15px] font-medium text-black tracking-wide">#{String(trackedData.id).slice(-8).toUpperCase()}</p>
                    )}
                    <button 
                      onClick={copyToClipboard}
                      className="text-neutral-400 hover:text-black transition-colors"
                      title="Copy Tracking Info"
                    >
                      {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-neutral-200">
                  <p className="text-[12px] text-neutral-500 leading-relaxed mb-2">Need assistance with your delivery?</p>
                  <button className="text-[12px] font-semibold tracking-wide uppercase text-black border-b border-black pb-0.5 hover:text-neutral-600 hover:border-neutral-600 transition-all">
                    Contact Support
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}