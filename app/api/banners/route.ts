import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { revalidateTag } from 'next/cache';
import { deleteLocalImage } from '@/lib/fileHelper';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const banners = await prisma.banner.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(banners);
  } catch (error) {
    console.error('Database Fetch Error:', error);
    return NextResponse.json({ error: "Failed to fetch banners" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get('id');

    // Fallback if ID is sent in the body
    if (!id) {
      try {
        const body = await request.json();
        id = body.id;
      } catch (e) {
        // Ignore JSON parse error if body is empty
      }
    }

    if (!id) {
      return NextResponse.json({ error: "Banner ID is required" }, { status: 400 });
    }

    // Find the banner to get the image URL before deleting
    const banner = await prisma.banner.findUnique({ where: { id } });
    if (banner) {
      deleteLocalImage(banner.imageUrl);
    }

    await prisma.banner.delete({
      where: { id },
    });
    
    revalidateTag('banners');

    return NextResponse.json({ success: true, message: "Banner deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error('Database Delete Error:', error);
    return NextResponse.json({ error: "Failed to delete banner" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, title, resourceType, platform, targetUrl, imageUrl, active } = body;

    if (!id || !title || !imageUrl) {
      return NextResponse.json({ error: "ID, Title, and Image are required" }, { status: 400 });
    }

    const updatedBanner = await prisma.banner.update({
      where: { id },
      data: {
        title,
        resourceType,
        platform: platform || "Hybrid (Both)",
        targetUrl: targetUrl || "",
        imageUrl,
        active: active ?? true,
      },
    });

    revalidateTag('banners');

    return NextResponse.json(updatedBanner, { status: 200 });
  } catch (error) {
    console.error('Database Update Error:', error);
    return NextResponse.json({ error: "Failed to update banner" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, resourceType, platform, targetUrl, imageUrl, active } = body;

    if (!title || !imageUrl) {
      return NextResponse.json({ error: "Title and Image are required" }, { status: 400 });
    }

    const newBanner = await prisma.banner.create({
      data: {
        title,
        resourceType,
        platform: platform || "Hybrid (Both)",
        targetUrl: targetUrl || "",
        imageUrl,
        active: active ?? true,
        clicks: 0
      },
    });

    revalidateTag('banners');

    return NextResponse.json(newBanner, { status: 201 });
  } catch (error) {
    console.error('Database Save Error:', error);
    return NextResponse.json({ error: "Internal Server Error during banner save" }, { status: 500 });
  }
}