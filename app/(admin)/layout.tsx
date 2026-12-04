"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Settings, ShoppingBag, LayoutDashboard, Users, CreditCard,
  Layers, Sun, Moon, User, Menu, X, Bell, ChevronRight, FileText 
, ChevronDown, Zap
} from "lucide-react";
import { useSession } from "next-auth/react";
import { useSettings } from "@/components/SettingsContext";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>("Settings");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { storeName, logoUrl } = useSettings();
  const { data: session } = useSession();

  // Sidebar Links Configuration (Variable names kept same)
  const navItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { name: "POS", href: "/admin/pos", icon: CreditCard },
    { name: "Banners", href: "/admin/banners", icon: CreditCard },
    { name: "Flash Deals", href: "/admin/flash-deals", icon: Zap },
    { name: "Categories", href: "/admin/categories", icon: Layers },
    { name: "Products", href: "/admin/products", icon: ShoppingBag },
    { name: "Orders", href: "/admin/orders", icon: ShoppingBag },
    { name: "Users", href: "/admin/users", icon: Users },
    { name: "Blogs", href: "/admin/blogs", icon: FileText },
    { 
      name: "Settings", 
      icon: Settings,
      subItems: [
        { name: "General Setting", href: "/admin/settings" },
        { name: "Email templates", href: "/admin/settings/email_config" },
        { name: "Payment Methods", href: "/admin/settings/payment" },
        { name: "Shipping Methods", href: "/admin/settings/shipping" },
        { name: "Social Media Link", href: "/admin/settings/social" },
        { name: "System Update", href: "/admin/settings/update" }
      ]
    },
  ];

  const flatNavItems = navItems.flatMap(item => item.subItems ? item.subItems : [item]);
  
  // Fix: Priority exact match first, then fallback to startsWith to prevent false positives
  const activeItem = flatNavItems.find(item => item.href === pathname) || flatNavItems.find(item => item.href && pathname.startsWith(item.href + '/'));
  const activePageName = activeItem?.name || "Overview";

  useEffect(() => {
    document.title = storeName ? `${activePageName} | ${storeName}` : activePageName;
  }, [activePageName, storeName]);

  // Color Constants based on Theme
  const themeClasses = isDarkMode 
    ? "bg-[#0f172a] text-slate-200 border-slate-800" 
    : "bg-white text-slate-900 border-slate-200";

  return (
    <div className={`h-screen overflow-hidden flex transition-colors duration-500 ${isDarkMode ? "bg-slate-950" : "bg-slate-50/50"} print:block print:h-auto print:overflow-visible print:bg-white`}>
      
      {/* 1. SIDEBAR */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 transform transition-all duration-300 ease-in-out border-r
        ${themeClasses}
        md:relative md:translate-x-0
        ${isSidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"}
        print:hidden
      `}>
        {/* Branding */}
        <div className="h-24 flex flex-col justify-center px-8 border-b border-inherit bg-gradient-to-r from-transparent to-blue-500/5">
          <Link href="/" className="group">
            {logoUrl ? (
              <img src={logoUrl} alt={storeName || "Store Logo"} className="max-h-12 object-contain" />
            ) : (
              <h1 className="font-black text-xl tracking-tighter uppercase italic truncate">
                {storeName}
              </h1>
            )}
            <span className="text-[9px] tracking-[0.5em] font-bold text-blue-500 opacity-80 group-hover:opacity-100 transition-opacity">
              CONTROL PANEL
            </span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="p-5 space-y-1.5 overflow-y-auto max-h-[calc(100vh-180px)]">
          {navItems.map((item) => {
          const hasSubItems = !!item.subItems;
          const isActive = !hasSubItems && item.href && (pathname === item.href || pathname.startsWith(item.href + '/'));
          const isSubMenuOpen = openDropdown === item.name;

            return (
            <div key={item.name} className="flex flex-col">
              {hasSubItems ? (
                <button
                  onClick={() => setOpenDropdown(isSubMenuOpen ? null : item.name)}
                  className={`
                    flex items-center justify-between group px-4 py-3.5 rounded-xl transition-all duration-200
                    ${isDarkMode ? "hover:bg-slate-800/50 text-slate-400 hover:text-slate-100" : "hover:bg-slate-100 text-slate-500 hover:text-slate-900"}
                  `}
                >
                  <div className="flex items-center gap-3.5">
                    <item.icon size={18} strokeWidth={2} className="group-hover:scale-110 transition-transform" />
                    <span className="text-[12px] font-bold uppercase tracking-wider">{item.name}</span>
                  </div>
                  <ChevronDown size={16} className={`transition-transform duration-300 ${isSubMenuOpen ? "rotate-180" : ""}`} />
                </button>
              ) : (
                <Link 
                  href={item.href!}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center justify-between group px-4 py-3.5 rounded-xl transition-all duration-200
                    ${isActive 
                      ? (isDarkMode ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" : "bg-slate-900 text-white shadow-md shadow-slate-300") 
                      : (isDarkMode ? "hover:bg-slate-800/50 text-slate-400 hover:text-slate-100" : "hover:bg-slate-100 text-slate-500 hover:text-slate-900")}
                  `}
                >
                  <div className="flex items-center gap-3.5">
                    <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} className={isActive ? "scale-110" : "group-hover:scale-110 transition-transform"} />
                    <span className="text-[12px] font-bold uppercase tracking-wider">{item.name}</span>
                  </div>
                  {isActive && <div className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />}
                </Link>
              )}

              {/* Sub Items Dropdown */}
              {hasSubItems && isSubMenuOpen && (
                <div className="flex flex-col gap-1 mt-1.5 px-4 pb-2 transition-all duration-300">
                  {item.subItems!.map((sub) => {
                    // Fix: Prevent base settings route from highlighting on other setting pages
                    const isSubActive = pathname === sub.href || (sub.href !== '/admin/settings' && pathname.startsWith(sub.href + '/'));
                    return (
                      <Link
                        key={sub.name}
                        href={sub.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`
                          pl-10 pr-4 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-between
                          ${isSubActive
                            ? (isDarkMode ? "text-blue-400 bg-slate-800/80" : "text-blue-600 bg-blue-50")
                            : (isDarkMode ? "text-slate-500 hover:text-slate-300 hover:bg-slate-800/30" : "text-slate-500 hover:text-slate-700 hover:bg-slate-50")}
                        `}
                      >
                        {sub.name}
                        {isSubActive && <div className="w-1 h-1 rounded-full bg-current" />}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
            );
          })}
        </nav>

        {/* User Card */}
        <div className="absolute bottom-0 w-full p-5">
          <Link href="/admin/profile" onClick={() => setSidebarOpen(false)} className={`block p-4 rounded-2xl flex items-center gap-3 border transition-all ${isDarkMode ? "bg-slate-800/50 border-slate-700 hover:bg-slate-800" : "bg-slate-50 border-slate-100 hover:bg-white hover:shadow-md cursor-pointer"}`}>
             <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-black text-white shadow-inner">
                  {session?.user?.name?.charAt(0) || "A"}
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full"></div>
             </div>
             <div className="min-w-0">
               <p className="text-[11px] font-black uppercase tracking-widest truncate">{session?.user?.name || "Admin User"}</p>
               <p className={`text-[10px] font-medium uppercase opacity-60 ${isDarkMode ? "text-blue-400" : "text-blue-600"}`}>Store Manager</p>
             </div>
          </Link>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto print:block print:overflow-visible">
        
        {/* Header */}
        <header className={`
          h-24 px-8 border-b flex items-center justify-between sticky top-0 z-40 backdrop-blur-xl print:hidden
          ${isDarkMode ? "bg-slate-950/80 border-slate-800" : "bg-white/80 border-slate-200"}
        `}>
          <div className="flex items-center gap-6">
            <button 
              className={`md:hidden p-2.5 rounded-xl border transition-all ${isDarkMode ? "border-slate-800 hover:bg-slate-800" : "border-slate-100 hover:bg-slate-50"}`}
              onClick={() => setSidebarOpen(!isSidebarOpen)}
            >
              {isSidebarOpen ? <X size={22}/> : <Menu size={22}/>}
            </button>
            <div className="hidden sm:block">
              <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-500 mb-0.5">Section</h2>
              <h3 className={`text-sm font-bold uppercase tracking-widest ${isDarkMode ? "text-slate-100" : "text-slate-800"}`}>
                 {activePageName}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`
                p-3 rounded-xl transition-all border flex items-center gap-2
                ${isDarkMode 
                  ? "bg-slate-800 border-slate-700 text-yellow-400 hover:bg-slate-700" 
                  : "bg-slate-50 border-slate-200 text-slate-500 hover:text-black hover:bg-white shadow-sm"}
              `}
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notification */}
            <button className={`p-3 rounded-xl border relative transition-all group ${isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-white shadow-sm"}`}>
              <Bell size={18} className="group-hover:rotate-12 transition-transform" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-inherit"></span>
            </button>
          </div>
        </header>

        {/* Content View */}
        <main className="p-6 md:p-10 lg:p-12 overflow-x-hidden print:p-0 print:overflow-visible">
          <div className="max-w-7xl mx-auto">
             {/* Breadcrumbs (Extra feature) */}
             <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-8 print:hidden">
                <span>Admin</span>
                <ChevronRight size={12} />
                <span className="text-blue-500">{activePageName}</span>
             </div>
             
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                {children}
             </div>
          </div>
        </main>
      </div>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-md z-40 md:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}