import { prisma } from "@/lib/prisma";
import OrderListClient from "./OrderListClient";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const ordersFromDb = await prisma.order.findMany({
    include: {
      user: {
        select: {
          name: true,
          phone: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // ডেটাবেস থেকে পাওয়া ডেটাকে UI কম্পোনেন্টের ফরম্যাটে ম্যাপ করা হচ্ছে
  const orders = ordersFromDb.map((order: any) => {
    const d = new Date(order.createdAt);
    return {
      id: order.id,
      customer: order.user?.name ?? order.customerName ?? "Guest",
      mobile: order.user?.phone ?? "N/A",
      date: d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }),
      time: d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      filterDate: d.toLocaleDateString("en-CA"), // Date filter এর জন্য (YYYY-MM-DD)
      total: `TK ${(order.totalAmount || order.total || 0).toLocaleString()}`,
      status: order.status ? order.status.charAt(0).toUpperCase() + order.status.slice(1).toLowerCase() : "Pending",
      paymentStatus: (
        order.status?.toUpperCase() === "DELIVERED" || 
        (order.paymentMethod && !["COD", "CASH ON DELIVERY"].includes(order.paymentMethod.toUpperCase()) && !["PENDING", "CANCELLED", "FAILED"].includes(order.status?.toUpperCase() || "PENDING"))
      ) ? "Paid" : "Unpaid",
    };
  });

  return <OrderListClient initialOrders={orders} />;
}