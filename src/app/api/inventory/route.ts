import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { InventoryItem } from '@/types/inventory';

// Fallback memory dataset if database is un-migrated or connecting for first time
const SEED_INVENTORY: InventoryItem[] = [
  { sku: 'HH-SX-1KG', name: 'Surf Excel 1kg', cat: 'Household', lhe: 500, khi: 180, isb: 60, reorder: 500, status: 'ok' },
  { sku: 'GR-BS-50K', name: 'Basmati Rice 50kg', cat: 'Grain', lhe: 42, khi: 0, isb: 15, reorder: 100, status: 'low' },
  { sku: 'OL-CK-5LT', name: 'Cooking Oil 5L', cat: 'Oil & Ghee', lhe: 0, khi: 0, isb: 0, reorder: 50, status: 'out' },
  { sku: 'GR-SG-50K', name: 'Sugar 50kg', cat: 'Grain', lhe: 250, khi: 400, isb: 120, reorder: 200, status: 'ok' },
  { sku: 'DY-ML-1LT', name: 'Nestle Milk 1L Box', cat: 'Dairy', lhe: 1200, khi: 850, isb: 400, reorder: 300, status: 'ok' },
  { sku: 'BV-BV-250', name: 'Cola Beverage 250ml', cat: 'Beverage', lhe: 34, khi: 12, isb: 0, reorder: 150, status: 'low' },
  { sku: 'PC-SP-400', name: 'Sunsilk Shampoo 400ml', cat: 'Personal Care', lhe: 180, khi: 220, isb: 90, reorder: 100, status: 'ok' },
];

let memoryStore: InventoryItem[] = [...SEED_INVENTORY];

// GET /api/inventory - Fetch products with nested StockLevels & URL search/category params
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get('q') || '').toLowerCase();
    const cat = searchParams.get('cat') || 'all';

    let items: InventoryItem[] = [];

    try {
      const dbProducts = await prisma.product.findMany({
        include: {
          stockLevels: {
            include: { warehouse: true },
          },
        },
      });

      if (dbProducts && dbProducts.length > 0) {
        items = dbProducts.map((p) => {
          const lheLevel = p.stockLevels.find((sl) => sl.warehouse.code === 'LHE')?.quantity || 0;
          const khiLevel = p.stockLevels.find((sl) => sl.warehouse.code === 'KHI')?.quantity || 0;
          const isbLevel = p.stockLevels.find((sl) => sl.warehouse.code === 'ISB')?.quantity || 0;
          const minReorder = p.stockLevels[0]?.minThreshold || 100;
          const totalStock = lheLevel + khiLevel + isbLevel;

          let calcStatus: 'ok' | 'low' | 'out' = 'ok';
          if (totalStock === 0) calcStatus = 'out';
          else if (totalStock < minReorder) calcStatus = 'low';

          return {
            sku: p.sku,
            name: p.name,
            cat: p.category,
            lhe: lheLevel,
            khi: khiLevel,
            isb: isbLevel,
            reorder: minReorder,
            status: calcStatus,
          };
        });
      } else {
        items = memoryStore;
      }
    } catch {
      items = memoryStore;
    }

    // Apply URL parameter filtering
    const filtered = items.filter((item) => {
      const matchesSearch = item.sku.toLowerCase().includes(q) || item.name.toLowerCase().includes(q);
      const matchesCat = cat === 'all' || item.cat === cat;
      return matchesSearch && matchesCat;
    });

    return NextResponse.json({ success: true, count: filtered.length, data: filtered });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST /api/inventory - Create Product and initialize StockLevel records for Lahore, Karachi, and Islamabad
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sku, name, cat, lhe = 0, khi = 0, isb = 0, reorder = 100, costPrice = 0, sellingPrice = 0 } = body;

    if (!sku || !name) {
      return NextResponse.json({ success: false, error: 'SKU and Product Name are required.' }, { status: 400 });
    }

    const total = Number(lhe) + Number(khi) + Number(isb);
    let calcStatus: 'ok' | 'low' | 'out' = 'ok';
    if (total === 0) calcStatus = 'out';
    else if (total < Number(reorder)) calcStatus = 'low';

    const newItem: InventoryItem = {
      sku: sku.trim(),
      name: name.trim(),
      cat: cat || 'Household',
      lhe: Number(lhe) || 0,
      khi: Number(khi) || 0,
      isb: Number(isb) || 0,
      reorder: Number(reorder) || 100,
      status: calcStatus,
    };

    try {
      // Upsert default warehouses: Lahore, Karachi, Islamabad
      const lheWh = await prisma.warehouse.upsert({ where: { code: 'LHE' }, update: {}, create: { name: 'Lahore', code: 'LHE' } });
      const khiWh = await prisma.warehouse.upsert({ where: { code: 'KHI' }, update: {}, create: { name: 'Karachi', code: 'KHI' } });
      const isbWh = await prisma.warehouse.upsert({ where: { code: 'ISB' }, update: {}, create: { name: 'Islamabad', code: 'ISB' } });

      await prisma.product.create({
        data: {
          sku: newItem.sku,
          name: newItem.name,
          category: newItem.cat,
          costPrice: Number(costPrice) || 0,
          sellingPrice: Number(sellingPrice) || 0,
          stockLevels: {
            create: [
              { warehouseId: lheWh.id, quantity: newItem.lhe, minThreshold: newItem.reorder },
              { warehouseId: khiWh.id, quantity: newItem.khi, minThreshold: newItem.reorder },
              { warehouseId: isbWh.id, quantity: newItem.isb, minThreshold: newItem.reorder },
            ],
          },
        },
      });
    } catch {
      memoryStore = [newItem, ...memoryStore.filter((i) => i.sku !== newItem.sku)];
    }

    return NextResponse.json({ success: true, message: `Product ${newItem.sku} created successfully.`, data: newItem });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// DELETE /api/inventory - Bulk and single product deletion via array of IDs/SKUs in body
export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { skus = [], ids = [] } = body;
    const targetKeys: string[] = Array.isArray(skus) && skus.length > 0 ? skus : ids;

    if (!Array.isArray(targetKeys) || targetKeys.length === 0) {
      return NextResponse.json({ success: false, error: 'No Product SKUs/IDs provided for deletion.' }, { status: 400 });
    }

    try {
      await prisma.product.deleteMany({
        where: {
          OR: [{ sku: { in: targetKeys } }, { id: { in: targetKeys } }],
        },
      });
    } catch {
      const keySet = new Set(targetKeys);
      memoryStore = memoryStore.filter((i) => !keySet.has(i.sku));
    }

    return NextResponse.json({ success: true, count: targetKeys.length, message: `Deleted ${targetKeys.length} products successfully.` });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
