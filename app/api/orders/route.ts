import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const sessionUserId = session?.user?.id;

    const body = await req.json();
    const { items, phone, address, name, total, shippingCharge, paymentMethod } = body;

    const url = new URL(req.url);
    const appBaseUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_BASE_URL || `${url.protocol}//${url.host}`;
    if (!items || items.length === 0 || !phone || !address || !name) {
      return NextResponse.json({ message: "Missing Information" }, { status: 400 });
    }

    // Normalize payment method to safely catch "bKash", "BKASH", "bkash"
    const safePaymentMethod = paymentMethod ? paymentMethod.toUpperCase() : "CASH ON DELIVERY";

    // 1. Get or Create User (verify sessionUserId actually exists in DB to avoid stale JWT foreign key errors)
    let userId: string | undefined = undefined;
    if (sessionUserId) {
      const sessionUser = await prisma.user.findUnique({ where: { id: sessionUserId } });
      if (sessionUser) {
        userId = sessionUser.id;
      }
    }

    if (!userId) {
      let user = await prisma.user.findUnique({ where: { phone } });
      if (!user) {
        const fallbackEmail = `${phone}@example.com`;
        const emailExists = await prisma.user.findUnique({ where: { email: fallbackEmail } });
        user = await prisma.user.create({
          data: {
            phone,
            name,
            email: emailExists ? `${phone}-${Date.now()}@example.com` : fallbackEmail,
          },
        });
      } else if (!user.name) {
        await prisma.user.update({ where: { phone }, data: { name } });
      }
      userId = user.id;
    }

    // Verify variantIds exist in DB (prevents P2003 if cart has stale variantId)
    const requestedVariantIds = items
      .map((item: any) => item.variantId)
      .filter((id: any): id is string => typeof id === "string" && id.length > 0);
    const existingVariants = requestedVariantIds.length
      ? await prisma.variant.findMany({
          where: { id: { in: requestedVariantIds } },
          select: { id: true },
        })
      : [];
    const validVariantSet = new Set(existingVariants.map((v) => v.id));

    // 2. Create the Order
    const order = await prisma.order.create({
      data: {
        userId: userId,
        productId: items[0]?.productId || "unknown", // Using first item's product ID for schema reference
        total: parseFloat(total),
        shippingCharge: parseFloat(shippingCharge || 0),
        address: address,
        phone: phone,
        status: "PENDING",
        paymentMethod: safePaymentMethod,
        items: {
          create: items.map((item: any) => ({
            variantId: item.variantId && validVariantSet.has(item.variantId) ? item.variantId : null,
            quantity: parseInt(item.quantity),
            price: parseFloat(item.price),
          })),
        },
      },
    });

    // 3. bKash Integration Process
    if (safePaymentMethod === "BKASH") {
      const settings = await prisma.storeSettings.findFirst();
      
      const appKey = (settings?.bkashAppKey || process.env.BKASH_APP_KEY || "").replace(/['"]/g, "").trim();
      const appSecret = (settings?.bkashAppSecret || process.env.BKASH_APP_SECRET || "").replace(/['"]/g, "").trim();
      const username = (settings?.bkashUsername || process.env.BKASH_USERNAME || "").replace(/['"]/g, "").trim();
      const password = (settings?.bkashPassword || process.env.BKASH_PASSWORD || "").replace(/['"]/g, "").trim();
      const bkashBaseUrl = (settings?.bkashBaseUrl || process.env.BKASH_BASE_URL || "https://tokenized.sandbox.bka.sh/v1.2.0-beta").replace(/\/$/, "");

      if ((settings?.bkashEnabled || process.env.BKASH_ENABLED === "true") && appKey) {
        try {
          const tokenRes = await fetch(`${bkashBaseUrl}/tokenized/checkout/token/grant`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Accept": "application/json",
              "username": username,
              "password": password,
            },
            body: JSON.stringify({
              app_key: appKey,
              app_secret: appSecret,
            }),
          });
          const tokenData = await tokenRes.json();

          if (tokenData.id_token) {
            const createRes = await fetch(`${bkashBaseUrl}/tokenized/checkout/create`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
                "Authorization": tokenData.id_token,
                "X-APP-Key": appKey,
              },
              body: JSON.stringify({
                mode: "0011",
                payerReference: phone || "01700000000",
                callbackURL: `${appBaseUrl}/api/bkash/callback?orderId=${order.id}`,
                amount: parseFloat(total).toFixed(2),
                currency: "BDT",
                intent: "sale",
                merchantInvoiceNumber: order.id,
              }),
            });

            const createData = await createRes.json();
            
            if (createData.bkashURL) {
              return NextResponse.json({ ...order, bkashURL: createData.bkashURL });
            } else {
              console.error("bKash Create API Failed:", createData);
              await prisma.order.delete({ where: { id: order.id } });
              return NextResponse.json({ message: createData.statusMessage || "bKash gateway error. Please check credentials." }, { status: 400 });
            }
          } else {
            console.error("bKash Token API Failed:", tokenData);
            await prisma.order.delete({ where: { id: order.id } });
            const errorMessage = tokenData.statusMessage || tokenData.errorMessage || "Invalid App Key/Secret or Username/Password.";
            return NextResponse.json({ message: `bKash Auth Failed: ${errorMessage}` }, { status: 400 });
          }
        } catch (error) {
          console.error("bKash processing error:", error);
          await prisma.order.delete({ where: { id: order.id } });
          return NextResponse.json({ message: "Internal server error during bKash processing." }, { status: 500 });
        }
      } else {
        await prisma.order.delete({ where: { id: order.id } });
        return NextResponse.json({ message: "bKash is not configured in Settings." }, { status: 400 });
      }
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("Order API Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true, user: true },
    });
    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json({ message: "Failed to fetch orders" }, { status: 500 });
  }
}