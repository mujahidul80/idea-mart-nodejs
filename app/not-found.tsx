import Link from 'next/link';
import { Home, ShoppingBag, AlertTriangle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-xl p-8 text-center border border-slate-100 relative overflow-hidden">
        
        {/* Background decorative blobs */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-pink-50 to-transparent -z-10"></div>
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-pink-100 rounded-full blur-3xl opacity-50 animate-pulse"></div>
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-blue-100 rounded-full blur-3xl opacity-50 animate-pulse delay-700"></div>

        {/* Animated Icon Section */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-pink-200 rounded-full blur-md animate-ping opacity-70"></div>
            <div className="relative bg-white p-5 rounded-full border border-pink-100 shadow-sm animate-bounce">
              <AlertTriangle size={56} className="text-pink-500" />
            </div>
          </div>
        </div>

        {/* Text Content */}
        <h1 className="text-7xl font-black text-slate-900 mb-2 tracking-tight drop-shadow-sm">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-violet-500">
            404
          </span>
        </h1>
        <h2 className="text-2xl font-bold text-slate-800 mb-3">Page Not Found</h2>
        
        <p className="text-slate-500 mb-8 leading-relaxed text-sm">
          Oops! It looks like the page you are looking for doesn't exist, or the payment link might be invalid or expired.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link 
            href="/"
            className="flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-3.5 rounded-2xl font-semibold hover:bg-black transition-all hover:scale-105 active:scale-95 shadow-lg shadow-slate-200"
          >
            <Home size={18} />
            Back to Home
          </Link>
          <Link 
            href="/products"
            className="flex items-center justify-center gap-2 bg-pink-50 text-pink-600 px-6 py-3.5 rounded-2xl font-semibold hover:bg-pink-100 transition-all hover:scale-105 active:scale-95 border border-pink-100"
          >
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}