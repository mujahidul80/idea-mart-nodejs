"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  Plus, Trash2, ChevronLeft, Save, Info, 
  Layers, FolderTree, Tag, Loader2, Eye, 
  Image as ImageIcon, CheckCircle2, Globe, AlertCircle
} from "lucide-react";
import Link from "next/link";
import { useSettings } from "@/components/SettingsContext";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;
  const { currencySymbol } = useSettings();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Taxonomy States
  const [categories, setCategories] = useState<any[]>([]);
  const [filteredSubcategories, setFilteredSubcategories] = useState<any[]>([]);

  // Form States
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [status, setStatus] = useState("ACTIVE");
  const [categoryId, setCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");
  const [variants, setVariants] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const catRes = await fetch("/api/categories");
        const catData = await catRes.json();
        setCategories(catData);

        const prodRes = await fetch(`/api/products/${productId}`);
        if (!prodRes.ok) throw new Error("Failed to fetch product");
        const product = await prodRes.json();

        setName(product.name);
        setSlug(product.slug);
        setDescription(product.description);
        setBasePrice(product.basePrice.toString());
        setStatus(product.status);
        setCategoryId(product.categoryId);
        setSubcategoryId(product.subcategoryId || "");
        
        const selectedCat = catData.find((c: any) => c.id === product.categoryId);
        setFilteredSubcategories(selectedCat?.subcategories || []);

        setVariants(product.variants.map((v: any) => ({
          ...v,
          stock: v.stock.toString(),
          imageFile: null,
          previewUrl: v.imageUrl || ""
        })));

      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [productId]);

  const handleCategoryChange = (id: string) => {
    setCategoryId(id);
    const selectedCat = categories.find((c) => c.id === id);
    setFilteredSubcategories(selectedCat?.subcategories || []);
    setSubcategoryId(""); 
  };

  const updateVariant = (index: number, field: string, value: any) => {
    const newVariants = [...variants];
    if (field === "imageFile" && value) {
      newVariants[index] = { 
        ...newVariants[index], 
        [field]: value, 
        previewUrl: URL.createObjectURL(value) 
      };
    } else {
      newVariants[index] = { ...newVariants[index], [field]: value };
    }
    setVariants(newVariants);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const updatedVariants = await Promise.all(
        variants.map(async (v) => {
          if (v.imageFile) {
            const formData = new FormData();
            formData.append("file", v.imageFile);
            formData.append("slug", slug);
            const res = await fetch("/api/upload", { method: "POST", body: formData });
            const data = await res.json();
            return { color: v.color, size: v.size, stock: v.stock, imageUrl: data.url };
          }
          return { color: v.color, size: v.size, stock: v.stock, imageUrl: v.imageUrl };
        })
      );

      const response = await fetch(`/api/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          name, slug, description, 
          basePrice: parseFloat(basePrice), 
          status, categoryId, 
          subcategoryId: subcategoryId || null,
          variants: updatedVariants 
        }),
      });

      if (response.ok) {
        router.push("/admin/products");
        router.refresh();
      }
    } catch (error) {
      alert("Update failed");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
        <p className="font-black uppercase tracking-widest text-slate-400 text-sm">Syncing Product Data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFD] pb-24">
      {/* Sticky Top Bar */}
      <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin/products" className="p-2.5 hover:bg-slate-100 rounded-2xl transition-colors">
              <ChevronLeft size={20} className="text-slate-600" />
            </Link>
            <div className="hidden sm:block">
              <h1 className="text-sm font-black uppercase tracking-tighter text-slate-400">Editing Product</h1>
              <p className="text-lg font-bold text-slate-900 truncate max-w-[200px]">{name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href={`/product/${slug}`} target="_blank" className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-100 text-slate-600 font-bold text-sm hover:bg-slate-200 transition-all">
              <Eye size={18} /> <span className="hidden md:inline">Preview</span>
            </Link>
            <button 
              form="edit-form"
              disabled={isSaving}
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="animate-spin" size={18} /> : <><Save size={18} /> SAVE CHANGES</>}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-10">
        <form id="edit-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Main Form Body */}
          <div className="lg:col-span-8 space-y-10">
            
            {/* Core Details */}
            <section className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-8">
              <div className="flex items-center gap-3 border-b border-slate-50 pb-6">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                  <Globe size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-black uppercase tracking-tight text-slate-800">Core Identity</h2>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Public facing product data</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="group space-y-2">
                  <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Display Title</label>
                  <input 
                    required 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-lg font-bold outline-none focus:bg-white focus:border-indigo-600 transition-all" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                    Slug <CheckCircle2 size={12} className="text-emerald-500" />
                  </label>
                  <input 
                    value={slug} 
                    onChange={(e) => setSlug(e.target.value)} 
                    className="w-full px-6 py-4 bg-slate-100 border-none rounded-2xl text-slate-500 font-mono text-sm outline-none" 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Product Narrative</label>
                <textarea 
                  required 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  rows={6} 
                  className="w-full px-6 py-5 bg-slate-50 border-2 border-transparent rounded-3xl text-slate-700 leading-relaxed outline-none focus:bg-white focus:border-indigo-600 transition-all resize-none" 
                />
              </div>
            </section>

            {/* Variants */}
            <section className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-8">
              <div className="flex justify-between items-end">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl">
                    <Layers size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black uppercase tracking-tight text-slate-800">SKU Management</h2>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Inventory & Variant control</p>
                  </div>
                </div>
                <button 
                  type="button" 
                  onClick={() => setVariants([...variants, { color: "", size: "", stock: "0", price: "", imageFile: null, previewUrl: "" }])}
                  className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-600 transition-colors"
                >
                  + Add Variant
                </button>
              </div>
              
              <div className="grid gap-4">
                {variants.map((v, i) => (
                  <div key={i} className="group relative grid grid-cols-1 md:grid-cols-12 gap-6 p-6 border-2 border-slate-100 rounded-3xl bg-slate-50/30 hover:bg-white hover:border-indigo-600 transition-all duration-300">
                    
                    {/* Variant Image Preview */}
                    <div className="md:col-span-2 flex flex-col items-center justify-center border-r border-slate-100 pr-4">
                      <label className="relative w-20 h-20 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center cursor-pointer hover:border-indigo-400 transition-all overflow-hidden bg-white">
                        {v.previewUrl ? (
                          <img src={v.previewUrl} className="w-full h-full object-cover" alt="Variant" />
                        ) : (
                          <ImageIcon size={24} className="text-slate-300" />
                        )}
                        <input type="file" onChange={(e) => updateVariant(i, "imageFile", e.target.files?.[0])} className="hidden" />
                      </label>
                      <span className="text-[9px] font-black uppercase text-slate-400 mt-2">Update Photo</span>
                    </div>

                    <div className="md:col-span-3">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-tighter mb-1 block">Colorway</label>
                      <input type="text" value={v.color || ""} onChange={(e) => updateVariant(i, "color", e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold outline-none focus:border-indigo-600" placeholder="e.g. Onyx" />
                    </div>
                    
                    <div className="md:col-span-3">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-tighter mb-1 block">Size</label>
                      <input type="text" value={v.size || ""} onChange={(e) => updateVariant(i, "size", e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold outline-none focus:border-indigo-600" placeholder="e.g. L" />
                    </div>

                    <div className="md:col-span-3">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-tighter mb-1 block">Units in Stock</label>
                      <input type="number" value={v.stock} onChange={(e) => updateVariant(i, "stock", e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold outline-none focus:border-indigo-600" />
                    </div>
                    
                    {variants.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => setVariants(variants.filter((_, idx) => idx !== i))}
                        className="absolute -top-3 -right-3 bg-white text-rose-500 border-2 border-rose-50 p-2 rounded-full shadow-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-4 space-y-10">
            
            {/* Status & Pricing */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-10">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-emerald-600">
                  <Tag size={18} /> <span className="text-[11px] font-black uppercase tracking-widest">Pricing</span>
                </div>
                <div className="relative">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-2xl italic text-slate-300">{currencySymbol}</span>
                  <input 
                    required 
                    type="number" 
                    value={basePrice} 
                    onChange={(e) => setBasePrice(e.target.value)} 
                    className="w-full pl-14 pr-6 py-6 bg-slate-50 border-2 border-transparent rounded-[2rem] text-3xl font-black outline-none focus:bg-white focus:border-emerald-500 transition-all" 
                  />
                </div>
              </div>

              <div className="pt-8 border-t border-slate-100 space-y-4">
                <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Availability Status</label>
                <select 
                  value={status} 
                  onChange={(e) => setStatus(e.target.value)} 
                  className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-black text-sm outline-none cursor-pointer hover:bg-slate-100 transition-colors appearance-none"
                >
                  <option value="ACTIVE">🚀 LIVE ON STORE</option>
                  <option value="PENDING">⏳ SAVED AS DRAFT</option>
                  <option value="ARCHIVED">📦 MOVE TO ARCHIVE</option>
                </select>
              </div>
            </div>

            {/* Taxonomy */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-8">
              <div className="flex items-center gap-2 text-blue-600">
                <FolderTree size={18} /> <span className="text-[11px] font-black uppercase tracking-widest">Placement</span>
              </div>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Main Category</label>
                  <select 
                    required 
                    value={categoryId} 
                    onChange={(e) => handleCategoryChange(e.target.value)} 
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-sm outline-none focus:border-blue-500 transition-all appearance-none cursor-pointer"
                  >
                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Sub-Category</label>
                  <select 
                    value={subcategoryId} 
                    onChange={(e) => setSubcategoryId(e.target.value)} 
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-sm outline-none focus:border-blue-500 transition-all appearance-none cursor-pointer"
                  >
                    <option value="">No Sub-category</option>
                    {filteredSubcategories.map(sub => <option key={sub.id} value={sub.id}>{sub.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 flex gap-3">
                <AlertCircle size={16} className="text-blue-500 shrink-0 mt-0.5" />
                <p className="text-[10px] font-bold text-blue-600 leading-normal uppercase">Changing categories affects how products appear in store filters and search navigation.</p>
              </div>
            </div>

          </div>
        </form>
      </div>
    </div>
  );
}