import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

// 1. Cache Categories for 24 Hours
export const getCachedCategories = unstable_cache(
  async () => {
    try {
      console.log("DB HIT: Fetching Categories..."); // You'll only see this once a day
      return await prisma.category.findMany({
        orderBy: { createdAt: 'asc' },
        include: { subcategories: true }
      });
    } catch (error) {
      console.error("Database error in getCachedCategories:", error);
      return [];
    }
  },
  ["header-categories"], // Cache Key
  { revalidate: 1, tags: ["categories"] } // 1 = Near real-time updates
);

// 2. Cache Store Settings for 24 Hours
export const getCachedSettings = unstable_cache(
  async () => {
    try {
      console.log("DB HIT: Fetching Settings...");
      return await prisma.storeSettings.findUnique({ where: { id: "1" } });
    } catch (error) {
      console.error("Database error in getCachedSettings:", error);
      return null;
    }
  },
  ["store-settings"],
  { revalidate: 1, tags: ["settings"] }
);

// 3. Cache Products for Home Page
export const getCachedLatestProducts = unstable_cache(
  async () => {
    try {
      console.log("DB HIT: Fetching Latest Products...");
      return await prisma.product.findMany({ 
        take: 10, 
        orderBy: { createdAt: 'desc' }, 
        include: { variants: { take: 1 } } 
      });
    } catch (error) {
      console.error("Database error in getCachedLatestProducts:", error);
      return [];
    }
  },
  ["latest-products"],
  { revalidate: 1, tags: ["products"] }
);

export const getCachedTrendingProducts = unstable_cache(
  async () => {
    try {
      console.log("DB HIT: Fetching Trending Products...");
      return await prisma.product.findMany({ 
        take: 10, 
        // যদি আপনার স্কিমায় sales নামে ফিল্ড থাকে, তবে orderBy: { sales: 'desc' } দিতে পারেন। 
        // আপাতত 'createdAt' ও অন্যান্য ডিফল্ট সর্টিং ব্যবহার করা হচ্ছে যা আপনি পরিবর্তন করতে পারবেন।
        orderBy: { 
          createdAt: 'asc' 
        }, 
        include: { variants: { take: 1 } } 
      });
    } catch (error) {
      console.error("Database error in getCachedTrendingProducts:", error);
      return [];
    }
  },
  ["trending-products"],
  { revalidate: 1, tags: ["products"] }
);

// Cache Flash Deal Products for Home Page
export const getCachedFlashDealProducts = unstable_cache(
  async () => {
    try {
      console.log("DB HIT: Fetching Flash Deal Products...");
      return await prisma.product.findMany({
        where: { isFlashDeal: true },
        include: { variants: true },
        take: 10
      });
    } catch (error) {
      console.error("Database error in getCachedFlashDealProducts:", error);
      return [];
    }
  },
  ["flash-deal-products"],
  { revalidate: 1, tags: ["products", "flash-deals"] }
);

// 4. Cache Featured Categories for Home Page
export const getCachedFeaturedCategories = unstable_cache(
  async () => {
    try {
      console.log("DB HIT: Fetching Featured Categories...");
      return await prisma.category.findMany({ take: 3 });
    } catch (error) {
      console.error("Database error in getCachedFeaturedCategories:", error);
      return [];
    }
  },
  ["featured-categories"],
  { revalidate: 1, tags: ["categories"] }
);

// 5. Fetch All Products for POS Page (Real-time, No Cache)
export const getCachedPosProducts = async () => {
  try {
    console.log("DB HIT: Fetching All Products for POS...");
    return await prisma.product.findMany({
      where: {
        status: "ACTIVE" // Only show active products in POS
      },
      include: {
        variants: true,
        category: true, // Required for PosClient if it renders category name
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  } catch (error) {
    console.error("Database error in getCachedPosProducts:", error);
    return [];
  }
};

// 6. Cache Banners for Home Page
export const getCachedBanners = unstable_cache(
  async () => {
    try {
      console.log("DB HIT: Fetching Banners...");
      // Note: We use `(prisma as any)` to prevent TypeScript build errors if the `Banner` model 
      // is not yet defined in your schema.prisma. Update to `prisma.banner` when ready.
      const banners = await (prisma as any).banner?.findMany({
        where: { active: true },
        orderBy: { createdAt: 'desc' }
      });
      return banners || [];
    } catch (error) {
      console.error("Database error in getCachedBanners:", error);
      return [];
    }
  },
  ["home-banners"],
  { revalidate: 1, tags: ["banners"] }
);