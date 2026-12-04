import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

export async function PUT(req: Request, context: { params: Promise<{ id: string }> | { id: string } }) {
  try {
    const resolvedParams = await (context.params instanceof Promise ? context.params : Promise.resolve(context.params));
    const orderId = resolvedParams.id;

    const body = await req.json();
    console.log("=== API Hit: Order Update ===");
    console.log("Received Payload:", body);

    // ফর্ম থেকে আসা ডাটা রিসিভ করা হচ্ছে
    const status = body.status;
    const courierName = body.courierName ?? body.courier ?? body.CourierName;
    const trackingLink = body.trackingLink ?? body.trackingId ?? body.tracking;
    console.log("Parsed Fields:", { status, courierName, trackingLink });

    if (!orderId) {
      return new NextResponse("Order ID is required", { status: 400 });
    }

    // শর্ট আইডি বা ফুল আইডি দিয়ে আগে আসল অর্ডারটি খুঁজে বের করা হচ্ছে
    const existingOrder = await prisma.order.findFirst({
      where: {
        OR: [
          { id: orderId },
          { id: { endsWith: orderId.toLowerCase() } },
          { id: { endsWith: orderId } }
        ]
      }
    });

    if (!existingOrder) {
      return new NextResponse("Order not found", { status: 404 });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: existingOrder.id }, // এখন আসল (Full) ID দিয়ে আপডেট হবে
      data: {
        ...(status !== undefined && { status }),
        ...(courierName !== undefined && { courierName }),
        ...(trackingLink !== undefined && { trackingLink }),
      },
    });
    
    console.log("Database Updated Successfully!");

    // ক্যাশ ক্লিয়ার করা হচ্ছে যাতে ফ্রন্টএন্ডে এবং অ্যাডমিনে রিফ্রেশ দিলে নতুন ডাটা শো করে
    revalidatePath('/', 'layout'); // এটি পুরো সাইটের ক্যাশ রিমুভ করবে
    revalidatePath('/orders', 'page');
    revalidatePath('/admin/orders', 'page');
    revalidatePath(`/admin/orders/${existingOrder.id}`, 'page');
    revalidatePath('/orders/track', 'page');
    revalidatePath('/dashboard/orders', 'page');

    return NextResponse.json(updatedOrder, { status: 200 });
  } catch (error) {
    console.error("Order Update Error:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}