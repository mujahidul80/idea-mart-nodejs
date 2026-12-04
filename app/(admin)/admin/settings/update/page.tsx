"use client";

import { useState } from "react";
import { UploadCloud, AlertCircle, CheckCircle, Loader2, RefreshCw, Archive } from "lucide-react";

export default function SystemUpdatePage() {
  const [file, setFile] = useState<File | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected && selected.name.endsWith(".zip")) {
      setFile(selected);
      setMessage(null);
    } else {
      setFile(null);
      setMessage({ text: "Please select a valid .zip file", type: "error" });
    }
  };

  const handleUpdate = async () => {
    if (!file) return;
    setIsUpdating(true);
    setMessage(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/admin/update", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setMessage({ text: data.message || "System updated successfully!", type: "success" });
        setFile(null);
      } else {
        setMessage({ text: data.error || "Failed to update system.", type: "error" });
      }
    } catch (error) {
      setMessage({ text: "Something went wrong during the update process.", type: "error" });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto pb-24">
      <header className="mb-10">
        <h1 className="text-4xl font-black tracking-tighter uppercase italic text-slate-900">System Update</h1>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">
          Upload a ZIP file to patch or update your storefront
        </p>
      </header>

      <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-8">
        
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
            <RefreshCw size={24} />
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-widest text-slate-800">Upload Patch File</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase">Only .zip format is supported</p>
          </div>
        </div>

        {/* Upload Box */}
        <label className={`relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-3xl cursor-pointer transition-all duration-300 ${file ? "border-indigo-500 bg-indigo-50/50" : "border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300"}`}>
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            {file ? (
              <Archive className="w-12 h-12 mb-4 text-indigo-500" />
            ) : (
              <UploadCloud className="w-12 h-12 mb-4 text-slate-400" />
            )}
            <p className="mb-2 text-sm font-bold text-slate-700">
              {file ? <span className="text-indigo-600">{file.name}</span> : <span>Click to upload or drag and drop</span>}
            </p>
            <p className="text-xs text-slate-500 font-mono">
              {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "ZIP Archive (MAX. 50MB)"}
            </p>
          </div>
          <input type="file" className="hidden" accept=".zip" onChange={handleFileChange} disabled={isUpdating} />
        </label>

        {/* Message Alert */}
        {message && (
          <div className={`p-4 rounded-2xl flex items-center gap-3 ${message.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-rose-50 text-rose-700 border border-rose-100"}`}>
            {message.type === "success" ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
            <span className="text-xs font-bold uppercase tracking-widest">{message.text}</span>
          </div>
        )}

        {/* Action Button */}
        <div className="pt-4">
          <button 
            onClick={handleUpdate} 
            disabled={!file || isUpdating}
            className="w-full bg-slate-900 hover:bg-black text-white py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {isUpdating ? <Loader2 className="animate-spin" size={18} /> : <UploadCloud size={18} />}
            {isUpdating ? "Extracting & Updating..." : "Install Update"}
          </button>
        </div>
        
      </div>
    </div>
  );
}