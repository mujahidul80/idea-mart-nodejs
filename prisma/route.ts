import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    // ফর্ম থেকে আসা ডাটা রিসিভ করা হচ্ছে
    const { status, courierName, trackingLink } = body;

    if (!params.id) {
      return new NextResponse("Order ID is required", { status: 400 });
    }

    // শর্ট আইডি বা ফুল আইডি দিয়ে আগে আসল অর্ডারটি খুঁজে বের করা হচ্ছে
    const existingOrder = await prisma.order.findFirst({
      where: {
        OR: [
          { id: params.id },
          { id: { endsWith: params.id.toLowerCase() } },
          { id: { endsWith: params.id } }
        ]
      }
    });

    if (!existingOrder) {
      return new NextResponse("Order not found", { status: 404 });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: existingOrder.id }, // এখন আসল (Full) ID দিয়ে আপডেট হবে
      data: {
        ...(status && { status }),
        ...(courierName !== undefined && { courierName: courierName || null }),
        ...(trackingLink !== undefined && { trackingLink: trackingLink || null }),
      },
    });

    return NextResponse.json(updatedOrder, { status: 200 });
  } catch (error) {
    console.error("Order Update Error:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}