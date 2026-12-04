"use client";

import { useState, useEffect } from "react";
import { Save, Loader2, CreditCard, ShieldCheck, CheckCircle, AlertCircle, X, ExternalLink, Lock, Truck } from "lucide-react";

export default function PaymentSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{message: string, type: "success" | "error"} | null>(null);
  const [settings, setSettings] = useState({
    codEnabled: true,
    bkashEnabled: false,
    bkashAppKey: "",
    bkashAppSecret: "",
    bkashUsername: "",
    bkashPassword: "",
    bkashBaseUrl: "https://tokenized.sandbox.bka.sh/v1.2.0-beta",
  });

  useEffect(() => {
    fetch("/api/settings")
      .then(async (res) => {
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) return {};
        return res.json();
      })
      .then((data) => {
        if (data && !data.error) {
          setSettings({
            codEnabled: data.codEnabled ?? true,
            bkashEnabled: data.bkashEnabled || false,
            bkashAppKey: data.bkashAppKey || "",
            bkashAppSecret: data.bkashAppSecret || "",
            bkashUsername: data.bkashUsername || "",
            bkashPassword: data.bkashPassword || "",
            bkashBaseUrl: data.bkashBaseUrl || "https://tokenized.sandbox.bka.sh/v1.2.0-beta",
          });
        }
      })
      .catch((error) => console.error("Failed to load settings:", error))
      .finally(() => setLoading(false));
  }, []);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Default HTML submission বন্ধ করা হয়েছে
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings), // ফিল্ড ফাঁকা থাকলেও এখন পুরো অবজেক্ট পাঠাবে
      });
      
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server communication failed.");
      }

      const data = await res.json();
      if (res.ok) showToast("Settings updated successfully!", "success");
      else showToast(data.error || "Failed to save settings", "error");
    } catch (error: any) {
      showToast("Error saving settings.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="animate-spin text-pink-600" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto pb-12">
      {/* Form tag রাখা হয়েছে কিন্তু ভেতরের input-এ required নেই */}
      <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
        
        <div className="px-6 sm:px-10 py-8 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3">
              <div className="bg-pink-100 p-2 rounded-xl">
                <CreditCard size={24} className="text-pink-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Payment Gateway</h2>
            </div>
            <p className="text-sm text-slate-500 mt-2">Manage credentials. Fields can be left blank if needed.</p>
          </div>
          
          <button 
            type="submit" 
            disabled={saving} 
            className="bg-slate-900 hover:bg-black text-white px-8 py-3.5 rounded-2xl font-bold shadow-lg shadow-slate-200 transition-all flex items-center justify-center gap-2 disabled:opacity-70 active:scale-95"
          >
            {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} 
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>

        <div className="p-6 sm:p-10 grid grid-cols-1 xl:grid-cols-12 gap-10">
          <div className="xl:col-span-8 space-y-8">
            
            {/* Cash on Delivery Toggle */}
            <div className={`p-6 rounded-3xl border-2 transition-all duration-500 ${settings.codEnabled ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-100 bg-slate-50/30 opacity-70'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white transition-colors duration-500 ${settings.codEnabled ? 'bg-emerald-500' : 'bg-slate-400'}`}>
                    <Truck size={24} />
                  </div>
                  <div>
                    <h3 className={`font-bold transition-colors ${settings.codEnabled ? 'text-emerald-700' : 'text-slate-600'}`}>
                      Cash on Delivery (COD)
                    </h3>
                    <p className="text-xs text-slate-500">Gateway Status</p>
                  </div>
                </div>
                
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    name="codEnabled" 
                    checked={settings.codEnabled} 
                    onChange={(e) => setSettings({ ...settings, codEnabled: e.target.checked })} 
                    className="sr-only peer" 
                  />
                  <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
              </div>
            </div>

            <div className={`p-6 rounded-3xl border-2 transition-all duration-500 ${settings.bkashEnabled ? 'border-pink-500 bg-pink-50/30' : 'border-slate-100 bg-slate-50/30 opacity-70'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white transition-colors duration-500 ${settings.bkashEnabled ? 'bg-pink-600' : 'bg-slate-400'}`}>
                    ৳
                  </div>
                  <div>
                    <h3 className={`font-bold transition-colors ${settings.bkashEnabled ? 'text-pink-700' : 'text-slate-600'}`}>
                      bKash Checkout
                    </h3>
                    <p className="text-xs text-slate-500">Gateway Status</p>
                  </div>
                </div>
                
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    name="bkashEnabled" 
                    checked={settings.bkashEnabled} 
                    onChange={(e) => setSettings({ ...settings, bkashEnabled: e.target.checked })} 
                    className="sr-only peer" 
                  />
                  <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-pink-600"></div>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { label: "App Key", name: "bkashAppKey", type: "text", placeholder: "Enter App Key" },
                { label: "App Secret", name: "bkashAppSecret", type: "password", placeholder: "Enter App Secret" },
                { label: "Username", name: "bkashUsername", type: "text", placeholder: "Username" },
                { label: "Password", name: "bkashPassword", type: "password", placeholder: "Password" },
              ].map((field) => (
                <div key={field.name} className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-1.5">
                    {field.label}
                  </label>
                  <input 
                    type={field.type} 
                    name={field.name} 
                    value={settings[field.name as keyof typeof settings] || ""} 
                    onChange={handleChange} 
                    placeholder={field.placeholder}
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-pink-500/10 focus:border-pink-500 outline-none transition-all placeholder:text-slate-300 font-medium"
                    // required সরিয়ে দেওয়া হয়েছে
                  />
                </div>
              ))}
              
              <div className="md:col-span-2 space-y-2 pt-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-1.5">
                  Base URL
                </label>
                <input 
                  type="text" 
                  name="bkashBaseUrl" 
                  value={settings.bkashBaseUrl || ""} 
                  onChange={handleChange} 
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-pink-500/10 focus:border-pink-500 outline-none transition-all font-mono text-sm text-blue-600"
                  placeholder="https://tokenized.pay.bka.sh/v1.2.0-beta"
                />
                <p className="text-[11px] text-slate-400 ml-1">For Live use: <span className="text-pink-600 font-mono">https://tokenized.pay.bka.sh/v1.2.0-beta</span></p>
              </div>
            </div>
          </div>

          <div className="xl:col-span-4 space-y-6">
            <div className="bg-slate-900 rounded-[2rem] p-8 text-white relative overflow-hidden">
              <h4 className="text-lg font-bold flex items-center gap-2 mb-4">
                <ShieldCheck size={18} className="text-green-400" /> Information
              </h4>
              <p className="text-slate-400 text-sm leading-relaxed">
                You can save partial configuration and update the rest later. Empty fields will be saved as null or empty strings.
              </p>
            </div>
          </div>
        </div>
      </form>

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl text-white transition-all duration-500 ${toast.type === "success" ? "bg-slate-900" : "bg-red-600"}`}>
          {toast.type === "success" ? <CheckCircle size={20} className="text-green-400" /> : <AlertCircle size={20} />}
          <span className="font-semibold text-sm">{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-4 opacity-50 hover:opacity-100"><X size={18} /></button>
        </div>
      )}
    </div>
  );
}