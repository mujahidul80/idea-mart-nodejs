"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, Package, User, MapPin, 
  CreditCard, Calendar, Truck, CheckCircle2, Edit,
  Mail, Phone, Clock, FileText, AlertCircle, Save, X, Plus, Minus, Trash2
} from "lucide-react";
import PrintButton from "./PrintButton";
import { updateOrderStatus, updateFullOrder } from "./actions";

export default function OrderClient({ order, settings, paymentMethods, allProducts }: any) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Editable States
  const [status, setStatus] = useState(order.status?.toUpperCase() || "PENDING");
  const [paymentMethod, setPaymentMethod] = useState(order.paymentMethod || "CASH ON DELIVERY");
  const [address, setAddress] = useState(order.address || "");
  const [courierName, setCourierName] = useState(order.courierName || "");
  const [trackingLink, setTrackingLink] = useState(order.trackingLink || "");
  const [items, setItems] = useState(() => order.items.map((i: any) => ({
    ...i,
    uid: Math.random().toString(36).substring(2, 9) // Unique local ID for mapping
  })));

  // Sync state when order prop changes (e.g. after router.refresh)
  useEffect(() => {
    setStatus(order.status?.toUpperCase() || "PENDING");
    setPaymentMethod(order.paymentMethod || "CASH ON DELIVERY");
    setAddress(order.address || "");
    setCourierName(order.courierName || "");
    setTrackingLink(order.trackingLink || "");
    setItems(order.items?.map((i: any) => ({
      ...i,
      uid: Math.random().toString(36).substring(2, 9)
    })) || []);
  }, [order]);

  // Recalculations
  const deliveryFee = order.shippingCharge || 0;
  const subtotal = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
  const totalAmount = subtotal + deliveryFee;

  const STATUS_STEPS = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
  const isCancelled = status === 'CANCELLED';
  const currentStepIndex = STATUS_STEPS.indexOf(status) >= 0 ? STATUS_STEPS.indexOf(status) : 0;

  const getStatusColor = (s: string) => {
    switch (s?.toUpperCase()) {
      case 'DELIVERED': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'PROCESSING': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'CANCELLED': return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'SHIPPED': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      default: return 'bg-amber-100 text-amber-700 border-amber-200'; 
    }
  };

  const orderDate = new Date(order.createdAt).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit"
  });

  // Actions for Edit Mode
  const handleQuantityChange = (uid: string, delta: number) => {
    setItems((prev: any) => prev.map((item: any) => {
      if (item.uid === uid) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    }));
  };

  const handleRemoveItem = (uid: string) => {
    setItems((prev: any) => prev.filter((item: any) => item.uid !== uid));
  };

  const handleAddProduct = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const variantId = e.target.value;
    if (!variantId) return;

    let selectedVariant: any = null;
    let parentProduct: any = null;
    for (const prod of allProducts) {
      const v = prod.variants.find((v: any) => v.id === variantId);
      if (v) { selectedVariant = v; parentProduct = prod; break; }
    }

    if (selectedVariant) {
      const existing = items.find((i: any) => i.variantId === variantId);
      if (existing) {
        handleQuantityChange(existing.uid, 1);
      } else {
        setItems((prev: any) => [...prev, {
          uid: Math.random().toString(36).substring(2, 9),
          variantId: selectedVariant.id,
          quantity: 1,
          price: selectedVariant.price || parentProduct.basePrice,
          variant: { ...selectedVariant, product: parentProduct }
        }]);
      }
    }
    e.target.value = ""; // Reset dropdown
  };

  const handleSaveAll = async () => {
    if (items.length === 0) return alert("You must have at least one product in the order.");
    setIsSaving(true);
    
    const payload = {
      status,
      paymentMethod,
      address,
      courierName,
      trackingLink,
      total: totalAmount,
      items: items.map((i: any) => ({ variantId: i.variantId, quantity: i.quantity, price: i.price }))
    };

    const res = await updateFullOrder(order.id, payload);
    setIsSaving(false);
    if (res.success) {
      setIsEditing(false);
      router.refresh();
    } else {
      alert("Failed to update order: " + res.error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24 print:bg-white print:min-h-0 print:pb-0">
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          html, body { height: auto !important; min-height: auto !important; overflow: visible !important; background-color: white !important; color: black !important; }
          /* Admin Layout Resets */
          .h-screen, .min-h-screen, .flex-1, main { height: auto !important; min-height: 0 !important; overflow: visible !important; display: block !important; position: static !important; }
          .overflow-hidden, .overflow-y-auto, .overflow-x-hidden { overflow: visible !important; }
          /* Disable Animations that cause blank pages (opacity: 0) */
          *, *::before, *::after { 
             animation: none !important; 
             transition: none !important; 
             opacity: 1 !important; 
             transform: none !important; 
          }
          /* Hide navigation and extra UI */
          aside, header, nav, .print\\:hidden { display: none !important; }
          @page { margin: 1cm; }
        }
      `}} />
      {/* Sticky Top Bar */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200 shadow-sm print:relative print:bg-transparent print:border-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/admin/orders" className="p-2.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors shadow-sm print:hidden">
              <ChevronLeft size={18} className="text-slate-600" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-slate-900">Order #{order.id.slice(-8).toUpperCase()}</h1>
                <span className={`px-3 py-1 rounded-full font-bold text-[10px] uppercase tracking-widest border ${getStatusColor(status)}`}>{status}</span>
              </div>
              <p className="text-sm font-medium text-slate-500 mt-0.5 flex items-center gap-1.5"><Calendar size={14} className="text-slate-400" /> {orderDate}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {isEditing ? (
              <>
                <button onClick={() => setIsEditing(false)} className="flex items-center gap-2 px-4 py-2.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-xl text-sm font-bold transition-colors">
                  <X size={16} /> Cancel
                </button>
                <button onClick={handleSaveAll} disabled={isSaving} className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl text-sm font-bold transition-colors shadow-sm disabled:opacity-50">
                  <Save size={16} /> {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </>
            ) : (
              <>
                <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 px-4 py-2.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-xl text-sm font-bold transition-colors print:hidden">
                  <Edit size={16} /> Edit Order
                </button>
                <PrintButton />
              </>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 print:mt-4">
        {/* Status Timeline */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 mb-8 print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Order Status</h3>
            
            {isEditing ? (
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="bg-indigo-50 border border-indigo-200 text-indigo-700 text-sm font-bold rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer">
                {['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            ) : (
              <select value={status} onChange={async (e) => {
                setStatus(e.target.value); // এটি সাথে সাথে অ্যানিমেশন চালু করবে
                const fd = new FormData();
                fd.append("orderId", order.id);
                fd.append("status", e.target.value);
                await updateOrderStatus(fd);
              }} className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer">
                {['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            )}
          </div>
          
          {isCancelled ? (
            <div className="flex flex-col gap-3 text-rose-600 bg-rose-50 p-4 rounded-xl border border-rose-100">
              <div className="flex items-center gap-3">
                <AlertCircle size={24} /><div><p className="font-bold">This order has been cancelled.</p><p className="text-sm text-rose-500">No further processing will be done for this order.</p></div>
              </div>
              {order.cancelReason && (
                <div className="mt-2 p-3 bg-white/60 rounded-lg text-sm border border-rose-100">
                  <span className="font-bold text-rose-800">Cancellation Reason: </span>
                  <span className="text-rose-600">{order.cancelReason}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="relative flex justify-between items-center">
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 transition-all duration-500" style={{ width: `${(currentStepIndex / (STATUS_STEPS.length - 1)) * 100}%` }} />
              </div>
              {STATUS_STEPS.map((step, index) => {
                const isCompleted = index <= currentStepIndex;
                return (
                  <div key={step} className="relative z-10 flex flex-col items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 transition-colors ${isCompleted ? 'bg-indigo-600 border-indigo-100 text-white' : 'bg-white border-slate-100 text-slate-300'}`}>
                      {step === 'PENDING' && <Clock size={16} />}{step === 'PROCESSING' && <Package size={16} />}
                      {step === 'SHIPPED' && <Truck size={16} />}{step === 'DELIVERED' && <CheckCircle2 size={16} />}
                    </div>
                    <span className={`text-[10px] sm:text-xs font-bold uppercase tracking-widest absolute -bottom-6 ${index === currentStepIndex ? 'text-indigo-700' : isCompleted ? 'text-slate-700' : 'text-slate-400'}`}>{step}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 print:flex print:flex-col print:gap-6">
          <div className="lg:col-span-8 space-y-8 print:space-y-4">
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden print:border-slate-200 print:shadow-none print:overflow-visible">
              <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
                <div className="p-2 bg-white shadow-sm border border-slate-200 text-slate-600 rounded-lg"><Package size={24} /></div>
                <div><h2 className="text-lg font-bold text-slate-800">Order Items</h2><p className="text-xs font-medium text-slate-500 mt-0.5">Purchased products overview</p></div>
              </div>

              <div className="overflow-x-auto p-6 print:overflow-visible print:p-4">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="pb-3 text-[11px] font-black uppercase tracking-widest text-slate-400">Product</th>
                      <th className="pb-3 text-[11px] font-black uppercase tracking-widest text-slate-400 text-center">Qty</th>
                      <th className="pb-3 text-[11px] font-black uppercase tracking-widest text-slate-400 text-right">Price</th>
                      <th className="pb-3 text-[11px] font-black uppercase tracking-widest text-slate-400 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {items.map((item: any) => (
                      <tr key={item.uid} className="hover:bg-slate-50/80 transition-colors group">
                        <td className="py-5">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center border border-slate-200 overflow-hidden flex-shrink-0">
                              {item.variant?.product?.variants?.[0]?.imageUrl ? <img src={item.variant.product.variants[0].imageUrl} alt="Product" className="w-full h-full object-cover transition-transform group-hover:scale-105" /> : <Package size={20} className="text-slate-300" />}
                            </div>
                            <div>
                              <p className="font-bold text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">{item.variant?.product?.name || "Unknown Product"}</p>
                              {item.variant && <p className="text-[11px] font-medium text-slate-500 mt-1 flex items-center gap-2">{item.variant.color && `Color: ${item.variant.color} `} {item.variant.size && <><span className="w-1 h-1 rounded-full bg-slate-300" /> Size: {item.variant.size}</>}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="py-5 text-center">
                          {isEditing ? (
                            <div className="flex items-center justify-center gap-2 bg-slate-100 rounded-lg p-1 w-max mx-auto border border-slate-200">
                              <button onClick={() => handleQuantityChange(item.uid, -1)} className="p-1 hover:bg-white rounded text-slate-600 shadow-sm transition-all"><Minus size={14}/></button>
                              <span className="w-6 text-center font-bold text-sm text-slate-800">{item.quantity}</span>
                              <button onClick={() => handleQuantityChange(item.uid, 1)} className="p-1 hover:bg-white rounded text-slate-600 shadow-sm transition-all"><Plus size={14}/></button>
                            </div>
                          ) : (
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs">{item.quantity}</span>
                          )}
                        </td>
                        <td className="py-5 text-right font-bold text-slate-600">৳{(item.price).toLocaleString()}</td>
                        <td className="py-5 text-right font-black text-slate-800 flex items-center justify-end gap-3 pt-[26px] border-none">
                          ৳{(item.price * item.quantity).toLocaleString()}
                          {isEditing && (
                            <button onClick={() => handleRemoveItem(item.uid)} className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg transition-colors ml-2" title="Remove Item"><Trash2 size={16}/></button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {isEditing && (
                      <tr>
                        <td colSpan={4} className="py-4 border-t border-dashed">
                          <select onChange={handleAddProduct} defaultValue="" className="w-full bg-slate-50 border border-indigo-200 text-slate-700 text-sm font-semibold rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer">
                            <option value="" disabled>+ Add Product to Order...</option>
                            {allProducts.map((p: any) => (
                              <optgroup key={p.id} label={p.name}>
                                {p.variants.map((v: any) => (
                                  <option key={v.id} value={v.id}>{p.name} - {v.color || ''} {v.size || ''} (Stock: {v.stock}) - ৳{v.price || p.basePrice}</option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              
              {/* Order Totals Summary */}
              <div className="p-6 bg-slate-50/50 border-t border-slate-100 flex justify-end print:bg-white">
                <div className="w-full max-w-sm space-y-3">
                  <div className="flex justify-between text-sm font-medium text-slate-500"><span className="flex items-center gap-2"><FileText size={14}/> Subtotal</span><span className="font-bold text-slate-700">৳{subtotal.toLocaleString()}</span></div>
                  <div className="flex justify-between text-sm font-medium text-slate-500"><span className="flex items-center gap-2"><Truck size={14}/> Delivery Fee</span><span className="font-bold text-slate-700">৳{deliveryFee.toLocaleString()}</span></div>
                  <div className="flex justify-between text-lg font-black text-slate-900 border-t border-slate-200 pt-4 mt-2"><span>Total Amount</span><span className="text-indigo-600">৳{totalAmount.toLocaleString()}</span></div>
                </div>
              </div>
            </section>
          </div>

          <div className="lg:col-span-4 space-y-8 print:space-y-4 print:break-inside-avoid">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6 print:shadow-none print:p-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4"><div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><User size={18} /></div><h3 className="font-bold text-slate-800">Customer Info</h3></div>
              <div className="space-y-5">
                <div><p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Name</p><p className="font-bold text-slate-800 mt-1">{order.user?.name || order.customerName || "Guest User"}</p></div>
                {(order.user?.email || order.customerEmail) && (<div><p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Email Address</p><a href={`mailto:${order.user?.email || order.customerEmail}`} className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline"><Mail size={14} /> {order.user?.email || order.customerEmail}</a></div>)}
                {order.phone && (<div><p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Phone Number</p><a href={`tel:${order.phone}`} className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline"><Phone size={14} /> {order.phone}</a></div>)}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6 print:shadow-none print:p-4 print:break-inside-avoid">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4"><div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><MapPin size={18} /></div><h3 className="font-bold text-slate-800">Delivery Details</h3></div>
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Shipping Address</p>
                  {isEditing ? (
                    <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={3} className="w-full mt-2 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none"></textarea>
                  ) : (
                    <p className="font-bold text-slate-700 leading-relaxed mt-2 text-sm bg-slate-50 p-4 rounded-xl border border-slate-100 print:bg-white print:p-0 print:border-none print:mt-1">{address || "No address provided."}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-4 print:border-none print:pt-2">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Courier Name</p>
                    {isEditing ? (
                      <input type="text" value={courierName} onChange={(e) => setCourierName(e.target.value)} placeholder="e.g. Steadfast, Pathao" className="w-full mt-2 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all" />
                    ) : (
                      <p className="font-bold text-slate-700 mt-2 text-sm">{courierName || "Standard Delivery"}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tracking Link / ID</p>
                    {isEditing ? (
                      <input type="text" value={trackingLink} onChange={(e) => setTrackingLink(e.target.value)} placeholder="e.g. https://steadfast.com.bd/..." className="w-full mt-2 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all" />
                    ) : (
                  <div className="mt-2 text-sm truncate" title={trackingLink}>
                    {trackingLink ? (
                      trackingLink.startsWith('http') ? (
                        <a href={trackingLink} target="_blank" rel="noopener noreferrer" className="font-bold text-blue-600 hover:text-blue-700 hover:underline">{trackingLink}</a>
                      ) : (
                        <p className="font-bold text-slate-700">{trackingLink}</p>
                      )
                    ) : (
                      <p className="font-bold text-slate-700">N/A</p>
                    )}
                  </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6 print:shadow-none print:p-4 print:break-inside-avoid">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4"><div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><CreditCard size={18} /></div><h3 className="font-bold text-slate-800">Payment Method</h3></div>
              <div className="space-y-4">
                {isEditing ? (
                  <div className="flex flex-col gap-2 print:hidden">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Update Method</p>
                    <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm font-bold rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500/20 transition-all cursor-pointer">
                      <option value="CASH ON DELIVERY">CASH ON DELIVERY</option>
                      {settings?.bkashEnabled && <option value="bKash">bKash</option>}
                      {paymentMethods.map((pm: any) => <option key={pm.id} value={pm.name}>{pm.name}</option>)}
                      {paymentMethod !== "CASH ON DELIVERY" && paymentMethod !== "bKash" && !paymentMethods.some((pm: any) => pm.name === paymentMethod) && <option value={paymentMethod}>{paymentMethod}</option>}
                    </select>
                  </div>
                ) : (
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 hidden print:block">Payment Method</p>
                    <p className="font-bold text-slate-800 text-sm uppercase bg-slate-50 p-4 rounded-xl border border-slate-100 print:bg-transparent print:p-0 print:border-none">{paymentMethod}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}