import { prisma } from "@/lib/prisma";
import FlashDealsClient from "./FlashDealsClient";
import { getCachedSettings } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function FlashDealsPage() {
  // প্রোডাক্ট এবং সেটিংস একসাথে লোড করুন
  const [products, settings] = await Promise.all([
    prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      include: { variants: { take: 1 } }
    }),
    getCachedSettings()
  ]);

  return <FlashDealsClient products={products} settings={settings} />;
}