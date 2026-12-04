"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateOrderStatus(formData: FormData) {
  const orderId = formData.get("orderId") as string;
  const newStatus = formData.get("status") as string;
  if (!newStatus || !orderId) return;
  
  await prisma.order.update({ where: { id: orderId }, data: { status: newStatus } });
  revalidatePath("/admin/orders", "layout");
}

export async function updateOrderPaymentMethod(formData: FormData) {
  const orderId = formData.get("orderId") as string;
  const newMethod = formData.get("paymentMethod") as string;
  if (!newMethod || !orderId) return;
  
  await prisma.order.update({ where: { id: orderId }, data: { paymentMethod: newMethod } });
  revalidatePath("/admin/orders", "layout");
}

export async function updateFullOrder(orderId: string, payload: any) {
  try {
    await prisma.$transaction(async (tx) => {
      // 1. Get existing items to safely restore previous stock
      const existingOrder = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true }
      });

      if (!existingOrder) throw new Error("Order not found");

      // 2. Restore stock for all old items
      for (const item of existingOrder.items) {
        if (item.variantId) {
          await tx.variant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } }
          });
          const variant = await tx.variant.findUnique({ where: { id: item.variantId } });
          if (variant?.productId) {
            await tx.product.update({
              where: { id: variant.productId },
              data: { stock: { increment: item.quantity } }
            });
          }
        }
      }

      // 3. Delete old items
      await tx.orderItem.deleteMany({ where: { orderId } });

      // 4. Insert new items and deduct stock
      for (const item of payload.items) {
        await tx.orderItem.create({
          data: { orderId, variantId: item.variantId, quantity: item.quantity, price: item.price }
        });
        if (item.variantId) {
          await tx.variant.update({
            where: { id: item.variantId },
            data: { stock: { decrement: item.quantity } }
          });
          const variant = await tx.variant.findUnique({ where: { id: item.variantId } });
          if (variant?.productId) {
            await tx.product.update({
              where: { id: variant.productId },
              data: { stock: { decrement: item.quantity } }
            });
          }
        }
      }

      // 5. Update main order data
      await tx.order.update({
        where: { id: orderId },
        data: { 
          status: payload.status, 
          paymentMethod: payload.paymentMethod, 
          total: payload.total, 
          address: payload.address,
          courierName: payload.courierName,
          trackingLink: payload.trackingLink
        }
      });
    });

    revalidatePath("/admin/orders", "layout");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}