import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import Header from "@/components/storefront/Header";
import Footer from "@/components/storefront/Footer";
import { ArrowLeft, Package, ChevronRight } from "lucide-react";

export default async function UserOrdersPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user) {
    redirect("/login");
  }

  let dbUser = null;
  if (session.user.email) {
    dbUser = await prisma.user.findUnique({ where: { email: session.user.email } });
  }
  
  let userId = dbUser?.id || (session.user as any).id;

  const orders = await prisma.order.findMany({
    where: { userId: userId },
    orderBy: { createdAt: "desc" }
  });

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
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
              <p className="text-sm text-slate-500 mt-1">View and manage your order history.</p>
            </div>
            <Link href="/dashboard" className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors flex items-center gap-1">
              <ArrowLeft size={16} /> Back to Dashboard
            </Link>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            {orders.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <Link 
                    href={`/dashboard/orders/${String(order.id).slice(-8).toUpperCase()}`} 
                    key={order.id} 
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 hover:bg-slate-50 transition-colors group"
                  >
                    <div className="flex items-start gap-4 mb-4 sm:mb-0">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-[#003e86] group-hover:text-white transition-colors">
                        <Package size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 group-hover:text-[#003e86] transition-colors">
                          Order #{order.id.slice(-6).toUpperCase()}
                        </p>
                        <p className="text-sm text-slate-500 mt-1">
                          Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                       <div className="text-left sm:text-right">
                         <p className="text-sm text-slate-500">Total</p>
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
                <Link href="/products" className="inline-flex bg-[#003e86] text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-blue-800 transition-colors shadow-sm active:scale-95">
                  Start Shopping
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}