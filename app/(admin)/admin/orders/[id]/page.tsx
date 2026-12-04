import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import OrderClient from "./OrderClient";

export default async function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // ডাটাবেস থেকে এক্টিভ পেমেন্ট মেথডগুলো আনা হচ্ছে
  const paymentMethods = await prisma.paymentMethod.findMany({
    where: { isActive: true }
  });

  // Settings ফেচ করা হচ্ছে (বিকাশ অন আছে কিনা তা চেক করার জন্য)
  const settings = await prisma.storeSettings.findUnique({
    where: { id: "1" }
  });

  // Database থেকে নির্দিষ্ট Order এর সব তথ্য নিয়ে আসা হচ্ছে
  const order = await prisma.order.findFirst({
    where: { 
      id: { endsWith: id.toLowerCase() } 
    },
    include: {
      user: true,
      items: {
        include: {
          variant: {
            include: {
              product: {
                include: {
                  variants: true
                }
              }
            }
          }
        }
      },
    }
  });

  if (!order) {
    return notFound();
  }

  // নতুন প্রোডাক্ট অ্যাড করার জন্য সকল প্রোডাক্ট আনা হচ্ছে
  const allProducts = await prisma.product.findMany({
    include: { variants: true }
  });
  
  return (
    <OrderClient 
      order={order} 
      settings={settings} 
      paymentMethods={paymentMethods} 
      allProducts={allProducts} 
    />
  );
}