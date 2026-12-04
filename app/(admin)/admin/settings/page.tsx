"use client";

import { useEffect, useState } from "react";
import { 
  Save, Loader2, Store, Globe, Activity, DollarSign, 
  Image as ImageIcon, Upload, CheckCircle, AlertCircle, 
  X, Search, ShieldCheck, Zap, Phone, ShoppingCart
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function AdminSettings() {
  const [isSaving, setIsSaving] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const router = useRouter();
  const [toast, setToast] = useState<{message: string, type: "success" | "error"} | null>(null);

  const [formData, setFormData] = useState({
    storeName: "",
    logoUrl: "",
    faviconUrl: "",
    googleAnalytics: "",
    metaPixel: "",
    searchConsole: "",
    currency: "USD",
    currencySymbol: "$",
    metaDescription: "",
    metaKeywords: "",
    supportEmail: "",
    supportPhone: "",
    copyrightText: "",
    footerText1: "",
    footerText2: "",
    guestCheckoutEnabled: true,
  });

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data) setFormData((prev) => ({ ...prev, ...data }));
      })
      .catch(() => console.error("Settings load failed"));
  }, []);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    
    try {
      let updatedLogoUrl = formData.logoUrl;
      let updatedFaviconUrl = formData.faviconUrl;

      if (logoFile) {
        const fd = new FormData();
        fd.append("file", logoFile);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        updatedLogoUrl = data.url;
      }

      if (faviconFile) {
        const fd = new FormData();
        fd.append("file", faviconFile);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        updatedFaviconUrl = data.url;
      }

      const finalData = { ...formData, logoUrl: updatedLogoUrl, faviconUrl: updatedFaviconUrl };

      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData),
      });
      
      if (res.ok) {
        setFormData(finalData);
        showToast("Settings updated successfully!", "success");
        router.refresh();
      } else {
        showToast("Server sync failed.", "error");
      }
    } catch (err) {
      showToast("Error saving settings.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const triggerFileInput = (id: string) => {
    document.getElementById(id)?.click();
  };

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Header Section */}
        <div className="px-6 sm:px-10 py-8 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-slate-900 p-3 rounded-2xl text-white">
              <Store size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Global Settings</h2>
              <p className="text-sm text-slate-500 mt-1">Configure your store's branding, SEO, and tracking.</p>
            </div>
          </div>
          
          <button 
            type="button" 
            onClick={() => handleSave()}
            disabled={isSaving}
            className="bg-slate-900 hover:bg-black text-white px-8 py-3.5 rounded-2xl font-bold shadow-lg shadow-slate-200 transition-all flex items-center justify-center gap-2 disabled:opacity-70 active:scale-95"
          >
            {isSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} 
            {isSaving ? "Saving..." : "Save All Changes"}
          </button>
        </div>

        <div className="p-6 sm:p-10 grid grid-cols-1 xl:grid-cols-12 gap-10">
          
          {/* Main Configuration Area */}
          <div className="xl:col-span-8 space-y-10">
            
            {/* Identity Section */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <ShieldCheck size={16} /> Brand Identity
              </h3>
              
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Store Legal Name</label>
                <input 
                  name="storeName" 
                  value={formData.storeName || ""} 
                  onChange={handleChange} 
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-base font-bold text-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all placeholder:text-slate-300" 
                  placeholder="e.g. Sovereign Store" 
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Logo Upload */}
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Primary Logo</label>
                  <div 
                    onClick={() => triggerFileInput('logoInput')}
                    className="border-2 border-dashed border-slate-200 rounded-2xl p-4 flex flex-col items-center justify-center hover:bg-slate-50 hover:border-slate-400 transition-all cursor-pointer relative overflow-hidden h-40 bg-slate-50/50"
                  >
                    {(logoFile || formData.logoUrl) ? (
                      <img src={logoFile ? URL.createObjectURL(logoFile) : formData.logoUrl} alt="Logo" className="max-h-full max-w-full object-contain" />
                    ) : (
                      <div className="text-center">
                        <Upload size={24} className="mx-auto mb-2 text-slate-400" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Upload PNG/SVG</span>
                      </div>
                    )}
                  </div>
                  <input id="logoInput" type="file" accept="image/*" className="hidden" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} />
                </div>

                {/* Favicon Upload */}
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Favicon</label>
                  <div 
                    onClick={() => triggerFileInput('faviconInput')}
                    className="border-2 border-dashed border-slate-200 rounded-2xl p-4 flex flex-col items-center justify-center hover:bg-slate-50 hover:border-slate-400 transition-all cursor-pointer relative overflow-hidden h-40 bg-slate-50/50"
                  >
                    {(faviconFile || formData.faviconUrl) ? (
                      <img src={faviconFile ? URL.createObjectURL(faviconFile) : formData.faviconUrl} alt="Favicon" className="h-16 w-16 object-contain" />
                    ) : (
                      <div className="text-center">
                        <ImageIcon size={24} className="mx-auto mb-2 text-slate-400" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Upload Icon</span>
                      </div>
                    )}
                  </div>
                  <input id="faviconInput" type="file" accept="image/*" className="hidden" onChange={(e) => setFaviconFile(e.target.files?.[0] || null)} />
                </div>
              </div>
            </div>

            {/* SEO Section */}
            <div className="space-y-6 pt-4 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Search size={16} /> SEO & Discoverability
              </h3>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Meta Description</label>
                  <textarea 
                    name="metaDescription" 
                    value={formData.metaDescription || ""} 
                    onChange={handleChange} 
                    rows={4} 
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all resize-none" 
                    placeholder="Briefly describe your store for search engines..." 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Keywords</label>
                  <input 
                    name="metaKeywords" 
                    value={formData.metaKeywords || ""} 
                    onChange={handleChange} 
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all" 
                    placeholder="fashion, minimal, leather bags..." 
                  />
                </div>
              </div>
            </div>

            {/* Footer & Contact Section */}
            <div className="space-y-6 pt-8 border-t border-slate-100 mt-8">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Phone size={16} /> Footer & Contact Info
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Support Email</label>
                  <input 
                    name="supportEmail" 
                    value={formData.supportEmail || ""} 
                    onChange={handleChange} 
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all placeholder:text-slate-300" 
                    placeholder="support@ideamart.com" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Support Phone</label>
                  <input 
                    name="supportPhone" 
                    value={formData.supportPhone || ""} 
                    onChange={handleChange} 
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all placeholder:text-slate-300" 
                    placeholder="+880 1234 567890" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Copyright Text</label>
                  <input 
                    name="copyrightText" 
                    value={formData.copyrightText || ""} 
                    onChange={handleChange} 
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all placeholder:text-slate-300" 
                    placeholder="Idea Mart" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Footer Tagline 1</label>
                  <input 
                    name="footerText1" 
                    value={formData.footerText1 || ""} 
                    onChange={handleChange} 
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all placeholder:text-slate-300" 
                    placeholder="Locally Crafted in Bangladesh." 
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Footer Tagline 2</label>
                  <input 
                    name="footerText2" 
                    value={formData.footerText2 || ""} 
                    onChange={handleChange} 
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all placeholder:text-slate-300" 
                    placeholder="Made with ♥ in Dhaka" 
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Area */}
          <div className="xl:col-span-4 space-y-6">
            
            {/* Currency Card */}
            <div className="bg-slate-900 rounded-[2rem] p-8 text-white">
              <h4 className="text-lg font-bold flex items-center gap-2 mb-6">
                <DollarSign size={18} className="text-amber-400" /> Region & Currency
              </h4>
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Currency Code</label>
                  <input 
                    name="currency" 
                    value={formData.currency || ""} 
                    onChange={handleChange} 
                    className="w-full px-4 py-3 bg-slate-800 border-none rounded-xl text-sm font-bold text-white focus:ring-2 focus:ring-amber-500 outline-none" 
                    placeholder="USD" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Symbol</label>
                  <input 
                    name="currencySymbol" 
                    value={formData.currencySymbol || ""} 
                    onChange={handleChange} 
                    className="w-full px-4 py-3 bg-slate-800 border-none rounded-xl text-sm font-bold text-white focus:ring-2 focus:ring-amber-500 outline-none" 
                    placeholder="$" 
                  />
                </div>
              </div>
            </div>

            {/* Tracking Card */}
            <div className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm">
              <h4 className="text-lg font-bold flex items-center gap-2 mb-6 text-slate-800">
                <Activity size={18} className="text-purple-500" /> Tracking IDs
              </h4>
              <div className="space-y-5">
                {[
                  { label: "Google Analytics", name: "googleAnalytics", icon: <Globe size={12}/> },
                  { label: "Meta Pixel", name: "metaPixel", icon: <Zap size={12}/> },
                ].map((item) => (
                  <div key={item.name} className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                      {item.icon} {item.label}
                    </label>
                    <input 
                      name={item.name} 
                      value={formData[item.name as keyof typeof formData] || ""} 
                      onChange={handleChange} 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-[13px] font-mono text-slate-600 focus:ring-2 focus:ring-purple-500 outline-none" 
                      placeholder="ID-XXXXX" 
                    />
                  </div>
                ))}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Search Console Tag</label>
                  <input 
                    name="searchConsole" 
                    value={formData.searchConsole || ""} 
                    onChange={handleChange} 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-[11px] font-mono text-slate-600 focus:ring-2 focus:ring-purple-500 outline-none" 
                    placeholder='content="xxx"' 
                  />
                </div>
              </div>
            </div>

            {/* Checkout Settings Card */}
            <div className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm mt-6">
              <h4 className="text-lg font-bold flex items-center gap-2 mb-6 text-slate-800">
                <ShoppingCart size={18} className="text-emerald-500" /> Checkout Settings
              </h4>
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h5 className="text-sm font-bold text-slate-800">Guest Checkout</h5>
                    <p className="text-[11px] font-medium text-slate-500 mt-0.5">Allow checkout without login</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={formData.guestCheckoutEnabled !== false} 
                      onChange={(e) => setFormData({...formData, guestCheckoutEnabled: e.target.checked})} 
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-8 right-8 z-[100] flex items-center gap-4 px-6 py-4 rounded-2xl shadow-2xl text-white transition-all duration-500 animate-in slide-in-from-bottom-5 ${toast.type === "success" ? "bg-slate-900" : "bg-red-600"}`}>
          {toast.type === "success" ? (
            <div className="bg-emerald-500 p-1 rounded-full"><CheckCircle size={16} /></div>
          ) : (
            <AlertCircle size={20} />
          )}
          <div className="flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50">Admin Notice</span>
            <span className="text-sm font-bold tracking-tight">{toast.message}</span>
          </div>
          <button onClick={() => setToast(null)} className="ml-4 opacity-50 hover:opacity-100 transition-opacity"><X size={18} /></button>
        </div>
      )}
    </div>
  );
}