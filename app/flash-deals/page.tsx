import React from "react";
import Header from "@/components/storefront/Header";
import Footer from "@/components/storefront/Footer";
import { getCachedFlashDealProducts, getCachedSettings } from "@/lib/store-data";
import FlashDealsClient from "../FlashDealsClient";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Flash Deals",
  description: "Don't miss out on our limited-time flash deals! Grab the best offers now.",
};

export default async function FlashDealsPage() {
  // Fetch settings and products in parallel for better performance
  const [settings, products] = await Promise.all([
    getCachedSettings(),
    getCachedFlashDealProducts(),
  ]);

  const symbol = settings?.currencySymbol || "$";
  const endTime = settings?.flashDealEndTime;

  return (
    <>
      <Header />
      <main className="bg-[#f8f9fa] min-h-screen py-24 sm:py-32">
        <FlashDealsClient products={products || []} symbol={symbol} endTime={endTime} />
      </main>
      <Footer />
    </>
  );
}