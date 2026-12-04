
"use client";

import { useState } from "react";
import { Package, Truck, ArrowLeft, XCircle, CheckCircle2, Clock, MapPin, FileText, Phone } from "lucide-react";
import Link from "next/link";
import { cancelUserOrder } from "./actions";
import { useRouter } from "next/navigation";

export default function OrderDetailsClient({ order }: { order: any }) {
  const router = useRouter();
  const [cancelling, setCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [otherReason, setOtherReason] = useState("");

  const handleCancel = async () => {
    const finalReason = cancelReason === "Other" ? otherReason : cancelReason;
    if (!finalReason) return alert("Please select or enter a reason for cancellation.");
    
    setCancelling(true);
    const res = await cancelUserOrder(order.id, finalReason);
    setCancelling(false);
    
    if (res.success) {
      setShowCancelModal(false);
      router.refresh();
    } else {
      alert(res.error);
    }
  };

  const isCancelled = order.status.toUpperCase() === "CANCELLED";
  const steps = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED"];
  const currentStepIndex = steps.indexOf(order.status.toUpperCase());

  return (
    <div className="space-y-6 font-sans">
      <Link href="/dashboard/orders" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#003e86] transition-colors">
        <ArrowLeft size={16} /> Back to Orders
      </Link>

      {/* Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Order #{String(order.id).slice(-8).toUpperCase()}</h1>
          <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
            <Clock size={14} /> 
            Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        <div className="flex items-center gap-3">
            <Link 
              href={`/orders/track?orderId=${order.id}&phone=${order.phone}`}
              target="_blank"
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2.5 rounded-xl font-bold text-sm transition-colors border border-slate-200 flex items-center gap-2 shrink-0 active:scale-95"
              >
              <Truck size={16} /> Track Order
            </Link>
            {order.status === "PENDING" && (
              <button 
                onClick={() => setShowCancelModal(true)} 
                className="bg-red-50 hover:bg-red-100 text-red-600 px-5 py-2.5 rounded-xl font-bold text-sm transition-colors border border-red-200 flex items-center gap-2 shrink-0 active:scale-95"
              >
                <XCircle size={16} /> Cancel Order
              </button>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Progress Tracker */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2"><Truck size={20} className="text-[#003e86]"/> Order Status</h2>
            {isCancelled ? (
              <div className="flex items-center gap-3 text-red-600 bg-red-50 p-5 rounded-xl border border-red-100">
                <XCircle size={28} />
                <div>
                  <p className="font-bold text-lg">Order Cancelled</p>
                  <p className="text-sm text-red-500 mt-0.5">This order has been cancelled and will not be delivered.</p>
                </div>
              </div>
            ) : (
              <div className="relative pt-2 pb-6 sm:pb-2">
                {/* Desktop Line */}
                <div className="hidden sm:block absolute top-1/2 left-0 w-full h-1 bg-slate-100 -translate-y-1/2 rounded-full"></div>
                <div className="hidden sm:block absolute top-1/2 left-0 h-1 bg-emerald-500 -translate-y-1/2 rounded-full transition-all duration-500" style={{ width: `${(Math.max(currentStepIndex, 0) / (steps.length - 1)) * 100}%` }}></div>
                
                {/* Mobile Line */}
                <div className="sm:hidden absolute top-0 left-6 h-full w-1 bg-slate-100 -translate-x-1/2 rounded-full"></div>
                <div className="sm:hidden absolute top-0 left-6 w-1 bg-emerald-500 -translate-x-1/2 rounded-full transition-all duration-500" style={{ height: `${(Math.max(currentStepIndex, 0) / (steps.length - 1)) * 100}%` }}></div>
                
                <div className="flex flex-col sm:flex-row justify-between relative z-10 gap-8 sm:gap-0">
                  {steps.map((step, idx) => {
                    const isCompleted = currentStepIndex >= idx;
                    return (
                      <div key={step} className="flex sm:flex-col items-center gap-4 sm:gap-2">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 transition-colors duration-300 ${isCompleted ? 'bg-emerald-500 border-white text-white shadow-md' : 'bg-white border-slate-100 text-slate-400'}`}>
                          {isCompleted ? <CheckCircle2 size={24} /> : <Clock size={24} />}
                        </div>
                        <div className="sm:text-center">
                          <p className={`font-bold text-sm ${isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>{step}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Order Items */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2"><Package size={20} className="text-[#003e86]" /> Items Ordered</h2>
            <div className="space-y-4">
              {order.items.map((item: any, idx: number) => (
                <div key={idx} className="flex items-center gap-4 pb-4 border-b border-slate-50 last:pb-0 last:border-0 group">
                  <div className="w-20 h-20 bg-slate-50 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center border border-slate-100">
                     {item.variant?.imageUrl || item.variant?.product?.variants?.[0]?.imageUrl ? (
                        <img src={item.variant?.imageUrl || item.variant?.product?.variants?.[0]?.imageUrl} alt="Product" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                     ) : (
                        <Package size={28} className="text-slate-300" />
                     )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900 line-clamp-1">{item.productName || item.variant?.product?.name || "Product"}</h3>
                    <div className="text-sm text-slate-500 mt-1 flex flex-wrap gap-x-3 gap-y-1">
                       {item.variant?.size && <span className="bg-slate-100 px-2 py-0.5 rounded text-xs font-semibold text-slate-600">Size: {item.variant.size}</span>}
                       <span className="font-medium text-slate-600">Qty: {item.quantity}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-black text-[#003e86] text-lg">TK {(item.price * item.quantity).toLocaleString()}</p>
                    <p className="text-xs text-slate-400 font-medium">{item.price.toLocaleString()} x {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Order Summary */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2"><FileText size={16} /> Payment Summary</h2>
            <div className="space-y-3 mb-4 text-sm">
               <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-bold text-slate-900">৳{(order.total - (order.deliveryCharge || order.shippingCharge || 0)).toLocaleString()}</span>
               </div>
               <div className="flex justify-between text-slate-600">
                  <span>Shipping Fee</span>
                  <span className="font-bold text-slate-900">৳{(order.deliveryCharge || order.shippingCharge || 0).toLocaleString()}</span>
               </div>
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-slate-100">
               <span className="font-bold text-slate-900">Total Amount</span>
               <span className="text-2xl font-black text-[#003e86]">৳{order.total.toLocaleString()}</span>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2"><MapPin size={16} /> Shipping Details</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <div className="bg-blue-50 p-2 rounded-lg text-[#003e86] shrink-0"><FileText size={16} /></div>
                <div>
                  <p className="font-bold text-slate-900">{order.name}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-blue-50 p-2 rounded-lg text-[#003e86] shrink-0"><Phone size={16} /></div>
                <div>
                  <p className="font-medium text-slate-600 mt-1">{order.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-blue-50 p-2 rounded-lg text-[#003e86] shrink-0"><MapPin size={16} /></div>
                <div>
                  <p className="font-medium text-slate-600 mt-1 leading-relaxed">{order.address}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
             <div className="p-6 border-b border-slate-100 bg-slate-50/50">
               <h3 className="text-xl font-black text-slate-900 flex items-center gap-2"><XCircle className="text-red-500" /> Cancel Order</h3>
               <p className="text-sm text-slate-500 mt-2">Please tell us why you are cancelling this order. This helps us improve our service.</p>
             </div>
             <div className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Select a Reason <span className="text-red-500">*</span></label>
                  <select
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    className="w-full border-2 border-slate-200 rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-600/10 focus:border-blue-600 outline-none transition-all bg-white font-medium text-slate-700 cursor-pointer"
                  >
                    <option value="">Choose a reason...</option>
                    <option value="Changed my mind">Changed my mind</option>
                    <option value="Found a better price elsewhere">Found a better price elsewhere</option>
                    <option value="Ordered by mistake">Ordered by mistake</option>
                    <option value="Delivery is taking too long">Delivery is taking too long</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                {cancelReason === "Other" && (
                  <div className="animate-in slide-in-from-top-2 fade-in duration-200">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Additional Details <span className="text-red-500">*</span></label>
                    <textarea
                      value={otherReason}
                      onChange={(e) => setOtherReason(e.target.value)}
                      className="w-full border-2 border-slate-200 rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-600/10 focus:border-blue-600 outline-none transition-all bg-white font-medium text-slate-700 min-h-[100px] resize-y"
                      placeholder="Please provide more details..."
                    ></textarea>
                  </div>
                )}
             </div>
             <div className="p-6 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50">
                <button 
                  onClick={() => {
                    setShowCancelModal(false);
                    setCancelReason("");
                    setOtherReason("");
                  }} 
                  disabled={cancelling} 
                  className="px-5 py-2.5 rounded-xl font-bold text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors text-sm active:scale-95"
                >
                  Keep Order
                </button>
                <button 
                  onClick={handleCancel} 
                  disabled={cancelling || !cancelReason || (cancelReason === "Other" && !otherReason.trim())} 
                  className="px-5 py-2.5 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center gap-2 active:scale-95"
                >
                  {cancelling ? "Cancelling..." : "Confirm Cancellation"}
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
