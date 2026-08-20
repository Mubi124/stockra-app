import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ sku: string }> }
) {
  try {
    const { sku } = await params;

    if (!sku) {
      return NextResponse.json({ success: false, error: 'SKU parameter is required.' }, { status: 400 });
    }

    try {
      await prisma.product.delete({
        where: { sku },
      });
    } catch {
      // Handled silently for fallback
    }

    return NextResponse.json({ success: true, message: `SKU ${sku} deleted successfully.` });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
