"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, 
  X, 
  Loader2, 
  Edit3, 
  Trash2, 
  ChevronRight, 
  ChevronDown, 
  Image as ImageIcon, 
  MoreVertical,
  Search
} from "lucide-react";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modal State
  const [modalMode, setModalMode] = useState<{ open: boolean, type: 'category' | 'subcategory' }>({ open: false, type: 'category' });
  
  // Form States
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [icon, setIcon] = useState("");
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [selectedParentId, setSelectedParentId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete State
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean, type: 'category' | 'subcategory', id: string | null }>({ isOpen: false, type: 'category', id: null });
  const [isDeleting, setIsDeleting] = useState(false);
  
  const router = useRouter();

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch(`/api/categories?t=${Date.now()}`);
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : []);
      // Expand all by default
      const initialExpanded = (data || []).reduce((acc: any, cat: any) => ({ ...acc, [cat.id]: true }), {});
      setExpandedCats(initialExpanded);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedCats(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const resetForm = () => {
    setEditId(null); setName(""); setSlug(""); setIcon(""); setIconFile(null); setSelectedParentId("");
  };

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      let finalIcon = icon;
      if (iconFile) {
        const fd = new FormData();
        fd.append("file", iconFile);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        finalIcon = data.url;
      }

      const endpoint = modalMode.type === 'category' ? '/api/categories' : '/api/subcategories';
      const body = modalMode.type === 'category' 
        ? { id: editId, name, slug, icon: finalIcon }
        : { id: editId, name, slug, categoryId: selectedParentId };

      const res = await fetch(endpoint, {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error("Save failed");
      
      setModalMode({ ...modalMode, open: false });
      resetForm();
      fetchCategories();
    } catch (err) {
      alert("Error saving data");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredCategories = categories.filter(cat => 
    cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cat.subcategories?.some((s: any) => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-indigo-100">
      {/* Top Navigation Bar */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              Taxonomy Manager
            </h1>
            <p className="text-xs text-slate-500 font-medium">Configure categories and relationships</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={16} />
              <input 
                type="text" 
                placeholder="Search everything..."
                className="pl-10 pr-4 py-2 bg-slate-100 border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 rounded-full text-sm w-full md:w-64 transition-all outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button 
              onClick={() => { resetForm(); setModalMode({ open: true, type: 'category' }); }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 md:px-4 md:py-2 rounded-full md:rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-indigo-200"
            >
              <Plus size={18} />
              <span className="hidden md:inline text-sm font-semibold">New Category</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto py-8 px-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
            </div>
            <p className="text-slate-400 text-sm font-medium animate-pulse">Syncing catalog...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredCategories.map((cat) => (
              <div key={cat.id} className="group bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-indigo-200 transition-all duration-300">
                {/* Category Row */}
                <div className="flex items-center justify-between p-4 cursor-pointer" onClick={() => toggleExpand(cat.id)}>
                  <div className="flex items-center gap-4">
                    <button className="text-slate-400 group-hover:text-indigo-500 transition-colors">
                      {expandedCats[cat.id] ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                    </button>
                    <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-2xl shadow-inner">
                       {(cat.icon?.startsWith('http') || cat.icon?.startsWith('/')) ? <img src={cat.icon} alt={cat.name} className="w-full h-full object-cover rounded-xl" /> : cat.icon || "📁"}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800">{cat.name}</h3>
                      <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full uppercase tracking-tight">/{cat.slug}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => { e.stopPropagation(); resetForm(); setSelectedParentId(cat.id); setModalMode({ open: true, type: 'subcategory' }); }}
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      title="Add Subcategory"
                    >
                      <Plus size={18} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setEditId(cat.id); setName(cat.name); setSlug(cat.slug); setIcon(cat.icon || ""); setModalMode({ open: true, type: 'category' }); }}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit3 size={18} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setDeleteModal({ isOpen: true, type: 'category', id: cat.id }); }}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                {/* Subcategories Area */}
                {expandedCats[cat.id] && (
                  <div className="px-14 pb-4 space-y-2 border-t border-slate-50 pt-4 bg-slate-50/30">
                    {cat.subcategories?.length > 0 ? (
                      cat.subcategories.map((sub: any) => (
                        <div key={sub.id} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl hover:shadow-md hover:shadow-slate-200/50 transition-all">
                          <div className="flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                            <span className="text-sm font-semibold text-slate-700">{sub.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">/{sub.slug}</span>
                          </div>
                          <div className="flex gap-1">
                            <button 
                              onClick={() => { setEditId(sub.id); setName(sub.name); setSlug(sub.slug); setSelectedParentId(sub.categoryId); setModalMode({ open: true, type: 'subcategory' }); }}
                              className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button 
                              onClick={() => setDeleteModal({ isOpen: true, type: 'subcategory', id: sub.id })}
                              className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">No subcategories defined yet.</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* DYNAMIC MODAL (For both Cat & Sub) */}
      {modalMode.open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={() => setModalMode({ ...modalMode, open: false })} />
          <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-slate-50 px-8 py-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">
                {editId ? "Update" : "Create"} {modalMode.type === 'category' ? 'Category' : 'Sub-Category'}
              </h2>
              <p className="text-sm text-slate-500 mt-1">Fill in the details below to save.</p>
            </div>
            
            <form onSubmit={handleSave} className="p-8 space-y-5">
              {modalMode.type === 'subcategory' && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Parent Category</label>
                  <select 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    value={selectedParentId}
                    onChange={(e) => setSelectedParentId(e.target.value)}
                    required
                  >
                    <option value="">Select a parent...</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Name</label>
                <input 
                  autoFocus
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  value={name} 
                  onChange={(e) => handleNameChange(e.target.value)} 
                  placeholder="e.g. Electronics"
                  required 
                />
              </div>

              {modalMode.type === 'category' && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Visual Icon</label>
                  <div className="flex gap-4">
                    <div className="relative flex-1">
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={(e) => setIconFile(e.target.files?.[0] || null)} 
                        className="hidden" 
                        id="icon-upload"
                      />
                      <label 
                        htmlFor="icon-upload" 
                        className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-slate-50 border border-dashed border-slate-300 rounded-xl cursor-pointer hover:bg-slate-100 transition-all text-sm font-medium text-slate-600"
                      >
                        <ImageIcon size={18} /> {iconFile ? "Change File" : "Upload Image"}
                      </label>
                    </div>
                    <div className="w-20">
                      <input 
                        placeholder="Emoji" 
                        className="w-full px-2 py-3 bg-slate-50 border border-slate-200 rounded-xl text-center focus:ring-2 focus:ring-indigo-500 outline-none" 
                        value={icon} 
                        onChange={(e) => setIcon(e.target.value)} 
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setModalMode({ ...modalMode, open: false })}
                  className="flex-1 px-6 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button 
                  disabled={isSubmitting} 
                  className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : "Confirm & Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* Re-use your existing Delete Modal logic but styling it as a rounded-3xl container */}
    </div>
  );
}