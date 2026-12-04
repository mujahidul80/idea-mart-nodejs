import { prisma } from "@/lib/prisma";
import { 
  Package, ShoppingCart, Users, Banknote, 
  Truck, TrendingUp, AlertTriangle, PackageX, ArrowRight 
} from "lucide-react";
import RevenueChart from "@/components/admin/RevenueChart";
import Link from "next/link";

export default async function AdminDashboard() {
  // 1. BASIC STATS
  const totalProducts = await prisma.product.count();
  const totalOrders = await prisma.order.count();
  const totalUsers = await prisma.user.count();

  // 2. REVENUE LOGIC (Delivered Only)
  const deliveredOrders = await prisma.order.findMany({
    where: { status: "DELIVERED" }
  });

  // Net Revenue = Total - Shipping Charge
  const totalNetRevenue = deliveredOrders.reduce((sum, o) => sum + (o.total - o.shippingCharge), 0);
  const totalShippingCollected = deliveredOrders.reduce((sum, o) => sum + o.shippingCharge, 0);

  // 3. INVENTORY ALERTS (Stock Out)
  const outOfStockItems = await prisma.variant.findMany({
    where: { stock: { lte: 0 } },
    include: { product: true },
    take: 6 // Show top 6 critical items
  });
  const outOfStockCount = await prisma.variant.count({ where: { stock: { lte: 0 } } });

  // 4. CHART DATA (Last 7 Days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const dailyData = await Promise.all(last7Days.map(async (date) => {
    const dayOrders = await prisma.order.findMany({
      where: {
        status: "DELIVERED",
        createdAt: {
          gte: new Date(date),
          lt: new Date(new Date(date).getTime() + 24 * 60 * 60 * 1000)
        }
      }
    });
    const rev = dayOrders.reduce((sum, o) => sum + (o.total - o.shippingCharge), 0);
    return { 
      date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }), 
      revenue: rev 
    };
  }));

  const stats = [
    { title: "Net Revenue", value: `৳${totalNetRevenue.toLocaleString()}`, icon: Banknote, color: "text-emerald-600 bg-emerald-50" },
    { title: "Shipping Fee", value: `৳${totalShippingCollected.toLocaleString()}`, icon: Truck, color: "text-blue-600 bg-blue-50" },
    { title: "Total Orders", value: totalOrders.toLocaleString(), icon: ShoppingCart, color: "text-indigo-600 bg-indigo-50" },
    { title: "Stock Alerts", value: outOfStockCount, icon: AlertTriangle, color: outOfStockCount > 0 ? "text-rose-600 bg-rose-50" : "text-slate-500 bg-slate-100" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard Overview</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Business Intelligence & Store Performance
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4 hover:shadow-md hover:border-slate-300 transition-all">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-600">{stat.title}</p>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
                <stat.icon size={20} />
              </div>
            </div>
            <div className="mt-2">
              <h3 className="text-3xl font-bold text-slate-900">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* CRITICAL STOCK NOTIFICATION (Only shows if stock is empty) */}
      {outOfStockCount > 0 && (
        <div className="bg-white rounded-2xl border border-rose-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-rose-100 bg-rose-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-100 text-rose-600 rounded-xl">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-rose-900">Critical Inventory Alerts</h2>
                <p className="text-xs font-medium text-rose-600 mt-0.5">{outOfStockCount} items currently out of stock</p>
              </div>
            </div>
            <Link href="/admin/products" className="text-sm font-semibold text-rose-700 hover:text-rose-800 bg-rose-100 hover:bg-rose-200 px-4 py-2.5 rounded-xl transition-colors text-center shrink-0">
              Manage Inventory
            </Link>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {outOfStockItems.map((variant: any) => (
                <div key={variant.id} className="border border-slate-200 bg-slate-50/50 p-4 rounded-xl flex items-center justify-between group">
                  <div className="min-w-0 pr-4">
                    <h4 className="font-bold text-sm text-slate-800 truncate mb-1" title={variant.product.name}>{variant.product.name}</h4>
                    <p className="text-xs font-medium text-slate-500">{variant.color} • {variant.size}</p>
                  </div>
                  <Link 
                    href={`/admin/products/${variant.productId}/edit`}
                    className="p-2 bg-white border border-slate-200 text-slate-400 rounded-lg hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-all shrink-0 shadow-sm"
                  >
                    <ArrowRight size={16} />
                  </Link>
                </div>
              ))}
            </div>
            
            {outOfStockCount > outOfStockItems.length && (
              <p className="text-xs font-semibold text-slate-500 mt-6 text-center">
                Showing {outOfStockItems.length} of {outOfStockCount} missing items
              </p>
            )}
          </div>
        </div>
      )}

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Daily Sales Chart */}
        <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Revenue Flow</h2>
              <p className="text-sm font-medium text-slate-500 mt-0.5">Net Sales (excluding shipping)</p>
            </div>
            <div className="bg-emerald-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-emerald-600 font-semibold text-xs border border-emerald-100/50">
              <TrendingUp size={14}/> Live Sync
            </div>
          </div>
          <div className="flex-1 min-h-[300px]">
            <RevenueChart data={dailyData} type="daily" />
          </div>
        </div>

        {/* Info Column */}
        <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-8 -top-8 text-white/5">
            <TrendingUp size={160} className="rotate-12" />
          </div>

          <div className="relative z-10">
            <h2 className="text-xl font-bold text-white mb-1">Global Metrics</h2>
            <p className="text-sm font-medium text-slate-400 mb-8">Store health overview</p>
            
            <div className="space-y-6">
              <div className="border-b border-white/10 pb-6 flex justify-between items-center">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Total Users</p>
                  <p className="text-sm font-medium text-slate-300">Active Accounts</p>
                </div>
                <span className="text-3xl font-bold text-white">{totalUsers.toLocaleString()}</span>
              </div>

              <div className="border-b border-white/10 pb-6 flex justify-between items-center">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Total Products</p>
                  <p className="text-sm font-medium text-slate-300">Live in Catalog</p>
                </div>
                <span className="text-3xl font-bold text-white">{totalProducts.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <Link href="/admin/products" className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold text-sm hover:bg-blue-500 transition-colors shadow-lg shadow-blue-500/20 text-center mt-8 relative z-10 flex items-center justify-center gap-2">
            Manage Catalog <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}