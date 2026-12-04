"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Search, PackageSearch, Truck, CheckCircle, FileText, Loader2, AlertTriangle, Share2, Check, Calendar, MapPin, CreditCard, Box } from "lucide-react";

export default function TrackOrderClient() {
  const [orderId, setOrderId] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const searchParams = useSearchParams();

  const doTrack = useCallback(async (id: string, ph: string) => {
    setError("");
    setLoading(true);
    setOrder(null);
    try {
      const res = await fetch(`/api/orders/track?orderId=${encodeURIComponent(id)}&phone=${encodeURIComponent(ph)}`);
      if (res.ok) {
        const data = await res.json();
        setOrder(data);
      } else {
        const err = await res.json();
        setError(err.error || "Order not found. Please check your credentials.");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId || !phone) {
      setError("Please enter both Order ID and Phone Number.");
      return;
    }
    await doTrack(orderId, phone);
  };

  useEffect(() => {
    const orderIdFromQuery = searchParams.get("orderId");
    const phoneFromQuery = searchParams.get("phone");

    if (orderIdFromQuery && phoneFromQuery) {
      setOrderId(orderIdFromQuery);
      setPhone(phoneFromQuery);
      doTrack(orderIdFromQuery, phoneFromQuery);
    }
  }, [searchParams, doTrack]);

  const handleShare = async () => {
    if (!order) return;
    const shareUrl = window.location.href;
    const shareText = `Track the status of your order #${String(order.id).slice(-8).toUpperCase()}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Track Your Order',
          text: shareText,
          url: shareUrl,
        });
      } catch (error) {
        // Silently ignore user cancellation
      }
    } else {
      // Fallback to copying the link
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const getStatusStep = (status: string) => {
    switch (status) {
      case "PENDING": return 1;
      case "PROCESSING": return 2;
      case "SHIPPED": return 3;
      case "DELIVERED": return 4;
      default: return 0;
    }
  };

  const step = order ? getStatusStep(order.status) : 0;
  const isCancelled = order?.status === "CANCELLED";

  return (
    <main className="min-h-screen bg-slate-50 pt-28 pb-20 font-sans print:pt-0 print:pb-0 print:bg-white">
      
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          /* ওয়েবসাইট এর হেডার এবং ফুটার হাইড করা হচ্ছে */
          header, footer, nav, aside { display: none !important; }
          /* no-print ক্লাসের এলিমেন্টগুলো প্রিন্টে হাইড করা হচ্ছে */
          .no-print { display: none !important; }
          /* বডি এর কালার হোয়াইট এবং মার্জিন ঠিক করা হচ্ছে */
          body, html { background-color: white !important; }
          @page { margin: 1cm; }
        }
      `}}></style>

      <div className="max-w-[1000px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        {!order ? (
          <div className="bg-white rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-200/50 border border-slate-100 relative overflow-hidden max-w-2xl mx-auto mt-4 sm:mt-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
            
            <div className="relative z-10 text-center mb-10">
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <PackageSearch size={32} className="text-emerald-600" />
              </div>
              <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-slate-900 mb-4">
                Track Order
              </h1>
              <p className="text-slate-500 font-medium text-sm sm:text-base">
                Enter your order credentials below to check the real-time status of your delivery.
              </p>
            </div>

            <form onSubmit={handleTrack} className="relative z-10 space-y-5 max-w-md mx-auto">
              {error && (
                <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm font-medium flex items-start gap-2">
                  <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}
              
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 ml-2">Order ID</label>
                <input 
                  type="text" 
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  placeholder="e.g. ORD-123456" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-slate-400 placeholder:font-normal" 
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 ml-2">Phone Number</label>
                <input 
                  type="text" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 01700000000" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-slate-400 placeholder:font-normal" 
                />
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-widest text-xs py-4.5 rounded-2xl shadow-lg shadow-emerald-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70 disabled:pointer-events-none"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Search size={16} strokeWidth={2.5} />}
                {loading ? "Tracking..." : "Track Status"}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-sm no-print">
              <button 
                onClick={() => setOrder(null)} 
                className="text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors"
              >
                ← Track Another Order
              </button>
              <button 
                onClick={handleShare} 
                className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all shadow-md active:scale-95 ${copied ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-slate-900 hover:bg-slate-800 text-white'}`}
              >
                {copied ? <Check size={16} /> : <Share2 size={16} />}
                {copied ? "Link Copied!" : "Share Tracking"}
              </button>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm no-print">
              <h2 className="text-xl font-black text-slate-900 mb-8 uppercase tracking-tight">Tracking Status</h2>
              
              {isCancelled ? (
                <div className="bg-red-50 border border-red-100 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                    <AlertTriangle size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-red-700 mb-1">Order Cancelled</h3>
                  <p className="text-red-500 font-medium text-sm">This order has been cancelled and will not be delivered.</p>
                </div>
              ) : (
                <div className="relative">
                  <div className="absolute left-[28px] sm:left-1/2 top-0 bottom-0 w-1 bg-slate-100 -translate-x-1/2 rounded-full overflow-hidden">
                    <div 
                      className="w-full bg-emerald-500 transition-all duration-1000" 
                      style={{ height: `${((step - 1) / 3) * 100}%` }}
                    ></div>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between relative z-10 gap-8 sm:gap-0">
                    <StatusStep active={step >= 1} done={step > 1} icon={<FileText size={20} />} title="Order Placed" desc="We have received your order" />
                    <StatusStep active={step >= 2} done={step > 2} icon={<Box size={20} />} title="Processing" desc="Your order is being prepared" />
                    <StatusStep active={step >= 3} done={step > 3} icon={<Truck size={20} />} title="Shipped" desc="Order is on the way" />
                    <StatusStep active={step >= 4} done={step > 4} icon={<CheckCircle size={20} />} title="Delivered" desc="Order has been delivered" />
                  </div>
                </div>
              )}
            </div>

            <div id="invoice-area" className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-sm print:shadow-none print:border-none">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b border-slate-100 pb-8 mb-8">
                <div>
                  <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tighter mb-1">Order Details</h1>
                  <p className="text-sm font-bold text-slate-500">#{order.id}</p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Order Date</p>
                  <p className="text-sm font-medium text-slate-800 flex items-center sm:justify-end gap-1.5">
                    <Calendar size={14} className="text-slate-400" />
                    {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-10">
                <div className="bg-slate-50 p-6 rounded-2xl print:bg-white print:border print:border-slate-200">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1.5">
                    <MapPin size={14} /> Shipping Details
                  </p>
                  <h3 className="font-bold text-slate-900 mb-1">{order.name}</h3>
                  <p className="text-sm text-slate-600 mb-1">{order.phone}</p>
                  <p className="text-sm text-slate-600 leading-relaxed">{order.address}</p>
                </div>
                <div className="bg-slate-50 p-6 rounded-2xl print:bg-white print:border print:border-slate-200">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1.5">
                    <CreditCard size={14} /> Payment Info
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Method</span>
                      <span className="font-bold text-slate-900">{order.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Status</span>
                      <span className={`font-bold ${order.isPaid ? "text-emerald-600" : "text-amber-600"}`}>
                        {order.isPaid ? "PAID" : "UNPAID"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto mb-8">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-slate-100">
                      <th className="py-4 px-2 text-[11px] font-black uppercase tracking-widest text-slate-400">Item</th>
                      <th className="py-4 px-2 text-[11px] font-black uppercase tracking-widest text-slate-400 text-center">Qty</th>
                      <th className="py-4 px-2 text-[11px] font-black uppercase tracking-widest text-slate-400 text-right">Price</th>
                      <th className="py-4 px-2 text-[11px] font-black uppercase tracking-widest text-slate-400 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {order.items?.map((item: any, idx: number) => (
                      <tr key={idx}>
                        <td className="py-4 px-2">
                          <p className="font-bold text-slate-900 text-sm">{item.productName || item.variant?.product?.name || "Product"}</p>
                          {(item.color || item.size || item.variant?.color || item.variant?.size) && (
                            <p className="text-xs text-slate-500 mt-1 font-medium">
                              {item.size || item.variant?.size} {item.color || item.variant?.color ? `• ${item.color || item.variant?.color}` : ''}
                            </p>
                          )}
                        </td>
                        <td className="py-4 px-2 text-center text-sm font-bold text-slate-700">{item.quantity}</td>
                        <td className="py-4 px-2 text-right text-sm font-bold text-slate-700">TK {item.price.toLocaleString()}</td>
                        <td className="py-4 px-2 text-right text-sm font-black text-slate-900">TK {(item.price * item.quantity).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end border-t border-slate-100 pt-6">
                <div className="w-full sm:w-1/2 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500 font-medium">Subtotal</span>
                    <span className="font-bold text-slate-800">TK {(order.total - (order.deliveryCharge || 0)).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500 font-medium">Delivery Charge</span>
                    <span className="font-bold text-slate-800">TK {(order.deliveryCharge || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                    <span className="text-base font-black uppercase tracking-tight text-slate-900">Grand Total</span>
                    <span className="text-2xl font-black text-slate-900">TK {order.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-16 text-center text-xs font-medium text-slate-400">
                <p>Thank you for shopping with us!</p>
                <p>If you have any questions regarding this order, please contact support.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function StatusStep({ active, done, icon, title, desc }: { active: boolean, done: boolean, icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex sm:flex-col items-center sm:text-center gap-4 sm:gap-3 w-full sm:w-1/4 relative z-10">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center border-[4px] border-white shadow-sm transition-colors duration-500 shrink-0 ${done ? 'bg-emerald-500 text-white' : active ? 'bg-emerald-100 text-emerald-600 border-emerald-50' : 'bg-slate-100 text-slate-400'}`}>
        {icon}
      </div>
      <div>
        <h4 className={`font-bold text-sm mb-1 ${active ? 'text-slate-900' : 'text-slate-400'}`}>{title}</h4>
        <p className={`text-xs ${active ? 'text-slate-500' : 'text-slate-400'} font-medium`}>{desc}</p>
      </div>
    </div>
  );
}