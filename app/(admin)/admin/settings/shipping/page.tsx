"use client";

import { useState, useEffect } from "react";
import { 
  Truck, Save, Loader2, MapPin, 
  CheckCircle, AlertCircle, X, Navigation, 
  Settings2, Info, Globe, Calculator
} from "lucide-react";

export default function ShippingSettings() {
  const [settings, setSettings] = useState({
    deliveryInsideDhaka: "",
    deliveryOutsideDhaka: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{message: string, type: "success" | "error"} | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data) setSettings((prev) => ({ ...prev, ...data }));
      })
      .catch((err) => console.error("Error fetching settings:", err))
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST", 
        headers: { "Content-Type": "application/json" }, 
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setToast({ message: "Logistics updated successfully", type: "success" });
        setTimeout(() => setToast(null), 3000);
      } else {
        setToast({ message: "Failed to sync logistics data", type: "error" });
      }
    } catch (error) {
      setToast({ message: "Network synchronization failed", type: "error" });
    } finally { 
      setIsSaving(false); 
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="animate-spin text-blue-600" size={40} />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Loading Logistics...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto pb-12 px-4 sm:px-0">
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Header Section */}
        <div className="px-6 sm:px-10 py-8 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-xl text-blue-600">
                <Truck size={24} />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight text-nowrap">Shipping Rates</h2>
            </div>
            <p className="text-sm text-slate-500 mt-2">Manage flat delivery fees for different regional zones.</p>
          </div>
          
          <button 
            type="button" 
            onClick={() => handleSave()}
            disabled={isSaving}
            className="bg-slate-900 hover:bg-black text-white px-8 py-3.5 rounded-2xl font-bold shadow-lg shadow-slate-200 transition-all flex items-center justify-center gap-2 disabled:opacity-70 active:scale-95"
          >
            {isSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} 
            {isSaving ? "Updating..." : "Update Rates"}
          </button>
        </div>

        <div className="p-6 sm:p-10 grid grid-cols-1 xl:grid-cols-12 gap-10">
          
          {/* Form Content */}
          <div className="xl:col-span-8 space-y-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
              <h3 className="text-lg font-bold text-slate-800">Standard Delivery Configuration</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Inside Dhaka */}
              <div className="group space-y-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <MapPin size={14} className="text-blue-600" /> Inside Dhaka
                </label>
                <div className="relative">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-lg text-xs">
                    BDT
                  </div>
                  <input 
                    type="number" 
                    name="deliveryInsideDhaka" 
                    value={settings.deliveryInsideDhaka || ""} 
                    onChange={(e) => setSettings({...settings, deliveryInsideDhaka: e.target.value})}
                    placeholder="e.g. 60"
                    className="w-full pl-16 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 outline-none transition-all placeholder:text-slate-300" 
                  />
                </div>
              </div>

              {/* Outside Dhaka */}
              <div className="group space-y-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Globe size={14} className="text-orange-500" /> Outside Dhaka
                </label>
                <div className="relative">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-lg text-xs">
                    BDT
                  </div>
                  <input 
                    type="number" 
                    name="deliveryOutsideDhaka" 
                    value={settings.deliveryOutsideDhaka || ""} 
                    onChange={(e) => setSettings({...settings, deliveryOutsideDhaka: e.target.value})}
                    placeholder="e.g. 120"
                    className="w-full pl-16 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all placeholder:text-slate-300" 
                  />
                </div>
              </div>
            </div>

            {/* Quick Note Area */}
            <div className="bg-blue-50/50 rounded-3xl p-6 border border-blue-100/50 flex gap-4">
               <Calculator className="text-blue-500 shrink-0" size={24} />
               <div>
                  <h4 className="text-sm font-bold text-blue-900">Auto-Calculation</h4>
                  <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                    These rates are automatically added to the cart subtotal when a customer selects their shipping address during checkout.
                  </p>
               </div>
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="xl:col-span-4 space-y-6">
            <div className="bg-slate-900 rounded-[2rem] p-8 text-white relative overflow-hidden group">
              <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform">
                <Navigation size={120} />
              </div>
              <h4 className="text-lg font-bold flex items-center gap-2 mb-4">
                <Settings2 size={18} className="text-blue-400" /> System Info
              </h4>
              <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between py-2 border-b border-slate-800">
                  <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Currency</span>
                  <span className="text-xs font-bold">BDT (৳)</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-800">
                  <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Status</span>
                  <span className="text-xs font-bold text-green-400 flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                    Active
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-800">
                  <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Tax Type</span>
                  <span className="text-xs font-bold">Inclusive</span>
                </div>
              </div>
              <p className="mt-6 text-[11px] text-slate-500 leading-relaxed uppercase font-bold tracking-tight">
                Update the rates whenever your courier partner changes their pricing structure.
              </p>
            </div>

            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex gap-3">
              <Info size={20} className="text-slate-400 shrink-0" />
              <p className="text-[11px] font-bold text-slate-500 leading-relaxed uppercase tracking-tight">
                Flat rates maintain pricing transparency. Ensure these align with your average logistics cost.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-8 right-8 z-[100] flex items-center gap-4 px-6 py-4 rounded-2xl shadow-2xl text-white transition-all duration-500 animate-in slide-in-from-right-10 ${toast.type === "success" ? "bg-slate-900" : "bg-red-600"}`}>
          {toast.type === "success" ? (
            <div className="bg-emerald-500 rounded-full p-1"><CheckCircle size={16} /></div>
          ) : (
            <AlertCircle size={20} />
          )}
          <div className="flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50">System Notice</span>
            <span className="text-sm font-bold">{toast.message}</span>
          </div>
          <button onClick={() => setToast(null)} className="ml-4 opacity-50 hover:opacity-100 transition-opacity">
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  );
}