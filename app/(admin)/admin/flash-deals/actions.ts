"use server";

import { prisma } from "@/lib/prisma";
import { revalidateTag, revalidatePath } from "next/cache";

export async function updateFlashDealSettings(formData: FormData) {
  const endTimeValue = formData.get("flashDealEndTime") as string;

  // যদি ইনপুট খালি থাকে, তাহলে flash deal নিষ্ক্রিয় করার জন্য null সেট করুন
  const flashDealEndTime = endTimeValue ? new Date(endTimeValue) : null;

  try {
    await prisma.storeSettings.upsert({
      where: { id: "1" }, // শুধুমাত্র একটি সেটিংস এন্ট্রি আছে ধরে নিচ্ছি (id: "1")
      update: {
        flashDealEndTime,
      },
      create: {
        id: "1",
        flashDealEndTime,
      }
    });
    revalidateTag("settings"); // স্টোর সেটিংসের জন্য ক্যাশ রিভ্যালিডেট করুন
    revalidatePath("/"); // হোমপেজ সাথে সাথে আপডেট করার জন্য
    revalidatePath("/admin/flash-deals");
  } catch (error) {
    console.error("Failed to update flash deal settings:", error);
    throw new Error("Failed to update settings.");
  }
}

export async function toggleFlashDealProduct(id: string, isFlashDeal: boolean, flashDealPrice: number | null) {
  try {
    await prisma.product.update({
      where: { id },
      data: { isFlashDeal, flashDealPrice }
    });
    revalidateTag("products"); // প্রোডাক্টের ক্যাশ ক্লিয়ার করুন
    revalidateTag("flash-deals"); // হোমপেজের ফ্ল্যাশ ডিল সেকশনের ক্যাশ ক্লিয়ার করুন
    revalidatePath("/");
    revalidatePath("/admin/flash-deals");
  } catch (error) {
    console.error("Failed to toggle product:", error);
    throw new Error("Failed to update product.");
  }
}