import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

// 1. Fetch Settings Data (GET)
export async function GET() {
  try {
    const settings = await prisma.storeSettings.findUnique({
      where: { id: "1" }
    });
    
    return NextResponse.json(settings || {});
  } catch (error) {
    console.error('Settings GET Error:', error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

// 2. Save/Update Settings Data (POST)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Extract ID and timestamp fields so they don't cause Prisma type mismatch errors
    const { id, createdAt, updatedAt, ...dataToUpdate } = body;

    // Upsert will update the existing settings row or create a new one if it doesn't exist
    const settings = await prisma.storeSettings.upsert({
      where: { id: "1" },
      update: dataToUpdate,
      create: {
        id: "1",
        storeName: dataToUpdate.storeName || "Next Ecommerce",
        ...dataToUpdate,
      }
    });

    // ক্যাশ ক্লিয়ার করার জন্য এটি যুক্ত করুন, যাতে Navbar/Layout-এ নতুন Store Name আপডেট হয়
    revalidatePath('/', 'layout');

    return NextResponse.json({ success: true, message: "Settings saved successfully", settings }, { status: 200 });
  } catch (error) {
    console.error('Settings POST Error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to save settings" }, { status: 500 });
  }
}