"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Edit, Trash2, Package, Layers, Eye, Download, Search, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

export default function ProductListClient({ initialProducts, categories, symbol }: any) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  
  // Filters States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  
  // Pagination & Selection States
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const itemsPerPage = 10;
  
  // Modal States
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean, type: 'single' | 'bulk', id: string | null }>({ isOpen: false, type: 'single', id: null });
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedStatus]);

  // Clear Filters Action
  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedStatus("All");
  };

  // Dynamic Filter Logic
  const filteredProducts = products.filter((p: any) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.slug.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || p.categoryId === selectedCategory;
    const matchesStatus = selectedStatus === "All" || p.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Pagination Logic
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  // Checkbox Handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(currentProducts.map((p: any) => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Export CSV Action
  const handleExportCSV = () => {
    const headers = ["ID", "Name", "SKU", "Category", "Price", "Total Stock", "Status"];
    const csvRows = filteredProducts.map((p: any) => {
      const stock = p.variants.reduce((acc: number, v: any) => acc + v.stock, 0);
      return [
        p.id,
        `"${p.name.replace(/"/g, '""')}"`,
        p.slug,
        `"${p.category?.name || "Uncategorized"}"`,
        p.basePrice,
        stock,
        p.status
      ].join(",");
    });
    const csvContent = [headers.join(","), ...csvRows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "products_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Action Handlers
  const handleDeleteClick = (id: string) => {
    setDeleteModal({ isOpen: true, type: 'single', id });
  };

  const handleBulkDeleteClick = () => {
    setDeleteModal({ isOpen: true, type: 'bulk', id: null });
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      if (deleteModal.type === 'single' && deleteModal.id) {
        const previous = [...products];
        setProducts(products.filter((p: any) => p.id !== deleteModal.id));
        // Fetch URL ফিক্স করা হয়েছে: /api/products?id=${id}
        const res = await fetch(`/api/products?id=${deleteModal.id}`, { method: "DELETE" });
        if (!res.ok) {
          setProducts(previous);
          throw new Error("Failed to delete product");
        }
      } else if (deleteModal.type === 'bulk') {
        const previous = [...products];
        setProducts(products.filter((p: any) => !selectedIds.includes(p.id)));
        const idsToDelete = [...selectedIds];
        setSelectedIds([]);
        const resArray = await Promise.all(idsToDelete.map(id => fetch(`/api/products?id=${id}`, { method: "DELETE" })));
        if (resArray.some(res => !res.ok)) {
          setProducts(previous);
          throw new Error("Failed to bulk delete");
        }
      }
      router.refresh();
    } catch (err) {
      console.error("Delete failed", err);
      alert("Error: Could not delete product. It might be linked to existing orders. Please run 'npx prisma db push' to sync your schema.");
    } finally {
      setIsDeleting(false);
      setDeleteModal({ isOpen: false, type: 'single', id: null });
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "ACTIVE" ? "PENDING" : "ACTIVE";
    const previousProducts = [...products];

    // Optimistic UI update
    setProducts(products.map((p: any) => p.id === id ? { ...p, status: newStatus } : p));

    try {
      const res = await fetch(`/api/products?id=${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus })
      });
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Server Error (${res.status}): ${errorText}`);
      }
      router.refresh();
    } catch (err: any) {
      console.error("Status update failed", err);
      setProducts(previousProducts); // Revert on failure
      alert(`Error: Could not update product status.\nDetails: ${err.message}`);
    }
  };

  return (
    <div className="p-8 space-y-8 min-h-screen bg-slate-50/30">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800">Product Catalog</h2>
          <p className="text-slate-500 mt-1 font-medium">Manage your boutique inventory and product availability.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleExportCSV} className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition-colors text-sm shadow-sm">
            <Download size={18} /> Export CSV
          </button>
          
          {selectedIds.length > 0 ? (
            <button onClick={handleBulkDeleteClick} className="flex items-center gap-2 px-5 py-2.5 bg-red-50 border border-red-200 text-red-600 font-semibold rounded-lg hover:bg-red-100 transition-colors text-sm shadow-sm">
              <Trash2 size={18} /> Delete ({selectedIds.length})
            </button>
          ) : (
            <button onClick={() => alert("Select products from the table first to perform bulk updates.")} className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition-colors text-sm shadow-sm">
              <Layers size={18} /> Bulk Update
            </button>
          )}

          <Link href="/admin/products/new" className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-br from-black to-slate-800 text-white font-bold rounded-lg shadow-lg hover:shadow-xl active:scale-95 transition-all text-sm">
            <Plus size={18} /> Add New Product
          </Link>
        </div>
      </div>

      {/* Filters Section */}
      <section className="bg-white p-6 rounded-2xl flex flex-wrap gap-4 items-center shadow-sm border border-slate-100">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 px-1">Category</label>
          <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="w-full bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-slate-200 py-2.5 outline-none font-medium cursor-pointer">
            <option value="All">All Categories</option>
            {categories.map((cat: any) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
          </select>
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 px-1">Status</label>
          <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className="w-full bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-slate-200 py-2.5 outline-none font-medium cursor-pointer">
            <option value="All">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PENDING">Pending</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
        <div className="flex-1 min-w-[200px] relative">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 px-1">Search</label>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search products..." className="w-full bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-slate-200 py-2.5 pl-9 outline-none font-medium" />
          </div>
        </div>
        <div className="flex items-end h-full pt-5">
          <button onClick={clearFilters} className="px-6 py-2.5 text-slate-600 font-bold text-sm hover:bg-slate-100 rounded-xl transition-colors">
            Clear Filters
          </button>
        </div>
      </section>

      {/* Product Table */}
      <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="py-5 px-6 w-12"><input type="checkbox" checked={currentProducts.length > 0 && selectedIds.length === currentProducts.length} onChange={handleSelectAll} className="rounded border-slate-300 text-slate-800 cursor-pointer" /></th>
                <th className="py-5 px-4 text-[11px] font-black uppercase tracking-widest text-slate-400">Product</th>
                <th className="py-5 px-4 text-[11px] font-black uppercase tracking-widest text-slate-400">Category</th>
                <th className="py-5 px-4 text-[11px] font-black uppercase tracking-widest text-slate-400">Price</th>
                <th className="py-5 px-4 text-[11px] font-black uppercase tracking-widest text-slate-400">Stock</th>
                <th className="py-5 px-4 text-[11px] font-black uppercase tracking-widest text-slate-400">Status</th>
                <th className="py-5 px-6 text-right text-[11px] font-black uppercase tracking-widest text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {currentProducts.length === 0 ? (
                <tr><td colSpan={7} className="py-20 text-center"><Package size={48} className="mx-auto text-slate-200 mb-4" /><p className="text-sm font-black uppercase text-slate-400">No products found</p></td></tr>
              ) : (
                currentProducts.map((product: any) => {
                  const firstImage = product.variants.find((v: any) => v.imageUrl)?.imageUrl;
                  const totalStock = product.variants.reduce((acc: number, v: any) => acc + v.stock, 0);
                  const initialStock = product.variants.reduce((acc: number, v: any) => acc + (v.initialStock || v.stock || 1), 0);
                  const stockPercent = Math.min(Math.round((totalStock / (initialStock || 1)) * 100), 100);
                  const isLowStock = totalStock > 0 && totalStock < 15;
                  const isOutOfStock = totalStock === 0;
                  const isActive = product.status === "ACTIVE";

                  return (
                    <tr key={product.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="py-4 px-6"><input type="checkbox" checked={selectedIds.includes(product.id)} onChange={() => handleSelectOne(product.id)} className="rounded border-slate-300 text-slate-800 cursor-pointer" /></td>
                      <td className="py-4 px-4"><div className="flex items-center gap-4"><div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200/50 flex-shrink-0">{firstImage ? <img src={firstImage} alt={product.name} className="w-full h-full object-cover" /> : <Package size={20} className="text-slate-300" />}</div><div><p className="font-bold text-slate-800 group-hover:text-blue-600 line-clamp-1">{product.name}</p><p className="text-xs text-slate-400 font-medium uppercase tracking-wider">SKU: {product.slug.substring(0, 8)}</p></div></div></td>
                      <td className="py-4 px-4"><span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-bold uppercase tracking-wider">{product.category?.name || "Uncategorized"}</span></td>
                      <td className="py-4 px-4"><p className="font-bold text-slate-800">{symbol}{(product.basePrice).toLocaleString()}</p></td>
                      <td className="py-4 px-4"><div className="w-32"><div className="flex justify-between items-center mb-1.5"><span className={`text-xs font-bold ${isOutOfStock ? 'text-slate-400' : isLowStock ? 'text-orange-500' : 'text-slate-700'}`}>{totalStock} units</span><span className={`text-[10px] font-bold ${isOutOfStock ? 'text-slate-400' : isLowStock ? 'text-orange-500' : 'text-green-500'}`}>{isOutOfStock ? 'Empty' : isLowStock ? 'Low' : `${stockPercent}%`}</span></div><div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden"><div className={`h-full rounded-full ${isOutOfStock ? 'bg-slate-300' : isLowStock ? 'bg-orange-500' : 'bg-green-500'}`} style={{ width: `${isOutOfStock ? 0 : Math.max(stockPercent, 5)}%` }}></div></div></div></td>
                      <td className="py-4 px-4"><button onClick={() => handleToggleStatus(product.id, product.status)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isActive ? 'bg-slate-800' : 'bg-slate-200'}`}><span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${isActive ? 'translate-x-6' : 'translate-x-1'}`}></span></button></td>
                      <td className="py-4 px-6 text-right"><div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity"><Link href={`/${product.slug}`} target="_blank" className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="View"><Eye size={18} /></Link><Link href={`/admin/products/${product.id}/edit`} className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all" title="Edit"><Edit size={18} /></Link><button onClick={() => handleDeleteClick(product.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Delete"><Trash2 size={18} /></button></div></td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Footer */}
        <div className="bg-slate-50/50 px-8 py-4 flex items-center justify-between border-t border-slate-100">
          <p className="text-xs font-medium text-slate-500">Showing <span className="text-slate-800 font-bold">{filteredProducts.length > 0 ? startIndex + 1 : 0} to {Math.min(startIndex + itemsPerPage, filteredProducts.length)}</span> of {filteredProducts.length} products</p>
          <div className="flex items-center gap-1">
            <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/50 transition-colors disabled:opacity-50"><ChevronLeft size={16} /></button>
            <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-800 text-white font-bold text-xs">{currentPage}</span>
            <button disabled={currentPage >= totalPages} onClick={() => setCurrentPage(p => p + 1)} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/50 transition-colors disabled:opacity-50"><ChevronRight size={16} /></button>
          </div>
        </div>

        {/* Custom Delete Modal */}
        {deleteModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm text-center transform transition-all animate-in fade-in-0 zoom-in-95">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <Trash2 className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Product?</h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure? {deleteModal.type === 'bulk' ? 'The selected products' : 'This product'} will be permanently removed.
              </p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => setDeleteModal({ isOpen: false, type: 'single', id: null })}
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
    </div>
  );
}