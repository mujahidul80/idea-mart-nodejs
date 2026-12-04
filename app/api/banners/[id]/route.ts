import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { deleteLocalImage } from '@/lib/fileHelper';

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    // Find the banner to get the image URL before deleting
    const banner = await prisma.banner.findUnique({ where: { id } });
    if (banner) {
      deleteLocalImage(banner.imageUrl);
    }

    await prisma.banner.delete({
      where: { id },
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting banner:', error);
    return NextResponse.json({ error: 'Failed to delete banner' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title, resourceType, platform, targetUrl, imageUrl, active } = body;

    const updatedBanner = await prisma.banner.update({
      where: { id },
      data: {
        title,
        resourceType,
        platform,
        targetUrl: targetUrl || "",
        imageUrl,
        active,
      },
    });

    return NextResponse.json(updatedBanner);
  } catch (error) {
    console.error('Error updating banner:', error);
    return NextResponse.json({ error: 'Failed to update banner' }, { status: 500 });
  }
}