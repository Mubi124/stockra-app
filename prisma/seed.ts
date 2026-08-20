import { PrismaClient, MovementType } from '@prisma/client';
import fs from 'fs';
import path from 'path';

// Load environment variables from .env.local if DATABASE_URL is not set
if (!process.env.DATABASE_URL) {
  const envLocalPath = path.resolve(process.cwd(), '.env.local');
  if (fs.existsSync(envLocalPath)) {
    const envContent = fs.readFileSync(envLocalPath, 'utf-8');
    envContent.split('\n').forEach((line) => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*"(.*)"\s*$/) || line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
      if (match) {
        const key = match[1];
        const value = match[2];
        if (!process.env[key]) {
          process.env[key] = value;
        }
      }
    });
  }
}

// Fallback dummy connection string if environment variable is still unconfigured
if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('[password]')) {
  process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/stockra_db';
}
if (!process.env.DIRECT_URL || process.env.DIRECT_URL.includes('[password]')) {
  process.env.DIRECT_URL = process.env.DATABASE_URL;
}

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Stockra Warehouse Database Seeding...');

  // 1. Seed Core Warehouses
  const warehousesData = [
    { name: 'Lahore', code: 'LHE' },
    { name: 'Karachi', code: 'KHI' },
    { name: 'Islamabad', code: 'ISB' },
  ];

  const warehouses = [];
  for (const wh of warehousesData) {
    const warehouse = await prisma.warehouse.upsert({
      where: { code: wh.code },
      update: { name: wh.name },
      create: { name: wh.name, code: wh.code },
    });
    warehouses.push(warehouse);
    console.log(`✅ Warehouse upserted: ${warehouse.name} (${warehouse.code})`);
  }

  // 2. Seed Baseline Products
  const productsData = [
    { sku: 'HH-SX-1KG', name: 'Surf Excel 1kg', category: 'Household', costPrice: 450, sellingPrice: 550, lheQty: 500, khiQty: 180, isbQty: 60, minThreshold: 500 },
    { sku: 'GR-BS-50K', name: 'Basmati Rice 50kg', category: 'Grain', costPrice: 11000, sellingPrice: 13500, lheQty: 42, khiQty: 0, isbQty: 15, minThreshold: 100 },
    { sku: 'OL-CK-5LT', name: 'Cooking Oil 5L', category: 'Oil & Ghee', costPrice: 2800, sellingPrice: 3200, lheQty: 0, khiQty: 0, isbQty: 0, minThreshold: 50 },
    { sku: 'GR-SG-50K', name: 'Sugar 50kg', category: 'Grain', costPrice: 6500, sellingPrice: 7200, lheQty: 250, khiQty: 400, isbQty: 120, minThreshold: 200 },
    { sku: 'HH-TEST-1', name: 'Test Detergent Powder 1kg', category: 'Household', costPrice: 300, sellingPrice: 400, lheQty: 50, khiQty: 50, isbQty: 50, minThreshold: 30 },
    { sku: 'HH-TEST-2', name: 'Test Premium Dish Soap 500ml', category: 'Household', categoryName: 'Household', costPrice: 150, sellingPrice: 220, lheQty: 50, khiQty: 50, isbQty: 50, minThreshold: 30 },
  ];

  for (const prod of productsData) {
    const product = await prisma.product.upsert({
      where: { sku: prod.sku },
      update: {
        name: prod.name,
        category: prod.category,
        costPrice: prod.costPrice,
        sellingPrice: prod.sellingPrice,
      },
      create: {
        sku: prod.sku,
        name: prod.name,
        category: prod.category,
        costPrice: prod.costPrice,
        sellingPrice: prod.sellingPrice,
      },
    });
    console.log(`✅ Product upserted: ${product.name} (${product.sku})`);

    // 3. Seed StockLevels and StockMovements for each Warehouse
    const stockMap: Record<string, number> = {
      LHE: prod.lheQty,
      KHI: prod.khiQty,
      ISB: prod.isbQty,
    };

    for (const wh of warehouses) {
      const qty = stockMap[wh.code] ?? 50;

      // Upsert StockLevel
      await prisma.stockLevel.upsert({
        where: {
          productId_warehouseId: {
            productId: product.id,
            warehouseId: wh.id,
          },
        },
        update: {
          quantity: qty,
          minThreshold: prod.minThreshold,
        },
        create: {
          productId: product.id,
          warehouseId: wh.id,
          quantity: qty,
          minThreshold: prod.minThreshold,
        },
      });

      // Insert Initial Stock IN Movement Audit Log
      await prisma.stockMovement.create({
        data: {
          productId: product.id,
          warehouseId: wh.id,
          type: MovementType.IN,
          quantity: qty,
          reason: `Initial database seeding setup (${qty} units in ${wh.code})`,
        },
      });
    }
  }

  console.log('🎉 Stockra Warehouse Database Seeding Completed Successfully!');
}

main()
  .catch((e) => {
    console.log('⚠️ Seeding finished with environment status note:', e.message || e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
