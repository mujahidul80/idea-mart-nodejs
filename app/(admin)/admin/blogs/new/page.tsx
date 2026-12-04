"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, Save, Info, FolderTree, 
  Image as ImageIcon, Loader2, Globe, Layout,
  CheckCircle, AlertCircle, X, UploadCloud, PenTool
} from "lucide-react";
import Link from "next/link";

export default function AddBlogPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{message: string, type: "success" | "error"} | null>(null);

  // Taxonomy States
  const [categories, setCategories] = useState<any[]>([]);
  const [filteredSubcategories, setFilteredSubcategories] = useState<any[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");

  // Form States
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("PUBLISHED");
  
  // Image State
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    async function fetchTaxonomy() {
      try {
        const res = await fetch("/api/categories");
        const data = await res.json();
        setCategories(data);
      } catch (error) {
        console.error("Failed to load categories");
      }
    }
    fetchTaxonomy();
  }, []);

  const handleCategoryChange = (id: string) => {
    setCategoryId(id);
    const selectedCat = categories.find((c) => c.id === id);
    setFilteredSubcategories(selectedCat?.subcategories || []);
    setSubcategoryId(""); 
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setTitle(value);
    setSlug(value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId) return showToast("Please select a category", "error");
    setIsLoading(true);

    try {
      let finalImageUrl = "";

      if (imageFile) {
        const formData = new FormData();
        formData.append("type", "blog");
        formData.append("file", imageFile);
        formData.append("slug", slug); 
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();
        finalImageUrl = data.url;
      }

      const response = await fetch("/api/blogs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          title, 
          slug, 
          description, 
          status, 
          categoryId,
          subcategoryId: subcategoryId || null,
          imageUrl: finalImageUrl 
        }),
      });

      if (response.ok) {
        showToast("Post published successfully!", "success");
        setTimeout(() => {
            router.push("/admin/blogs");
            router.refresh();
        }, 1000);
      }
    } catch (error) {
      showToast("Error creating blog post", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-24">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 border-b border-slate-100 pb-8">
        <div>
          <Link href="/admin/blogs" className="flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-colors mb-3 text-xs font-bold uppercase tracking-widest">
            <ChevronLeft size={14} /> Back to Journal
          </Link>
          <div className="flex items-center gap-3">
            <div className="bg-slate-900 p-2 rounded-xl">
               <PenTool size={24} className="text-white" />
            </div>
            <h1 className="text-4xl font-black tracking-tighter uppercase italic text-slate-900">Write New Post</h1>
          </div>
        </div>
        
        <button 
          form="blog-form"
          disabled={isLoading}
          className="bg-slate-900 hover:bg-black text-white px-10 py-4 rounded-2xl font-bold text-sm shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />} 
          {isLoading ? "PUBLISHING..." : "PUBLISH POST"}
        </button>
      </div>

      <form id="blog-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Main Content Area */}
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-8">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-50">
              <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
              <h3 className="font-bold text-slate-800">Article Content</h3>
            </div>
            
            <div className="grid grid-cols-1 gap-8">
              {/* Title Input */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Headline</label>
                <input 
                  required 
                  value={title} 
                  onChange={handleTitleChange} 
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-xl font-bold focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 outline-none transition-all placeholder:text-slate-300" 
                  placeholder="Enter a compelling title..." 
                />
              </div>

              {/* Slug Display */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                   <Globe size={14} /> Permalink (Slug)
                </label>
                <input 
                  readOnly 
                  value={slug} 
                  className="w-full px-6 py-4 bg-slate-100 border border-slate-200 rounded-2xl text-slate-500 font-mono text-sm cursor-not-allowed" 
                  placeholder="url-slug-will-appear-here"
                />
              </div>

              {/* Description/Content */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Story Body</label>
                <textarea 
                  required 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  rows={15} 
                  className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-[2rem] text-slate-700 leading-relaxed focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 outline-none transition-all resize-y min-h-[300px]"
                  placeholder="Start writing your masterpiece..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Feature Image Card */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-5 group">
            <h2 className="text-sm font-bold text-slate-700 uppercase tracking-widest flex items-center gap-2">
              <ImageIcon size={18} className="text-purple-500" /> Cover Photo
            </h2>
            
            <div className="relative aspect-video rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center overflow-hidden transition-all group-hover:border-purple-300">
              {imagePreview ? (
                <>
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-white text-black px-4 py-2 rounded-xl text-xs font-bold uppercase">Replace Image</div>
                  </div>
                </>
              ) : (
                <div className="text-center space-y-2">
                  <UploadCloud size={32} className="mx-auto text-slate-300" />
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Upload Banner</p>
                </div>
              )}
              <input 
                type="file" 
                accept="image/*"
                onChange={handleImageChange} 
                className="absolute inset-0 opacity-0 cursor-pointer" 
              />
            </div>
          </div>

          {/* Settings & Categorization */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
            <h2 className="text-sm font-bold text-slate-700 uppercase tracking-widest flex items-center gap-2">
              <Layout size={18} className="text-blue-500" /> Classification
            </h2>
            
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Category</label>
                <select 
                  required
                  value={categoryId}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 outline-none cursor-pointer appearance-none transition-all"
                >
                  <option value="">Choose Category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Subcategory</label>
                <select 
                  value={subcategoryId}
                  onChange={(e) => setSubcategoryId(e.target.value)}
                  disabled={!categoryId}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 outline-none cursor-pointer disabled:opacity-40 appearance-none transition-all"
                >
                  <option value="">No Subcategory</option>
                  {filteredSubcategories.map(sub => (
                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                  ))}
                </select>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-3 block">Post Status</label>
                <select 
                  value={status} 
                  onChange={(e) => setStatus(e.target.value)} 
                  className={`w-full px-5 py-4 border-none rounded-2xl font-black text-xs uppercase tracking-widest outline-none cursor-pointer transition-all ${
                    status === "PUBLISHED" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                  }`}
                >
                  <option value="PUBLISHED">🚀 PUBLISHED</option>
                  <option value="PENDING">⏳ DRAFT</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Toast Feedback */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl text-white transition-all duration-500 animate-in slide-in-from-right-10 ${toast.type === "success" ? "bg-slate-900" : "bg-red-600"}`}>
          {toast.type === "success" ? <div className="bg-green-50 rounded-full p-1"><CheckCircle size={16} /></div> : <AlertCircle size={20} />}
          <span className="font-bold text-sm tracking-tight">{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-4 opacity-50 hover:opacity-100 transition-opacity">
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  );
}