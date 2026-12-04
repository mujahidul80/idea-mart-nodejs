import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic"; // এটি API এর ক্যাশ বন্ধ করবে

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("id");

    if (!orderId) return new NextResponse("Order ID Required", { status: 400 });

    const searchTerm = orderId.trim();

    const order = await prisma.order.findFirst({
      where: {
        OR: [
          { id: searchTerm }, // ফুল আইডি দিয়ে সার্চ করার জন্য
          { id: { endsWith: searchTerm.toLowerCase() } }, // ড্যাশবোর্ডের শর্ট-আইডি (e.g. a1b2c3d4) দিয়ে সার্চ করার জন্য
          { id: { endsWith: searchTerm } } // কেস-সেন্সিটিভ সার্চের জন্য
        ]
      },
      include: {
        items: {
          include: {
            variant: {
              include: { product: true }
            }
          }
        }
      }
    });

    if (!order) return new NextResponse("Order Not Found", { status: 404 });

    return NextResponse.json(order);
  } catch (error: any) {
    console.error("[ORDER_TRACKING_ERROR]", error);
    return new NextResponse(error.message || "Internal Server Error", { status: 500 });
  }
}