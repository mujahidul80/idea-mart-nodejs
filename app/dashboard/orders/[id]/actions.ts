"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function cancelUserOrder(orderId: string, reason?: string) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return { success: false, error: "Unauthorized access." };
  }

  try {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    
    if (!order) return { success: false, error: "Order not found." };
    if (order.status !== "PENDING") {
      return { success: false, error: "Only pending orders can be cancelled." };
    }

    await prisma.order.update({
      where: { id: orderId },
      data: { 
        status: "CANCELLED",
        cancelReason: reason 
      }
    });

    revalidatePath(`/dashboard/orders/${orderId}`);
    revalidatePath("/dashboard");
    
    return { success: true };
  } catch (error) {
    console.error("Cancel Order Error:", error);
    return { success: false, error: "An error occurred while cancelling the order." };
  }
}
