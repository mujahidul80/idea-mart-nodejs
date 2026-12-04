import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ProductClient from "./ProductClient";
import { Metadata } from "next";
import { cache } from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

// OPTIMIZATION: React cache ব্যবহার করা হয়েছে যাতে 
// Metadata এবং Page Component-এ ডাবল ডেটাবেস কল না হয়।
const getProduct = cache(async (slug: string) => {
  return await prisma.product.findUnique({
    where: { slug: slug },
    include: { 
      variants: true,
      category: true // Breadcrumbs এর জন্য ক্যাটেগরি ইনক্লুড করা হলো
    }
  });
});

// 1. DYNAMIC METADATA GENERATOR
export async function generateMetadata({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  // Cleaning the description (removes HTML tags if any)
  const cleanDescription = product.description?.replace(/<[^>]*>?/gm, '').slice(0, 160) || "";
  const ogImage = product.variants?.[0]?.imageUrl || "";

  return {
    title: product.name,
    description: cleanDescription,
    keywords: product.name,
    openGraph: {
      title: product.name,
      description: cleanDescription,
      images: ogImage ? [ogImage] : [], // Social Share-এর জন্য ইমেজ যোগ করা হলো
    }
  };
}

// 2. PAGE COMPONENT
export default async function ProductPage({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) return notFound();

  return (
    // নতুন থিমের ব্যাকগ্রাউন্ড কালার এবং প্যাডিং
    <div className="bg-slate-50 min-h-screen pt-24 pb-16">
      <main className="max-w-[1200px] mx-auto px-4 sm:px-6">
        
        {/* Modern App-like Breadcrumbs */}
        <nav className="flex items-center flex-wrap gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
          <Link href="/" className="hover:text-indigo-600 transition-colors flex items-center gap-1">
            <Home size={12} /> Home
          </Link>
          
          <ChevronRight size={12} className="text-slate-300" />
          
          {product.category && (
            <>
              <Link href={`/search?category=${product.category.slug}`} className="hover:text-indigo-600 transition-colors">
                {product.category.name}
              </Link>
              <ChevronRight size={12} className="text-slate-300" />
            </>
          )}
          
          <span className="text-slate-800 line-clamp-1">{product.name}</span>
        </nav>

        {/* Client Component */}
        <ProductClient product={product} />
        
      </main>
    </div>
  );
}