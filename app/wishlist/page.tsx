import Header from "@/components/storefront/Header";
import Footer from "@/components/storefront/Footer";
import WishlistClient from "./WishlistClient";

export default async function WishlistPage() {

  return (
    <>
      <Header />
      <div className="bg-slate-50 min-h-screen pb-20 pt-32 font-sans">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">My Wishlist</h1>
            <p className="text-slate-500 mt-1">Manage your saved items.</p>
          </div>
          
          <WishlistClient />

        </div>
      </div>
      <Footer />
    </>
  );
}
