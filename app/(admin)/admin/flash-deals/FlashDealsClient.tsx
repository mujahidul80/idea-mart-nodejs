"use client";

import { useState, useTransition } from "react";
import { Search, Zap, CheckCircle2, Loader2, Save, Calendar, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { updateFlashDealSettings, toggleFlashDealProduct } from "./actions";

export default function FlashDealsClient({ products, settings }: { products: any[], settings: any }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [priceModalProduct, setPriceModalProduct] = useState<any | null>(null);
  const [flashPriceInput, setFlashPriceInput] = useState("");
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  // datetime-local ইনপুটের জন্য তারিখ ফরম্যাট করুন
  const currentEndTime = settings?.flashDealEndTime 
    ? new Date(settings.flashDealEndTime).toISOString().slice(0, 16) 
    : "";

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const initiateToggle = (product: any) => {
    if (!product.isFlashDeal) {
      // Opening modal to add
      setPriceModalProduct(product);
      setFlashPriceInput(product.basePrice.toString());
    } else {
      // Removing from flash deal directly
      processToggle(product, false, null);
    }
  };

  const processToggle = async (product: any, isFlashDeal: boolean, price: number | null) => {
    setLoadingId(product.id);
    try {
      await toggleFlashDealProduct(product.id, isFlashDeal, price);
      showNotification(isFlashDeal ? "Added to Flash Deals!" : "Removed from Flash Deals!");
    } catch (error) {
      showNotification("Update failed", "error");
    } finally {
      setLoadingId(null);
      setPriceModalProduct(null);
    }
  };

  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-screen relative">
      {/* Notification Toast */}
      <div className={`fixed top-6 right-6 z-[100] px-6 py-3 rounded-xl shadow-lg text-white font-bold flex items-center gap-2 transition-all duration-500 transform ${notification ? 'translate-y-0 opacity-100' : '-translate-y-8 opacity-0 pointer-events-none'} ${notification?.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'}`}>
        {notification?.type === 'success' ? <CheckCircle2 size={20} /> : <Zap size={20} />}
        {notification?.message}
      </div>

      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-slate-800 flex items-center gap-3">
            <Zap className="text-amber-500" fill="currentColor" size={28} />
            Flash Deals Manager
          </h2>
          <p className="text-slate-500 font-medium mt-1">Select which products to showcase in the Flash Deals section.</p>
        </div>
      </div>

      {/* Settings Form */}
      <form action={(formData) => {
        startTransition(async () => {
          try {
            await updateFlashDealSettings(formData);
            showNotification("Flash Deal settings updated!");
          } catch (e) {
            showNotification("Failed to update settings", "error");
          }
        });
      }}>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-700 flex items-center gap-2"><Calendar size={18} /> Campaign End Time</h3>
          <p className="text-sm text-slate-500">Set a date and time for when the flash sale will automatically end. Leave it blank to disable the flash sale section.</p>
          <div className="flex items-center gap-4">
            <input 
              type="datetime-local"
              name="flashDealEndTime"
              defaultValue={currentEndTime}
              className="w-full max-w-sm p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:bg-white outline-none transition-all"
            />
            <button type="submit" disabled={isPending} className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-6 rounded-lg uppercase tracking-widest text-sm transition-all flex items-center gap-2 disabled:bg-slate-400">
              {isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Save
            </button>
          </div>
        </div>
      </form>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search products..." 
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:bg-white outline-none transition-all"
            value={search} 
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((p) => (
            <div key={p.id} className={`p-4 rounded-xl border-2 transition-all ${p.isFlashDeal ? 'border-amber-400 bg-amber-50/30' : 'border-slate-100 hover:border-slate-200 bg-white'}`}>
              <div className="flex gap-4 items-center">
                <img 
                  src={p.variants[0]?.imageUrl || "https://placehold.co/100x100?text=No+Image"} 
                  alt={p.name}
                  className="w-16 h-16 object-cover rounded-lg border border-slate-200"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-800 truncate text-sm">{p.name}</h4>
                  <p className="text-xs text-slate-500 mt-1">Base: ৳{p.basePrice}</p>
                  {p.isFlashDeal && <p className="text-xs font-bold text-amber-600 mt-0.5">Flash: ৳{p.flashDealPrice}</p>}
                </div>
              </div>
              
              <button 
                onClick={() => initiateToggle(p)}
                disabled={loadingId === p.id}
                className={`mt-4 w-full py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                  p.isFlashDeal 
                    ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {loadingId === p.id ? <Loader2 size={16} className="animate-spin" /> : p.isFlashDeal ? <><CheckCircle2 size={16} /> Active Flash Deal</> : <><Zap size={16} /> Add to Flash Deals</>}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Price Input Modal */}
      {priceModalProduct && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-6">
            <div className="flex justify-between items-start">
              <h3 className="text-xl font-bold text-slate-800">Set Flash Deal Price</h3>
              <button onClick={() => setPriceModalProduct(null)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X size={24} />
              </button>
            </div>
            <div>
              <p className="text-slate-600 text-sm mb-4">
                Enter the flash deal price for <strong className="text-slate-800">{priceModalProduct.name}</strong>.
              </p>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-4">
                <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Base Price</span>
                <div className="text-2xl font-black text-slate-800">৳{priceModalProduct.basePrice}</div>
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Flash Deal Price (৳)</label>
                <input 
                  type="number" 
                  className="w-full px-5 py-3.5 bg-white border-2 border-slate-200 rounded-xl focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 outline-none transition-all text-lg font-bold text-slate-800"
                  value={flashPriceInput}
                  onChange={(e) => setFlashPriceInput(e.target.value)}
                  autoFocus
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button 
                onClick={() => setPriceModalProduct(null)}
                className="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => processToggle(priceModalProduct, true, parseFloat(flashPriceInput))}
                disabled={loadingId === priceModalProduct.id || !flashPriceInput}
                className="px-6 py-3 rounded-xl font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                {loadingId === priceModalProduct.id ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} />}
                Confirm & Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
