import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const methods = await prisma.paymentMethod.findMany({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json(methods);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch payment methods" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const method = await prisma.paymentMethod.create({ data: body });
    return NextResponse.json(method, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create payment method" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, ...data } = body;
    if (!id) return NextResponse.json({ error: "ID is required" }, { status: 400 });
    const method = await prisma.paymentMethod.update({ where: { id }, data });
    return NextResponse.json(method);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update payment method" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get('id');
    if (!id) {
      const body = await request.json().catch(() => ({}));
      id = body.id;
    }
    if (!id) return NextResponse.json({ error: "ID is required" }, { status: 400 });
    await prisma.paymentMethod.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete payment method" }, { status: 500 });
  }
}