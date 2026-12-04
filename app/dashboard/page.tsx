
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import Header from "@/components/storefront/Header";
import Footer from "@/components/storefront/Footer";
import DashboardWishlistStat from "@/components/storefront/DashboardWishlistStat";

import { 
  ShoppingBag, 
  User, 
  Package, 
  CreditCard, 
  Search, 
  ArrowRight,
  Clock,
  Settings,
  Heart,
  ChevronRight
} from "lucide-react";
import LogoutButton from "./LogoutButton";

export default async function UserDashboard() {
  const session = await getServerSession(authOptions);
  
  // ইউজার লগইন করা না থাকলে তাকে লগইন পেজে রিডাইরেক্ট করা হচ্ছে
  if (!session || !session.user) {
    redirect("/login"); // আপনার লগইন রাউট যদি ভিন্ন হয় (যেমন /auth/signin), তবে সেটি এখানে দিন
  }

  let userOrders: any[] = [];

  // 1. Always fetch the user from DB to get the exact ID format (fixes Prisma String/Int mismatch)
  let dbUser = null;
  if (session.user.email) {
    dbUser = await prisma.user.findUnique({ where: { email: session.user.email } });
  }
  
  let userId = dbUser?.id || (session.user as any).id;

  // 2. Fetch Orders if userId is found
  if (userId) {
    userOrders = await prisma.order.findMany({
      where: { userId: userId },
      take: 10,
      orderBy: { createdAt: "desc" }
    });
  }

  const getStatusColor = (status: string) => {
    switch(status.toLowerCase()) {
      case 'pending': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'processing': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'shipped': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      case 'delivered': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <>
      <Header />
      <div className="bg-slate-50 min-h-screen pb-20 pt-32 font-sans">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">My Account</h1>
          <p className="text-slate-500 mt-1">Manage your orders, profile, and preferences.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Sidebar Navigation */}
          <div className="w-full lg:w-1/4 lg:shrink-0 space-y-6">
            {/* User Profile Summary */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-[#003e86] text-white rounded-full flex items-center justify-center text-3xl font-bold mb-4 shadow-md">
                {session?.user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <h3 className="font-bold text-lg text-slate-900">{session?.user?.name}</h3>
              <p className="text-sm text-slate-500 mb-4">{session?.user?.email}</p>
              <div className="w-full flex justify-center gap-2">
                <span className="bg-blue-50 text-[#003e86] px-3 py-1 rounded-full text-xs font-semibold border border-blue-100">
                  {session?.user?.role === 'admin' ? 'Admin User' : 'Customer'}
                </span>
              </div>
            </div>
              
            {/* Navigation Menu */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-100">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Dashboard Menu</h4>
              </div>
              <nav className="flex flex-col py-2">
              <DashboardLink href="/dashboard" icon={<User size={18} />} label="Overview" highlight />
                <DashboardLink href="/orders/track" icon={<Search size={18} />} label="Track Order" />
                <DashboardLink href="/dashboard/profile" icon={<Settings size={18} />} label="Account Settings" />
                <div className="p-2 mt-2 border-t border-slate-100">
                  <LogoutButton />
                </div>
              </nav>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 space-y-8">
            
            {/* Welcome Banner */}
            <div className="bg-[#003e86] rounded-2xl p-8 text-white relative overflow-hidden shadow-md">
              <div className="absolute right-0 top-0 opacity-10 pointer-events-none transform translate-x-1/4 -translate-y-1/4">
                <ShoppingBag size={200} />
              </div>
              <div className="relative z-10">
                <h2 className="text-2xl font-bold mb-2">Welcome back, {session?.user?.name?.split(' ')[0] || 'User'}!</h2>
                <p className="text-blue-100 max-w-lg mb-6">
                  Here's what's happening with your account today. You have {userOrders.length} recent orders.
                </p>
                <Link 
                  href="/products" 
                  className="inline-flex items-center gap-2 bg-white text-[#003e86] px-6 py-3 rounded-xl font-bold text-sm hover:bg-blue-50 transition-colors shadow-sm active:scale-95"
                >
                  <ShoppingBag size={18} /> Continue Shopping
                </Link>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
               <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-[#003e86]">
                    <Package size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">Total Orders</p>
                    <p className="text-2xl font-bold text-slate-900">{userOrders.length}</p>
                  </div>
               </div>
               <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                    <CreditCard size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">Default Payment</p>
                    <p className="text-lg font-bold text-slate-900">COD</p>
                  </div>
               </div>
               <DashboardWishlistStat />
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Clock size={20} className="text-[#003e86]" /> Recent Orders
                </h3>
                <Link href="/dashboard/orders" className="text-sm font-semibold text-[#003e86] hover:underline flex items-center gap-1">
                  View All <ArrowRight size={16} />
                </Link>
              </div>
              
              <div className="p-0">
                {userOrders.length > 0 ? (
                  <div className="divide-y divide-slate-100">
                    {userOrders.map((order) => (
                      <Link 
                        href={`/dashboard/orders/${String(order.id).slice(-8).toUpperCase()}`} 
                        key={order.id} 
                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 hover:bg-slate-50 transition-colors group"
                      >
                        <div className="flex items-start gap-4 mb-4 sm:mb-0">
                          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-[#003e86] group-hover:text-white transition-colors">
                            <ShoppingBag size={20} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 group-hover:text-[#003e86] transition-colors">
                              Order #{order.id.slice(-6).toUpperCase()}
                            </p>
                            <p className="text-sm text-slate-500 mt-1 flex items-center gap-1">
                              {new Date(order.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                           <div className="text-left sm:text-right">
                             <p className="text-sm text-slate-500">Total Amount</p>
                             <p className="font-bold text-slate-900">{order.total.toLocaleString('en-US')} TK</p>
                           </div>
                           <div className={`px-3 py-1.5 rounded-full text-xs font-bold border capitalize ${getStatusColor(order.status)}`}>
                             {order.status}
                           </div>
                           <div className="hidden sm:block text-slate-300 group-hover:text-[#003e86] transition-colors">
                             <ChevronRight size={20} />
                           </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 px-4">
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mx-auto mb-4">
                      <Package size={32} />
                    </div>
                    <h4 className="text-lg font-bold text-slate-900 mb-2">No orders found</h4>
                    <p className="text-slate-500 max-w-sm mx-auto mb-6">You haven't placed any orders yet. Browse our store to find something you love.</p>
                    <Link 
                      href="/products" 
                      className="inline-flex bg-[#003e86] text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-blue-800 transition-colors shadow-sm active:scale-95"
                    >
                      Start Shopping
                    </Link>
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>
      </div>
      </div>
      <Footer />
    </>
  );
}

// Reusable Navigation Link Component
function DashboardLink({ href, icon, label, highlight = false }: { href: string, icon: any, label: string, highlight?: boolean }) {
  return (
    <Link 
      href={href} 
      className={`flex items-center justify-between p-5 rounded-[1.5rem] transition-all font-black text-[10px] uppercase tracking-[0.2em] group border-2 ${
        highlight 
        ? "bg-blue-50/70 text-[#003e86] border-blue-100 shadow-sm" 
        : "hover:bg-slate-50 text-slate-400 hover:text-[#003e86] border-transparent"
      }`}
    >
      <span className="flex items-center gap-4">
        {icon}
        {label}
      </span>
      <ArrowRight size={16} className={`group-hover:translate-x-1 transition-transform ${highlight ? 'text-[#003e86]' : 'text-slate-200 group-hover:text-[#003e86]'}`} />
    </Link>
  );
}