"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Search, Filter, Download, MoreVertical, 
  Eye, Edit, Trash2, Plus, ChevronLeft, ChevronRight, User, Calendar, Clock
} from "lucide-react";

export default function OrderListClient({ initialOrders }: { initialOrders: any[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Handle Search and Filter
  const filteredOrders = orders.filter((order) => {
    const matchesSearch = 
      order.customer.toLowerCase().includes(searchTerm.toLowerCase()) || 
      order.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || order.status?.trim().toLowerCase() === statusFilter.toLowerCase();
    const matchesPayment = paymentFilter === "All" || order.paymentStatus?.trim().toLowerCase() === paymentFilter.toLowerCase();
    const matchesDate = dateFilter === "" || order.filterDate === dateFilter;
    return matchesSearch && matchesStatus && matchesPayment && matchesDate;
  });

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Handle Export CSV
  const handleExportCSV = () => {
    const headers = ['SL', 'Order ID', 'Order Date', 'Customer Name', 'Mobile', 'Total Amount', 'Payment Status', 'Order Status'];
    const rows = filteredOrders.map((order, index) => [
      index + 1, order.id, `${order.date} ${order.time}`, order.customer, order.mobile, order.total, order.paymentStatus, order.status
    ]);
    const csvContent = [headers.join(','), ...rows.map(row => row.map(v => `"${v}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'orders_export.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Status Badge Component
  const StatusBadge = ({ status }: { status: string }) => {
    const normalizedStatus = status?.toLowerCase() || '';
    let badgeStyle = "bg-gray-100 text-gray-700 border-gray-200";
    
    if (normalizedStatus === 'delivered') badgeStyle = "bg-emerald-100 text-emerald-700 border-emerald-200";
    else if (normalizedStatus === 'pending') badgeStyle = "bg-amber-100 text-amber-700 border-amber-200";
    else if (normalizedStatus === 'processing') badgeStyle = "bg-blue-100 text-blue-700 border-blue-200";
    else if (normalizedStatus === 'shipped' || normalizedStatus === 'out for delivery') badgeStyle = "bg-indigo-100 text-indigo-700 border-indigo-200";
    else if (normalizedStatus === 'cancelled') badgeStyle = "bg-rose-100 text-rose-700 border-rose-200";

    return (
      <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${badgeStyle}`}>
        {status === "SHIPPED" || status === "OUT FOR DELIVERY" ? "OUT FOR DELIVERY" : (status || "Unknown")}
      </span>
    );
  };

  return (
    <div className="p-6 max-w-7xl mx-auto bg-gray-50 min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order Management</h1>
          <p className="text-sm text-gray-500 mt-1">Manage, view, and track your store orders easily.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleExportCSV} className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors shadow-sm font-medium text-sm">
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters & Search Section */}
      <div className="bg-white p-4 rounded-t-xl border-x border-t border-gray-200 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by Order ID or Customer..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            value={searchTerm}
        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          {/* Payment Status Filter */}
          <div className="relative w-full sm:w-40 md:w-48">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <select 
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg appearance-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white text-gray-700"
              value={paymentFilter}
          onChange={(e) => { setPaymentFilter(e.target.value); setCurrentPage(1); }}
            >
              <option value="All">All Payments</option>
              <option value="Paid">Paid</option>
              <option value="Unpaid">Unpaid</option>
            </select>
      </div>
      {/* Date Filter */}
      <div className="relative w-full sm:w-40 md:w-48">
        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input 
          type="date" 
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white text-gray-700"
          value={dateFilter}
          onChange={(e) => { setDateFilter(e.target.value); setCurrentPage(1); }}
        />
          </div>
          <div className="relative w-full sm:w-40 md:w-48">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <select 
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg appearance-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white text-gray-700"
              value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Out for Delivery">Out for Delivery</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-gray-200 rounded-b-xl shadow-sm overflow-hidden border-t-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-600">
                <th className="p-4 font-semibold text-gray-600">SL</th>
                <th className="p-4 font-semibold">Order ID</th>
                <th className="p-4 font-semibold">Order date</th>
                <th className="p-4 font-semibold">Customer info</th>
                <th className="p-4 font-semibold">Total amount</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-center">Action</th>
              </tr>
            </thead>
            <tbody>
          {paginatedOrders.length > 0 ? (
            paginatedOrders.map((order, index) => {
              const isDelivered = order.status?.toLowerCase() === 'delivered';
              return (
                <tr key={order.id} className={`border-b transition-colors group ${isDelivered ? 'bg-emerald-50/40 border-emerald-100 hover:bg-emerald-50/70' : 'bg-white border-gray-100 hover:bg-indigo-50/30'}`}>
                  <td className="p-4 text-sm text-gray-600 font-medium">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                    <td className="p-4 text-sm font-mono text-gray-700">#{order.id.slice(-8).toUpperCase()}</td>
                  <td className="p-4 text-sm text-gray-600">
                    <div className="font-bold text-gray-800">{order.date}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-1"><Clock size={12} /> {order.time}</div>
                  </td>
                    <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 flex-shrink-0 shadow-sm border border-indigo-200">
                      <User size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[14px] font-bold text-gray-800">{order.customer}</span>
                      <span className="text-[12px] text-gray-500 mt-0.5 flex items-center gap-1">{order.mobile}</span>
                    </div>
                      </div>
                    </td>
                    <td className="p-4">
                  <div className="flex flex-col items-start">
                    <span className="text-[14px] font-bold text-gray-800">{order.total}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-bold mt-1 ${order.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{order.paymentStatus}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Link href={`/admin/orders/${order.id.slice(-8).toUpperCase()}`}>
                          <button className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors" title="View Details">
                            <Eye size={18} />
                          </button>
                        </Link>
                      </div>
                    </td>
                  </tr>
              );
            })
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-500">
                    No orders found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="bg-white p-4 border-t border-gray-200 flex items-center justify-between">
          <p className="text-sm text-gray-500">
          Showing <span className="font-medium text-gray-900">{filteredOrders.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-medium text-gray-900">{Math.min(currentPage * itemsPerPage, filteredOrders.length)}</span> of <span className="font-medium text-gray-900">{filteredOrders.length}</span> results
          </p>
          <div className="flex items-center gap-2">
          <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="p-2 border border-gray-300 rounded-lg text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              <ChevronLeft size={16} />
            </button>
          {[...Array(totalPages)].map((_, i) => (
            <button key={i} onClick={() => setCurrentPage(i + 1)} className={`px-3 py-1 border rounded-lg text-sm font-medium transition-colors ${currentPage === i + 1 ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}>
              {i + 1}
            </button>
          ))}
          <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages || totalPages === 0} className="p-2 border border-gray-300 rounded-lg text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}