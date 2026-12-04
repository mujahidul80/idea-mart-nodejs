"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2, AlertTriangle, X } from "lucide-react";

type Product = {
  id: string;
  name: string;
};

function DeleteConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
  productName,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
  productName?: string;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Premium Backdrop with heavy blur */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity animate-in fade-in duration-300" 
        onClick={onClose} 
      />
      
      {/* Modal Surface */}
      <div className="relative bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-8 w-full max-w-md overflow-hidden transform transition-all animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
        
        {/* Subtle Decorative Background Accent */}
        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-rose-50 rounded-full blur-3xl opacity-60" />

        <div className="relative z-10 text-center">
          {/* Danger Icon with pulsing effect */}
          <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-[2rem] bg-rose-50 border border-rose-100 mb-6">
            <Trash2 className="h-10 w-10 text-rose-600" />
          </div>

          <h3 className="text-2xl font-black text-slate-900 mb-3 uppercase tracking-tighter italic">
            প্রোডাক্ট ডিলিট করবেন?
          </h3>
          
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-6">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">প্রোডাক্টের নাম:</p>
            <p className="text-sm font-black text-slate-700 italic">{productName || "অজানা প্রোডাক্ট"}</p>
          </div>

          <div className="flex items-start gap-3 text-left p-4 bg-rose-50/50 rounded-2xl border border-rose-100 mb-8">
            <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
            <p className="text-xs font-bold text-rose-600 leading-relaxed uppercase tracking-tight">
              সাবধান: এটি একটি স্থায়ী পদক্ষেপ। এই প্রোডাক্টের স্টক এবং ভেরিয়েন্ট ডাটাবেস থেকে চিরতরে মুছে যাবে।
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-slate-200 transition-all active:scale-95 disabled:opacity-50"
            >
              বাতিল করুন
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className="flex-[1.5] px-6 py-4 bg-rose-600 text-white font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-rose-700 transition-all active:scale-95 shadow-xl shadow-rose-200 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                "হ্যাঁ, ডিলিট নিশ্চিত করুন"
              )}
            </button>
          </div>
        </div>

        {/* Close Button shortcut */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 text-slate-300 hover:text-slate-900 transition-colors"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  );
}

export default function ProductList({ products }: { products: Product[] }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/products/${productToDelete.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setProductToDelete(null);
        router.refresh();
      } else {
        alert("ডিলিট করতে সমস্যা হয়েছে।");
      }
    } catch (error) {
      alert("একটি ত্রুটি ঘটেছে।");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      {/* Parent component logic (Table etc) */}
      
      <DeleteConfirmationModal
        isOpen={!!productToDelete}
        productName={productToDelete?.name}
        onClose={() => setProductToDelete(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
      />
    </>
  );
}