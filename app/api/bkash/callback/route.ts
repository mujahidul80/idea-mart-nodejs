import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import nodemailer from "nodemailer";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const appBaseUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_BASE_URL || `${url.protocol}//${url.host}`;

  try {
    const paymentID = url.searchParams.get("paymentID");
    const status = url.searchParams.get("status");
    const orderId = url.searchParams.get("orderId");

    // 1. Validate if we have the minimum required params
    if (!paymentID || !orderId) {
      return NextResponse.redirect(`${appBaseUrl}/checkout?error=MissingPaymentInfo`);
    }

    // 2. Check if the payment status from bKash is successful
    if (status !== "success") {
      // Payment failed or was closed by the user
      await prisma.order.update({
        where: { id: orderId },
        data: { status: "CANCELLED" },
      });
      return NextResponse.redirect(`${appBaseUrl}/checkout?error=PaymentFailed`);
    }

    // 3. Fetch Settings for bKash Credentials
    const settings = await prisma.storeSettings.findFirst();
    const appKey = (settings?.bkashAppKey || process.env.BKASH_APP_KEY || "").replace(/['"]/g, "").trim();
    const appSecret = (settings?.bkashAppSecret || process.env.BKASH_APP_SECRET || "").replace(/['"]/g, "").trim();
    const username = (settings?.bkashUsername || process.env.BKASH_USERNAME || "").replace(/['"]/g, "").trim();
    const password = (settings?.bkashPassword || process.env.BKASH_PASSWORD || "").replace(/['"]/g, "").trim();
    const bkashBaseUrl = (settings?.bkashBaseUrl || process.env.BKASH_BASE_URL || "https://tokenized.sandbox.bka.sh/v1.2.0-beta").replace(/\/$/, "");

    // 4. Grant New Token for Execution
    const tokenRes = await fetch(`${bkashBaseUrl}/tokenized/checkout/token/grant`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        username: username,
        password: password,
      },
      body: JSON.stringify({
        app_key: appKey,
        app_secret: appSecret,
      }),
    });
    
    const tokenData = await tokenRes.json();

    if (!tokenData.id_token) {
      console.error("bKash Execute Auth Failed:", tokenData);
      return NextResponse.redirect(`${appBaseUrl}/checkout?error=AuthFailed`);
    }

    // 5. Execute Payment (THIS ACTUALLY DEDUCTS THE MONEY)
    const executeRes = await fetch(`${bkashBaseUrl}/tokenized/checkout/execute`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": tokenData.id_token,
        "X-APP-Key": appKey,
      },
      body: JSON.stringify({ paymentID }),
    });

    const executeData = await executeRes.json();

    // 6. Handle Execution Response
    if (executeData && (executeData.statusCode === "0000" || executeData.transactionStatus === "Completed")) {
      // Payment successfully executed
      const updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: { status: "PROCESSING" },
        include: { user: true }, // ইউজারের ইমেইল নেওয়ার জন্য user include করছি
      });

      // 7. Send Order Confirmation Email
      if (
        settings?.emailEnabled &&
        settings.smtpHost &&
        settings.smtpPort &&
        settings.smtpUser &&
        settings.smtpPass &&
        updatedOrder.user?.email
      ) {
        try {
          const transporter = nodemailer.createTransport({
            host: settings.smtpHost,
            port: Number(settings.smtpPort),
            secure: Number(settings.smtpPort) === 465, // 465 পোর্ট হলে secure true হবে
            auth: {
              user: settings.smtpUser,
              pass: settings.smtpPass,
            },
          });

          await transporter.sendMail({
            from: settings.emailFrom || settings.smtpUser,
            to: updatedOrder.user.email,
            subject: `Payment Successful - Order #${orderId}`,
            html: settings.orderConfirmationTemplate || `<p>Your payment was successful and your order <b>#${orderId}</b> is now processing.</p>`,
          });
        } catch (emailError) {
          console.error("Order confirmation email failed:", emailError);
        }
      }

      // Redirect to the success page!
      return NextResponse.redirect(`${appBaseUrl}/orders/success?id=${orderId}`);
    } else {
      // Execution failed (e.g. timeout, invalid token)
      console.error("bKash Execute Failed:", executeData);

      await prisma.order.update({
        where: { id: orderId },
        data: { status: "FAILED" },
      });

      return NextResponse.redirect(`${appBaseUrl}/checkout?error=ExecuteFailed`);
    }
  } catch (error) {
    console.error("bKash Callback Error:", error);
    return NextResponse.redirect(`${appBaseUrl}/checkout?error=InternalServerError`);
  }
}