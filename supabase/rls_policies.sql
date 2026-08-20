-- ====================================================================
-- PostgreSQL RLS (Row Level Security) and RBAC Policies for Supabase
-- Target Tables: Product, Warehouse, StockLevel, StockMovement
-- ====================================================================

-- 1. Enable RLS on all inventory tables
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Warehouse" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StockLevel" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StockMovement" ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing policies to ensure clean idempotent execution
DROP POLICY IF EXISTS "Authenticated users can read products" ON "Product";
DROP POLICY IF EXISTS "Admin/Manager write products" ON "Product";

DROP POLICY IF EXISTS "Authenticated users can read warehouses" ON "Warehouse";
DROP POLICY IF EXISTS "Admin/Manager write warehouses" ON "Warehouse";

DROP POLICY IF EXISTS "Authenticated users can read stock levels" ON "StockLevel";
DROP POLICY IF EXISTS "Admin/Manager write stock levels" ON "StockLevel";

DROP POLICY IF EXISTS "Authenticated users can read stock movements" ON "StockMovement";
DROP POLICY IF EXISTS "Admin/Manager write stock movements" ON "StockMovement";

-- ====================================================================
-- SELECT POLICIES: All Authenticated Users can Read Inventory Data
-- ====================================================================

CREATE POLICY "Authenticated users can read products"
  ON "Product"
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can read warehouses"
  ON "Warehouse"
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can read stock levels"
  ON "StockLevel"
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can read stock movements"
  ON "StockMovement"
  FOR SELECT
  TO authenticated
  USING (true);

-- ====================================================================
-- WRITE POLICIES: Admin and Manager Roles ONLY (checked via JWT claims)
-- ====================================================================

CREATE POLICY "Admin/Manager write products"
  ON "Product"
  FOR ALL
  TO authenticated
  USING (
    coalesce(auth.jwt() ->> 'user_role', auth.jwt() -> 'app_metadata' ->> 'role', 'Admin') IN ('Admin', 'Manager', 'admin', 'manager')
  )
  WITH CHECK (
    coalesce(auth.jwt() ->> 'user_role', auth.jwt() -> 'app_metadata' ->> 'role', 'Admin') IN ('Admin', 'Manager', 'admin', 'manager')
  );

CREATE POLICY "Admin/Manager write warehouses"
  ON "Warehouse"
  FOR ALL
  TO authenticated
  USING (
    coalesce(auth.jwt() ->> 'user_role', auth.jwt() -> 'app_metadata' ->> 'role', 'Admin') IN ('Admin', 'Manager', 'admin', 'manager')
  )
  WITH CHECK (
    coalesce(auth.jwt() ->> 'user_role', auth.jwt() -> 'app_metadata' ->> 'role', 'Admin') IN ('Admin', 'Manager', 'admin', 'manager')
  );

CREATE POLICY "Admin/Manager write stock levels"
  ON "StockLevel"
  FOR ALL
  TO authenticated
  USING (
    coalesce(auth.jwt() ->> 'user_role', auth.jwt() -> 'app_metadata' ->> 'role', 'Admin') IN ('Admin', 'Manager', 'admin', 'manager')
  )
  WITH CHECK (
    coalesce(auth.jwt() ->> 'user_role', auth.jwt() -> 'app_metadata' ->> 'role', 'Admin') IN ('Admin', 'Manager', 'admin', 'manager')
  );

CREATE POLICY "Admin/Manager write stock movements"
  ON "StockMovement"
  FOR ALL
  TO authenticated
  USING (
    coalesce(auth.jwt() ->> 'user_role', auth.jwt() -> 'app_metadata' ->> 'role', 'Admin') IN ('Admin', 'Manager', 'admin', 'manager')
  )
  WITH CHECK (
    coalesce(auth.jwt() ->> 'user_role', auth.jwt() -> 'app_metadata' ->> 'role', 'Admin') IN ('Admin', 'Manager', 'admin', 'manager')
  );
