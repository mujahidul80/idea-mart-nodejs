"use client";

import { useState, useEffect } from "react";
import { 
  Save, Loader2, CheckCircle, 
  AlertCircle, X, Share2, Globe, ArrowUpRight,
  Zap, ExternalLink
} from "lucide-react";

// Custom Social Icons with refined strokes
const Facebook = ({ size = 20 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
);

const Instagram = ({ size = 20 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
);

const Twitter = ({ size = 20 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
);

const Youtube = ({ size = 20 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33 2.78 2.78 0 0 0 1.94 2c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>
);

export default function SocialSettings() {
  const [settings, setSettings] = useState({
    facebookUrl: "",
    instagramUrl: "",
    twitterUrl: "",
    youtubeUrl: "",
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
      .catch(() => console.error("Error loading social settings"))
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
        setToast({ message: "Social ecosystem updated successfully", type: "success" });
        setTimeout(() => setToast(null), 3000);
      } else {
        setToast({ message: "Update failed. Check configuration.", type: "error" });
      }
    } catch (error) {
      setToast({ message: "Network synchronization error.", type: "error" });
    } finally { 
      setIsSaving(false); 
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Syncing Network...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto pb-12 px-4 sm:px-0">
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Modern Header */}
        <div className="px-6 sm:px-10 py-8 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-lg shadow-indigo-200">
              <Share2 size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Social Channels</h2>
              <p className="text-sm text-slate-500 mt-1">Manage your brand's global social presence.</p>
            </div>
          </div>
          
          <button 
            type="button" 
            onClick={() => handleSave()}
            disabled={isSaving}
            className="bg-slate-900 hover:bg-black text-white px-8 py-3.5 rounded-2xl font-bold shadow-lg shadow-slate-200 transition-all flex items-center justify-center gap-2 disabled:opacity-70 active:scale-95"
          >
            {isSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} 
            {isSaving ? "Syncing..." : "Update Links"}
          </button>
        </div>

        <div className="p-6 sm:p-10 grid grid-cols-1 xl:grid-cols-12 gap-10">
          
          {/* Main Social Form */}
          <div className="xl:col-span-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Facebook */}
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <span className="text-blue-600"><Facebook size={16} /></span> Facebook Profile
                </label>
                <div className="relative group">
                  <input 
                    type="url" 
                    value={settings.facebookUrl || ""} 
                    onChange={(e) => setSettings({...settings, facebookUrl: e.target.value})}
                    placeholder="facebook.com/yourbrand"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 outline-none transition-all" 
                  />
                  {settings.facebookUrl && <ExternalLink className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 group-hover:text-blue-600 transition-colors" size={16} />}
                </div>
              </div>

              {/* Instagram */}
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <span className="text-pink-500"><Instagram size={16} /></span> Instagram Account
                </label>
                <div className="relative group">
                  <input 
                    type="url" 
                    value={settings.instagramUrl || ""} 
                    onChange={(e) => setSettings({...settings, instagramUrl: e.target.value})}
                    placeholder="instagram.com/yourbrand"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-4 focus:ring-pink-500/10 focus:border-pink-500 outline-none transition-all" 
                  />
                  {settings.instagramUrl && <ExternalLink className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 group-hover:text-pink-500 transition-colors" size={16} />}
                </div>
              </div>

              {/* Twitter/X */}
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <span className="text-slate-900"><Twitter size={16} /></span> X / Twitter Handle
                </label>
                <div className="relative group">
                  <input 
                    type="url" 
                    value={settings.twitterUrl || ""} 
                    onChange={(e) => setSettings({...settings, twitterUrl: e.target.value})}
                    placeholder="twitter.com/yourbrand"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all" 
                  />
                  {settings.twitterUrl && <ExternalLink className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 group-hover:text-black transition-colors" size={16} />}
                </div>
              </div>

              {/* Youtube */}
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <span className="text-red-600"><Youtube size={16} /></span> YouTube Channel
                </label>
                <div className="relative group">
                  <input 
                    type="url" 
                    value={settings.youtubeUrl || ""} 
                    onChange={(e) => setSettings({...settings, youtubeUrl: e.target.value})}
                    placeholder="youtube.com/c/yourbrand"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-4 focus:ring-red-500/10 focus:border-red-600 outline-none transition-all" 
                  />
                  {settings.youtubeUrl && <ExternalLink className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 group-hover:text-red-600 transition-colors" size={16} />}
                </div>
              </div>
            </div>

            <div className="mt-12 p-8 border-2 border-dashed border-slate-100 rounded-[2rem] bg-slate-50/30 flex flex-col items-center text-center">
               <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                  <Zap size={20} className="text-yellow-500" />
               </div>
               <h4 className="font-bold text-slate-800">Direct Links Enabled</h4>
               <p className="text-xs text-slate-500 max-w-sm mt-2">
                  Changes here will reflect immediately on your store's footer and contact pages. Ensure URLs are absolute (starting with https://).
               </p>
            </div>
          </div>

          {/* Side Insight Card */}
          <div className="xl:col-span-4 space-y-6">
            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-indigo-500/20 transition-all"></div>
              
              <h4 className="text-lg font-bold flex items-center gap-2 mb-6">
                <Globe size={18} className="text-indigo-400" /> Web Presence
              </h4>
              
              <div className="space-y-5">
                {[
                  { label: "Sync Status", value: "Real-time", color: "text-emerald-400" },
                  { label: "Platform Data", value: "Encrypted", color: "text-blue-400" },
                  { label: "Cross-link", value: "Enabled", color: "text-indigo-400" },
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-center border-b border-slate-800 pb-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{item.label}</span>
                    <span className={`text-xs font-bold ${item.color}`}>{item.value}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 bg-slate-800/50 p-4 rounded-2xl flex items-start gap-3">
                 <AlertCircle size={16} className="text-slate-400 mt-0.5" />
                 <p className="text-[10px] text-slate-400 leading-relaxed uppercase font-bold tracking-tight">
                    Blank fields will automatically hide the corresponding icons from the storefront.
                 </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4 group cursor-help">
               <div className="bg-indigo-50 p-3 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-all">
                  <ArrowUpRight size={20} className="text-indigo-600 group-hover:text-white" />
               </div>
               <div>
                  <h5 className="text-sm font-bold text-slate-800 tracking-tight">Social SEO</h5>
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-0.5">Optimization Active</p>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Elegant Toast */}
      {toast && (
        <div className={`fixed bottom-8 right-8 z-[100] flex items-center gap-4 px-6 py-5 rounded-2xl shadow-2xl text-white transition-all duration-500 animate-in slide-in-from-bottom-5 ${toast.type === "success" ? "bg-slate-900" : "bg-red-600"}`}>
          {toast.type === "success" ? (
            <div className="bg-emerald-500 p-1 rounded-full"><CheckCircle size={16} /></div>
          ) : (
            <AlertCircle size={20} />
          )}
          <div className="flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50">Ecosystem Sync</span>
            <span className="text-sm font-bold tracking-tight">{toast.message}</span>
          </div>
          <button onClick={() => setToast(null)} className="ml-4 hover:rotate-90 transition-transform"><X size={18} /></button>
        </div>
      )}
    </div>
  );
}