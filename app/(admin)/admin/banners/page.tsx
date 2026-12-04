"use client";

import React, { useState, useEffect } from 'react';
import { 
  Plus, Trash2, Edit, LayoutTemplate, UploadCloud, 
  Loader2, Image as ImageIcon, MousePointerClick, 
  ExternalLink, Activity, X, Search, Filter, ChevronRight
} from "lucide-react";

export default function BannerManagement() {
  const [banners, setBanners] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Form States
  const [title, setTitle] = useState("");
  const [resourceType, setResourceType] = useState("Image Asset");
  const [targetUrl, setTargetUrl] = useState("");
  const [active, setActive] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Delete Modal States
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean, id: string | null }>({ isOpen: false, id: null });
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => { fetchBanners(); }, []);

  const fetchBanners = async () => {
    try {
      const res = await fetch(`/api/banners?t=${Date.now()}`);
      if (res.ok) {
        const data = await res.json();
        setBanners(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error("Failed to load banners", error);
    }
  };

  const handleEdit = (banner: any) => {
    setEditingId(banner.id);
    setTitle(banner.title);
    setResourceType(banner.resourceType);
    setTargetUrl(banner.targetUrl || "");
    setImagePreview(banner.imageUrl);
    setActive(banner.active ?? true);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setTitle("");
    setImageFile(null);
    setImagePreview("");
    setTargetUrl("");
    setResourceType("Image Asset");
    setActive(true);
    setEditingId(null);
    setIsModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile && !imagePreview) return alert("Please select an image asset.");
    setIsLoading(true);

    try {
      let finalImageUrl = imagePreview;
      if (imageFile) {
        const formData = new FormData();
        formData.append("type", "banner"); // Add type to identify the upload purpose
        formData.append("file", imageFile);
        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        if (!uploadRes.ok) {
          const errorText = await uploadRes.text(); // Get raw error message
          throw new Error(`Failed to upload image: ${uploadRes.status} ${uploadRes.statusText} - ${errorText}`);
        }
        const uploadData = await uploadRes.json();
        finalImageUrl = uploadData.url; // Assuming API returns { url: "..." }
      }

      const url = "/api/banners";
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingId, title, resourceType, targetUrl, imageUrl: finalImageUrl, active }),
      });

      if (!response.ok) {
        const errorText = await response.text(); // Get raw error message
        throw new Error(`Failed to save banner data: ${response.status} ${response.statusText} - ${errorText}`);
      } else {
        resetForm();
        fetchBanners();
      }
    } catch (error) {
      alert(`Error saving banner: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteClick = (id: string) => {
    setDeleteModal({ isOpen: true, id });
  };

  const confirmDelete = async () => {
    if (!deleteModal.id) return;
    setIsDeleting(true);

    try {
      // First try the dynamic route /[id] since PUT uses it
      let res = await fetch(`/api/banners/${deleteModal.id}`, { method: "DELETE" });
      
      // If not successful, fallback to query param ?id=
      if (!res.ok) {
        res = await fetch(`/api/banners?id=${deleteModal.id}`, { method: "DELETE" });
      }

      // If STILL not successful, fallback to passing ID in body (just in case)
      if (!res.ok) {
        res = await fetch(`/api/banners`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: deleteModal.id }) });
      }

      if (res.ok) {
        fetchBanners();
      } else {
        const errorMsg = await res.text();
        alert(`Failed to delete banner. Status: ${res.status}. ${errorMsg}`);
      }
    } catch (error) {
      console.error("Error deleting banner:", error);
    } finally {
      setIsDeleting(false);
      setDeleteModal({ isOpen: false, id: null });
    }
  };

  // Quick Toggle for Banner Status
  const toggleBannerStatus = async (banner: any) => {
    try {
      const response = await fetch(`/api/banners`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: banner.id,
          title: banner.title,
          resourceType: banner.resourceType,
          targetUrl: banner.targetUrl,
          imageUrl: banner.imageUrl,
          active: !banner.active,
        }),
      });
      if (response.ok) fetchBanners();
    } catch (error) {
      console.error("Error toggling banner status:", error);
    }
  };

  const filteredBanners = banners.filter(b => b.title.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-12">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-slate-900 p-2 rounded-xl shadow-sm">
              <LayoutTemplate className="text-white" size={20} />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900">Campaigns</span>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-slate-900 hover:bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all shadow-sm hover:shadow-md hover:shadow-blue-500/20"
          >
            <span>New Banner</span>
            <Plus size={18} />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics & Filters */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Active Banners</h1>
            <p className="text-slate-500 text-sm font-medium">You have <span className="text-slate-900 font-bold">{banners.length}</span> active promotional assets</p>
          </div>
          
          <div className="relative group w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search campaigns..." 
              className="pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none w-full transition-all font-medium placeholder:text-slate-400 shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Content Grid */}
        {filteredBanners.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center bg-white rounded-3xl border border-dashed border-slate-300">
            <div className="bg-slate-50 p-6 rounded-full mb-4">
              <ImageIcon size={48} className="text-slate-300" />
            </div>
            <h3 className="text-lg font-semibold">No banners found</h3>
            <p className="text-slate-500">Try adjusting your search or create a new campaign.</p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBanners.map((banner) => (
            <div key={banner.id} className="group bg-white rounded-3xl border border-slate-200 overflow-hidden hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col">
                {/* Image Preview Area */}
              <div className="aspect-[21/9] relative overflow-hidden bg-slate-100 border-b border-slate-100">
                  <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 backdrop-blur-[2px]">
                  <button onClick={() => handleEdit(banner)} className="p-3 bg-white text-blue-600 hover:bg-blue-50 rounded-full shadow-lg transform scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-300 delay-75">
                    <Edit size={18} />
                  </button>
                  <button onClick={() => handleDeleteClick(banner.id)} className="p-3 bg-red-500 text-white hover:bg-red-600 rounded-full shadow-lg transform scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-300 delay-100">
                    <Trash2 size={18} />
                  </button>
                  </div>
                </div>

                {/* Info Area */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div className="mb-5">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <h3 className="font-bold text-slate-900 text-lg leading-tight line-clamp-2">{banner.title}</h3>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-blue-100">
                        {banner.resourceType || "Asset"}
                      </span>
                      <button 
                        onClick={() => toggleBannerStatus(banner)}
                        title={banner.active ? "Click to deactivate" : "Click to activate"}
                        className={`flex items-center gap-1.5 px-2 py-1 rounded-md border transition-all ${banner.active ? 'bg-green-50 border-green-200 hover:bg-green-100 text-green-700' : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-500'}`}
                      >
                        <div className={`h-2 w-2 rounded-full ${banner.active ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`}></div>
                        <span className="text-[10px] font-bold uppercase tracking-wider">{banner.active ? 'Active' : 'Inactive'}</span>
                      </button>
                    </div>
                  </div>
                  </div>

                <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
                  <div className="flex-1 flex items-center gap-2 text-slate-500">
                    <MousePointerClick size={14} />
                    <span className="text-sm font-semibold text-slate-700">{banner.clicks || 0} <span className="font-normal text-slate-500">Clicks</span></span>
                  </div>
                  <div className="flex-1 flex items-center gap-2 text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg overflow-hidden">
                    <ExternalLink size={14} className="shrink-0" />
                    <span className="text-xs font-medium truncate">{banner.targetUrl || 'Internal Link'}</span>
                  </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-xl font-bold text-slate-800">{editingId ? "Update Campaign" : "New Campaign"}</h2>
              <button onClick={resetForm} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase ml-1">Campaign Title</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 outline-none transition-all placeholder:text-slate-400" placeholder="e.g. Summer Mega Sale 2026" />
          </div>

          <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Target Link (https://)</label>
            <input value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 outline-none transition-all placeholder:text-slate-400" placeholder="https://yourstore.com/promo" />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center ml-1 mb-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Creative Asset</label>
              <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">Recommended: 860 × 400px</span>
                </div>
            <div className="relative border-2 border-dashed border-slate-300 rounded-2xl p-6 flex flex-col items-center justify-center bg-slate-50/50 hover:bg-slate-50 hover:border-slate-500 transition-all cursor-pointer min-h-[180px] group">
                  <input 
                    type="file" accept="image/*" 
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setImageFile(file);
                      if (file) setImagePreview(URL.createObjectURL(file));
                    }} 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="max-h-40 w-full object-contain rounded-xl shadow-sm" />
                  ) : (
                    <>
                  <div className="bg-white p-4 rounded-full shadow-sm mb-3 group-hover:scale-110 group-hover:shadow-md transition-all duration-300 border border-slate-100">
                    <UploadCloud size={24} className="text-slate-700" />
                      </div>
                  <span className="text-sm font-bold text-slate-800 mb-1">Click or drag image to upload</span>
                  <span className="text-xs text-slate-500 font-medium">Supports PNG, JPG, WEBP up to 5MB</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between bg-slate-50 border border-slate-200 p-4 rounded-2xl">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Campaign Status</h4>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">Toggle to show or hide this banner</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setActive(!active)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${active ? 'bg-green-500' : 'bg-slate-300'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${active ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={resetForm} className="flex-1 py-3 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors">
                  Cancel
                </button>
            <button disabled={isLoading} type="submit" className="flex-[2] py-3 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2">
                  {isLoading ? <Loader2 className="animate-spin" size={18} /> : (editingId ? "Save Changes" : "Launch Campaign")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Delete Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm text-center transform transition-all animate-in fade-in-0 zoom-in-95">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <Trash2 className="h-6 w-6 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Campaign?</h3>
            <p className="text-sm text-gray-500 mb-6">
              Are you sure? This action cannot be undone. The banner will be permanently removed.
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setDeleteModal({ isOpen: false, id: null })}
                disabled={isDeleting}
                className="px-5 py-2.5 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition disabled:opacity-50 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="px-5 py-2.5 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition shadow-md shadow-red-500/20 flex items-center gap-2 disabled:opacity-50 text-sm"
              >
                {isDeleting && <Loader2 className="animate-spin" size={16} />}
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}