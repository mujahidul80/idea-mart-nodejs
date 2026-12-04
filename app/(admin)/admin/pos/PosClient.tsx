"use client";

import { useState, useMemo, useEffect } from "react";
import { Search, ShoppingCart, Plus, Minus, CheckCircle, X, Printer, ShoppingBag } from "lucide-react";

export default function PosClient({ products = [] }: { products: any[] }) {
  const [cart, setCart] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orderResult, setOrderResult] = useState<any>(null);
  const [customer, setCustomer] = useState({ name: "", phone: "", location: "" });
  const [paymentMethod, setPaymentMethod] = useState("CASH ON DELIVERY");
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then(res => res.json())
      .then(data => setSettings(data))
      .catch(err => console.error("Failed to load settings:", err));
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => 
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.slug?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, products]);

  const addToCart = (product: any, variant: any) => {
    const cartId = `${product.id}-${variant.id}`;
    const existingItem = cart.find((item) => item.cartId === cartId);
    if (existingItem) {
      setCart(cart.map(item => item.cartId === cartId ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, {
        cartId, id: product.id, variantId: variant.id, name: product.name,
        color: variant.color, size: variant.size, price: variant.price || product.basePrice,
        quantity: 1, image: variant.imageUrl || "/placeholder.jpg"
      }]);
    }
  };

  const updateQuantity = (cartId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.cartId === cartId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const handleConfirmOrder = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/pos/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map(item => ({
            productId: item.id,
            variantId: item.variantId,
            quantity: item.quantity,
            price: item.price
          })),
          name: customer.name,
          phone: customer.phone,
          address: customer.location,
          paymentMethod: paymentMethod,
          total: total,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setOrderResult(data);
      }
    } catch (error) {
      console.error("Order Failed", error);
    } finally {
      setLoading(false);
    }
  };

  const handleNewSale = () => {
    setOrderResult(null);
    setIsModalOpen(false);
    setCart([]);
    setCustomer({ name: "", phone: "", location: "" });
    setPaymentMethod("CASH ON DELIVERY");
    setSearchQuery("");
  };

  return (
    <>
      {/* BULLETPROOF PRINT CSS */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * { visibility: hidden; }
          #pos-invoice-area, #pos-invoice-area * { visibility: visible; }
          #pos-invoice-area { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 100mm; 
            padding: 0;
            margin: 0;
          }
          @page { size: auto; margin: 0mm; }
        }
      `}}></style>

      <div className="flex flex-col lg:flex-row h-[calc(100vh-180px)] gap-6">
        {/* LEFT: Product Selection */}
        <div className="flex-1 flex flex-col min-w-0 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Search Header */}
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <div className="relative max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input 
                type="text" 
                placeholder="Search products by name or SKU..." 
                className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm"
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          
          {/* Product Grid */}
          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map(p => (
                <div key={p.id} className="bg-white border border-slate-100 rounded-2xl hover:shadow-lg hover:border-slate-200 transition-all group flex flex-col overflow-hidden cursor-pointer">
                  <div className="aspect-[4/3] bg-slate-50 relative overflow-hidden">
                     <img 
                       src={p.variants[0]?.imageUrl || "/placeholder.jpg"} 
                       alt={p.name}
                       className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                     />
                     <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-slate-800 shadow-sm">
                       TK {p.basePrice.toLocaleString()}
                     </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="text-sm font-bold text-slate-800 line-clamp-1 mb-3" title={p.name}>{p.name}</h3>
                    <div className="mt-auto flex flex-wrap gap-2">
                      {p.variants.map((v:any) => (
                        <button 
                          key={v.id} 
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(p, v);
                          }} 
                          className="flex-1 min-w-[60px] text-[11px] font-semibold bg-slate-50 border border-slate-200 text-slate-600 px-2 py-1.5 rounded-lg hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-colors text-center"
                        >
                          {v.size} • {v.color}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {filteredProducts.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <Search size={48} className="mb-4 opacity-20" />
                <p className="text-lg font-medium text-slate-500">No products found</p>
                <p className="text-sm">Try adjusting your search query</p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Cart Sidebar */}
        <div className="w-full lg:w-[400px] flex flex-col bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden shrink-0">
          {/* Cart Header */}
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-100 text-blue-600 rounded-xl">
                <ShoppingCart size={20} />
              </div>
              <div>
                <h2 className="font-bold text-lg text-slate-800 leading-none">Current Order</h2>
                <p className="text-xs text-slate-500 mt-1 font-medium">{cart.length} items</p>
              </div>
            </div>
            {cart.length > 0 && (
              <button 
                onClick={() => setCart([])}
                className="text-xs font-semibold text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
              >
                Clear All
              </button>
            )}
          </div>
          
          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-40">
                <ShoppingBag size={64} className="mb-4 text-slate-300" />
                <p className="font-semibold text-slate-500">Your cart is empty</p>
                <p className="text-sm text-slate-400 mt-1">Select products to add them to cart</p>
              </div>
            ) : (
              <div className="space-y-1 p-2">
                {cart.map(item => (
                  <div key={item.cartId} className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-2xl transition-colors group">
                    <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover border border-slate-200" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-slate-800 truncate">{item.name}</p>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">{item.size} • {item.color}</p>
                      <p className="font-bold text-blue-600 text-sm mt-1">TK {item.price.toLocaleString()}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1 shadow-sm">
                        <button onClick={() => updateQuantity(item.cartId, -1)} className="p-1 hover:bg-slate-100 rounded-md text-slate-600 transition-colors">
                          <Minus size={14}/>
                        </button>
                        <span className="font-bold text-sm w-6 text-center text-slate-800">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.cartId, 1)} className="p-1 hover:bg-slate-100 rounded-md text-slate-600 transition-colors">
                          <Plus size={14}/>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Cart Footer */}
          <div className="p-6 bg-slate-50 border-t border-slate-200">
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm font-medium text-slate-500">
                <span>Subtotal</span>
                <span>TK {total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm font-medium text-slate-500">
                <span>Tax (0%)</span>
                <span>TK 0</span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-slate-200">
                <span className="text-base font-bold text-slate-800">Total</span>
                <span className="text-2xl font-black text-slate-900">TK {total.toLocaleString()}</span>
              </div>
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              disabled={cart.length === 0}
              className="w-full py-4 bg-blue-600 text-white font-bold text-lg rounded-2xl hover:bg-blue-700 disabled:bg-slate-300 disabled:text-slate-500 transition-all shadow-lg shadow-blue-600/20 disabled:shadow-none flex items-center justify-center gap-2"
            >
              Checkout <ShoppingCart size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* MODAL OVERLAY */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {!orderResult ? (
              <div className="flex flex-col h-[80vh] max-h-[600px]">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
                  <div>
                    <h3 className="font-bold text-xl text-slate-800">Checkout</h3>
                    <p className="text-xs text-slate-500 mt-1 font-medium">Complete the order details below</p>
                  </div>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                    <X size={20} />
                  </button>
                </div>
                
                <div className="p-6 space-y-5 overflow-y-auto custom-scrollbar flex-1">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Customer Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. John Doe"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-sm text-slate-800" 
                      value={customer.name} 
                      onChange={(e) => setCustomer({...customer, name: e.target.value})} 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Phone Number <span className="text-red-500">*</span></label>
                    <input 
                      type="tel" 
                      placeholder="e.g. +8801..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-sm text-slate-800" 
                      value={customer.phone} 
                      onChange={(e) => setCustomer({...customer, phone: e.target.value})} 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Delivery Address</label>
                    <textarea 
                      placeholder="Enter full address"
                      rows={3}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-sm text-slate-800 resize-none" 
                      value={customer.location} 
              onChange={(e) => setCustomer({...customer, location: e.target.value})}
            ></textarea>
                  </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Payment Method</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-sm text-slate-800" 
                  value={paymentMethod} 
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="CASH ON DELIVERY">Cash on Delivery</option>
                  {settings?.bkashEnabled && (
                    <option value="bKash">bKash</option>
                  )}
                </select>
              </div>
                </div>
                
                <div className="p-6 border-t border-slate-100 bg-white shrink-0">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-slate-500 font-medium">Amount to Pay</span>
                    <span className="text-xl font-bold text-slate-800">TK {total.toLocaleString()}</span>
                  </div>
                  <button 
                    onClick={handleConfirmOrder}
                    disabled={loading || !customer.phone}
                    className="w-full py-3.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 transition-all shadow-md shadow-blue-600/20 disabled:shadow-none flex justify-center items-center gap-2"
                  >
                    {loading ? <span className="animate-pulse">Processing...</span> : "Confirm Payment"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-10 text-center flex flex-col items-center justify-center min-h-[400px]">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle size={40} className="animate-in zoom-in duration-300" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Payment Successful!</h3>
                <p className="text-slate-500 text-sm font-medium mb-8">
                  Order ID: <span className="text-slate-800 font-bold">#{orderResult.id.slice(-8).toUpperCase()}</span>
                </p>
                
                <div className="flex flex-col w-full gap-3">
                  <button 
                    onClick={() => window.print()} 
                    className="w-full flex items-center justify-center gap-2 py-3.5 bg-slate-900 text-white font-semibold text-sm rounded-xl hover:bg-slate-800 transition-all shadow-md"
                  >
                    <Printer size={18}/> Print Receipt
                  </button>
                  <button 
                    onClick={handleNewSale}
                    className="w-full py-3.5 bg-slate-100 text-slate-700 font-semibold text-sm rounded-xl hover:bg-slate-200 transition-colors"
                  >
                    Start New Sale
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. HIDDEN PRINT INVOICE AREA */}
      <InvoiceReceipt order={orderResult} customer={customer} />
    </>
  );
}

// --- Invoice Receipt Component ---
const InvoiceReceipt = ({ order, customer }: { order: any; customer: any }) => {
  if (!order) return null;

  return (
    <div id="pos-invoice-area" className="hidden print:block p-6 text-black bg-white font-sans">
      <div className="text-center border-b-2 border-black pb-4 mb-4">
        <h1 className="text-2xl font-black uppercase tracking-tighter">STORE RECEIPT</h1>
        <p className="text-[10px] uppercase font-bold tracking-widest mt-1">Official Invoice</p>
      </div>

      <div className="text-[11px] mb-6 space-y-1">
        <div className="flex justify-between"><span>ORDER:</span> <span className="font-bold">#{order.id.toUpperCase()}</span></div>
        <div className="flex justify-between"><span>DATE:</span> <span>{new Date().toLocaleString()}</span></div>
        <div className="flex justify-between pt-2 border-t border-dashed mt-2"><span>CUSTOMER:</span> <span className="font-bold">{customer.name || "N/A"}</span></div>
        <div className="flex justify-between"><span>PHONE:</span> <span>{customer.phone}</span></div>
        <div className="flex justify-between"><span>PAYMENT:</span> <span className="font-bold">{order.paymentMethod || "CASH ON DELIVERY"}</span></div>
      </div>

      <table className="w-full text-[11px] mb-6">
        <thead className="border-b-2 border-black">
          <tr className="text-left font-black uppercase italic">
            <th className="py-2">Item</th>
            <th className="py-2 text-center">Qty</th>
            <th className="py-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-dashed divide-slate-300">
          {order.items?.map((item: any, idx: number) => (
            <tr key={idx}>
              <td className="py-3 pr-2">
                <p className="font-black uppercase leading-none">{item.variant?.product?.name || "Product Item"}</p>
                <p className="text-[9px] text-slate-500 mt-1">{item.variant?.size} / {item.variant?.color}</p>
              </td>
              <td className="py-3 text-center font-bold">x{item.quantity}</td>
              <td className="py-3 text-right font-black">{(item.price * item.quantity).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border-t-2 border-black pt-4">
        <div className="flex justify-between text-lg font-black italic">
          <span>GRAND TOTAL</span>
          <span>TK {order.total.toLocaleString()}</span>
        </div>
      </div>

      <div className="text-center mt-12 border-t border-dashed border-black pt-4">
        <p className="text-[9px] font-black uppercase tracking-widest">Thank you for choosing us</p>
        <p className="text-[10px] font-black uppercase mt-2 italic">*** VISIT AGAIN ***</p>
      </div>
    </div>
  );
};