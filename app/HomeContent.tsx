import Link from "next/link";
import Header from "@/components/storefront/Header";
import Footer from "@/components/storefront/Footer";
import FlashDealTimer from "@/components/storefront/FlashDealTimer";
import HeroSlider from "@/components/storefront/HeroSlider";
import QuickAddToCartButton from "@/components/storefront/QuickAddToCartButton";
import { 
  Menu, ChevronRight, ArrowRight, ChevronLeft, Eye,
  Truck, ShieldCheck, Headset, LayoutGrid
} from "lucide-react";
import { 
  getCachedSettings, 
  getCachedLatestProducts, 
  getCachedBanners,
  getCachedFlashDealProducts,
  getCachedCategories,
  getCachedTrendingProducts
} from "@/lib/store-data";
import CategorySidebarClient from "./CategorySidebarClient";
import CategoryGridClient from "./CategoryGridClient";
import WishlistButton from "@/components/storefront/WishlistButton";

export default async function HomeContent() {
  // 1. Fetch Store Settings for Currency
  const s = await getCachedSettings();

  // Define the currency symbol with a fallback
  const symbol = s?.currencySymbol || "TK";

  // 2. Fetch all sections in parallel for maximum speed
  let latestProducts: any[] = [];
  let banners: any[] = [];
  let flashDealsProducts: any[] = [];
  let allCategories: any[] = [];
  let trendingProducts: any[] = [];

  try {
    const [latestRes, bannersRes, flashDealsRes, allCatsRes, trendingRes] = await Promise.all([
      getCachedLatestProducts(),
      typeof getCachedBanners === "function" ? getCachedBanners() : Promise.resolve([]),
      getCachedFlashDealProducts(),
      getCachedCategories(),
      getCachedTrendingProducts()
    ]);
    latestProducts = latestRes || [];
    banners = bannersRes || [];
    flashDealsProducts = flashDealsRes || [];
    allCategories = allCatsRes || [];
    trendingProducts = trendingRes || [];
  } catch (error) {
    console.error("Error fetching home page data:", error);
  }

  return (
    <>
      <Header />
      <div className="bg-[#f8f9fa] text-[#191c1d] font-sans min-h-screen pt-24 pb-20">
        
        <main className="max-w-[1200px] mx-auto px-6 py-6 space-y-12">
        {/* Hero Slider Area */}
        <section className="grid grid-cols-12 gap-4">
          <div className="col-span-12 lg:col-span-3 hidden lg:block relative z-20">
            <CategorySidebarClient allCategories={allCategories} />
          </div>
          <div className="col-span-12 lg:col-span-9">
          <div className="rounded-xl overflow-hidden shadow-sm border border-[#c2c6d4] aspect-[16/9] sm:aspect-[21/9] lg:aspect-auto lg:h-[400px]">
              <HeroSlider banners={banners} />
            </div>
          </div>
        </section>

        {/* Flash Deals */}
        {s?.flashDealEndTime && new Date(s.flashDealEndTime).getTime() > new Date().getTime() && (
          <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-6">
              <h3 className="text-2xl font-bold text-[#191c1d]">Flash Deals</h3>
              {/* Dynamic Countdown Timer */}
              <FlashDealTimer endTime={new Date(s.flashDealEndTime).toISOString()} />
            </div>
            <Link href="/flash-deals" className="flex items-center gap-2 bg-white text-slate-800 px-5 py-2.5 rounded-full font-bold text-sm hover:bg-slate-50 transition-all active:scale-95 shadow-sm border border-slate-200 hover:border-slate-300">
              View All Deals <ArrowRight size={16} />
            </Link>
          </div>
          <div className="flex overflow-x-auto gap-4 pb-6 pt-2 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {flashDealsProducts.length > 0 ? flashDealsProducts.map((deal: any) => {
             const img = deal.variants?.[0]?.imageUrl || "https://placehold.co/600x600?text=No+Image";
             const oldPrice = deal.basePrice;
             const newPrice = deal.flashDealPrice || deal.basePrice;
             const discount = oldPrice > newPrice ? Math.round(((oldPrice - newPrice) / oldPrice) * 100) : 0;
             const totalStock = deal.variants?.reduce((acc: number, v: any) => acc + v.stock, 0) || 0;
             const initialStock = deal.variants?.reduce((acc: number, v: any) => acc + (v.initialStock || v.stock || 1), 0) || 1;
             const sold = Math.max(0, initialStock - totalStock);
             const widthPercent = `${Math.min(100, Math.round((sold / initialStock) * 100))}%`;

             return (
              <div key={deal.id} className="w-[160px] sm:w-[200px] lg:w-[220px] shrink-0 snap-start bg-white rounded-2xl p-4 border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col relative">
                <div className="relative rounded-xl overflow-hidden mb-4 aspect-square bg-slate-50">
                  <img alt={deal.name} className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-500" src={img} />
                  
                  <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
                    {discount > 0 && <span className="bg-[#ba1a1a] text-white px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold shadow-sm w-fit">-{discount}%</span>}
                  </div>
                  <div className="absolute top-3 right-3 z-30">
                    <WishlistButton product={deal} />
                  </div>
                  
                  {/* View Overlay - Frosted Glass */}
                  <div className="absolute inset-0 bg-white/30 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center z-20">
                    <Link href={`/${deal.slug}`} className="bg-white text-[#003e86] p-3 rounded-full hover:bg-[#003e86] hover:text-white transition-colors shadow-lg hover:scale-110" title="Quick View">
                      <Eye size={20} />
                    </Link>
                  </div>
                </div>
                <div className="flex flex-col flex-1">
                  <h4 className="text-[14px] sm:text-[15px] font-semibold text-slate-800 line-clamp-2 mb-2 leading-tight group-hover:text-[#003e86] transition-colors">{deal.name}</h4>
                  <div className="mt-auto flex flex-col gap-3">
                    <div className="flex items-end justify-between pt-2 border-t border-slate-50">
                      <div className="flex flex-col">
                        {discount > 0 && <span className="text-slate-400 line-through text-[11px] sm:text-xs font-medium">{symbol}{oldPrice.toLocaleString("en-US")}</span>}
                        <span className="text-[#003e86] text-lg sm:text-xl font-black leading-none">{symbol}{newPrice.toLocaleString("en-US")}</span>
                      </div>
                      <div className="shrink-0 mb-[-4px]">
                        <QuickAddToCartButton product={deal} variant="primary" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] sm:text-xs font-semibold text-slate-500 mb-1.5">
                        <span className="text-[#ba1a1a]">Sold: {sold}</span>
                        <span>Available: {totalStock}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 sm:h-2 overflow-hidden">
                        <div className="bg-gradient-to-r from-[#003e86] to-blue-400 h-1.5 sm:h-2 rounded-full" style={{ width: widthPercent }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
             )
          }) : (
            <div className="col-span-full py-10 text-center text-slate-500 font-medium">No flash deals available right now.</div>
          )}
          </div>
        </section>
        )}

        {/* Categories Circle Grid */}
        <CategoryGridClient allCategories={allCategories} />

        {/* New Arrivals Grid */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-[#191c1d] border-l-4 border-[#003e86] pl-4">New Arrivals</h3>
            <Link href="/products?sort=newest" className="flex items-center gap-2 bg-white text-slate-800 px-5 py-2.5 rounded-full font-bold text-sm hover:bg-slate-50 transition-all active:scale-95 shadow-sm border border-slate-200 hover:border-slate-300">
              View All Products <ArrowRight size={16} />
            </Link>
          </div>
          <div className="flex overflow-x-auto gap-4 pb-6 pt-2 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {latestProducts.slice(0, 10).map((prod: any) => {
              const img = prod.variants?.[0]?.imageUrl || "https://placehold.co/600x600?text=No+Image";
              const price = prod.isFlashDeal && prod.flashDealPrice ? prod.flashDealPrice : prod.basePrice;
              const oldPrice = prod.basePrice;
              const discount = prod.isFlashDeal && oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

              return (
                <div key={prod.id} className="w-[160px] sm:w-[200px] lg:w-[220px] shrink-0 snap-start bg-white rounded-2xl p-4 border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col relative">
                  <div className="relative rounded-xl overflow-hidden mb-4 aspect-square bg-slate-50">
                    <img alt={prod.name} className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-500" src={img} />
                    
                    <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
                      {discount > 0 && <span className="bg-[#ba1a1a] text-white px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold shadow-sm w-fit">-{discount}%</span>}
                    </div>
                    <div className="absolute top-3 right-3 z-30">
                      <WishlistButton product={prod} />
                    </div>
                    
                    {/* View Overlay - Frosted Glass */}
                    <div className="absolute inset-0 bg-white/30 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center z-20">
                      <Link href={`/${prod.slug}`} className="bg-white text-[#003e86] p-3 rounded-full hover:bg-[#003e86] hover:text-white transition-colors shadow-lg hover:scale-110" title="Quick View">
                        <Eye size={20} />
                      </Link>
                    </div>
                  </div>
                  <div className="flex flex-col flex-1">
                    <h4 className="text-[14px] sm:text-[15px] font-semibold text-slate-800 line-clamp-2 mb-2 leading-tight group-hover:text-[#003e86] transition-colors">{prod.name}</h4>
                    <div className="flex items-end justify-between mt-auto pt-3 border-t border-slate-50">
                      <div className="flex flex-col">
                        {discount > 0 && <span className="text-slate-400 line-through text-[11px] sm:text-xs font-medium">{symbol}{oldPrice.toLocaleString("en-US")}</span>}
                        <span className="text-[#003e86] text-lg sm:text-xl font-black leading-none">{symbol}{price.toLocaleString("en-US")}</span>
                      </div>
                      <div className="shrink-0 mb-[-4px]">
                        <QuickAddToCartButton product={prod} variant="primary" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Best Sellers Grid */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-[#191c1d] border-l-4 border-[#003e86] pl-4">Best Seals</h3>
            <Link href="/products" className="flex items-center gap-2 bg-white text-slate-800 px-5 py-2.5 rounded-full font-bold text-sm hover:bg-slate-50 transition-all active:scale-95 shadow-sm border border-slate-200 hover:border-slate-300">
              View All Products <ArrowRight size={16} />
            </Link>
          </div>
          <div className="flex overflow-x-auto gap-4 pb-6 pt-2 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {trendingProducts.slice(0, 10).map((prod: any) => {
              const img = prod.variants?.[0]?.imageUrl || "https://placehold.co/600x600?text=No+Image";
              const price = prod.isFlashDeal && prod.flashDealPrice ? prod.flashDealPrice : prod.basePrice;
              const oldPrice = prod.basePrice;
              const discount = prod.isFlashDeal && oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

              return (
                <div key={prod.id} className="w-[160px] sm:w-[200px] lg:w-[220px] shrink-0 snap-start bg-white rounded-2xl p-4 border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col relative">
                  <div className="relative rounded-xl overflow-hidden mb-4 aspect-square bg-slate-50">
                    <img alt={prod.name} className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-500" src={img} />
                    
                    <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
                      {discount > 0 && <span className="bg-[#ba1a1a] text-white px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold shadow-sm w-fit">-{discount}%</span>}
                    </div>
                    <div className="absolute top-3 right-3 z-30">
                      <WishlistButton product={prod} />
                    </div>
                    
                    {/* View Overlay - Frosted Glass */}
                    <div className="absolute inset-0 bg-white/30 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center z-20">
                      <Link href={`/${prod.slug}`} className="bg-white text-[#003e86] p-3 rounded-full hover:bg-[#003e86] hover:text-white transition-colors shadow-lg hover:scale-110" title="Quick View">
                        <Eye size={20} />
                      </Link>
                    </div>
                  </div>
                  <div className="flex flex-col flex-1">
                    <h4 className="text-[14px] sm:text-[15px] font-semibold text-slate-800 line-clamp-2 mb-2 leading-tight group-hover:text-[#003e86] transition-colors">{prod.name}</h4>
                    <div className="flex items-end justify-between mt-auto pt-3 border-t border-slate-50">
                      <div className="flex flex-col">
                        {discount > 0 && <span className="text-slate-400 line-through text-[11px] sm:text-xs font-medium">{symbol}{oldPrice.toLocaleString("en-US")}</span>}
                        <span className="text-[#003e86] text-lg sm:text-xl font-black leading-none">{symbol}{price.toLocaleString("en-US")}</span>
                      </div>
                      <div className="shrink-0 mb-[-4px]">
                        <QuickAddToCartButton product={prod} variant="primary" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

      </main>
    </div>
      <Footer />
    </>
  );
}