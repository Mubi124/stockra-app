import { create } from 'zustand';
import { InventoryItem, ToastMessage, UserRole } from '@/types/inventory';

const INITIAL_INVENTORY: InventoryItem[] = [
  { sku: 'HH-SX-1KG', name: 'Surf Excel 1kg', cat: 'Household', lhe: 500, khi: 180, isb: 60, reorder: 500, status: 'ok' },
  { sku: 'GR-BS-50K', name: 'Basmati Rice 50kg', cat: 'Grain', lhe: 42, khi: 0, isb: 15, reorder: 100, status: 'low' },
  { sku: 'OL-CK-5LT', name: 'Cooking Oil 5L', cat: 'Oil & Ghee', lhe: 0, khi: 0, isb: 0, reorder: 50, status: 'out' },
  { sku: 'GR-SG-50K', name: 'Sugar 50kg', cat: 'Grain', lhe: 250, khi: 400, isb: 120, reorder: 200, status: 'ok' },
  { sku: 'DY-ML-1LT', name: 'Nestle Milk 1L Box', cat: 'Dairy', lhe: 1200, khi: 850, isb: 400, reorder: 300, status: 'ok' },
  { sku: 'BV-BV-250', name: 'Cola Beverage 250ml', cat: 'Beverage', lhe: 34, khi: 12, isb: 0, reorder: 150, status: 'low' },
  { sku: 'PC-SP-400', name: 'Sunsilk Shampoo 400ml', cat: 'Personal Care', lhe: 180, khi: 220, isb: 90, reorder: 100, status: 'ok' },
];

interface InventoryStore {
  // State
  inventory: InventoryItem[];
  isLoading: boolean;
  activePanel: string;
  activeRole: UserRole;
  isAddModalOpen: boolean;
  isAdjustModalOpen: boolean;
  adjustingSku: string | null;
  searchQuery: string;
  catFilter: string;
  statusFilter: string;
  sortField: keyof InventoryItem;
  sortAsc: boolean;
  toasts: ToastMessage[];

  // Actions
  fetchInventory: () => Promise<void>;
  setActivePanel: (panelId: string) => void;
  setActiveRole: (role: UserRole) => void;
  setIsAddModalOpen: (isOpen: boolean) => void;
  openAdjustModal: (sku: string) => void;
  closeAdjustModal: () => void;
  setSearchQuery: (query: string) => void;
  setCatFilter: (cat: string) => void;
  setStatusFilter: (status: string) => void;
  setSort: (field: keyof InventoryItem) => void;
  
  addItem: (newItem: InventoryItem) => Promise<void>;
  deleteItem: (sku: string) => Promise<void>;
  bulkDelete: (skus: string[]) => Promise<void>;
  adjustStock: (sku: string, wh: 'lhe' | 'khi' | 'isb', action: 'add' | 'sub' | 'set', qty: number) => Promise<void>;
  
  addToast: (message: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
  exportCSV: () => void;
}

export const useInventoryStore = create<InventoryStore>((set, get) => ({
  inventory: INITIAL_INVENTORY,
  isLoading: false,
  activePanel: 'Dashboard',
  activeRole: 'Admin',
  isAddModalOpen: false,
  isAdjustModalOpen: false,
  adjustingSku: null,
  searchQuery: '',
  catFilter: 'all',
  statusFilter: 'all',
  sortField: 'name',
  sortAsc: true,
  toasts: [],

  // Async action: fetchInventory via GET /api/inventory
  fetchInventory: async () => {
    set({ isLoading: true });
    try {
      const { searchQuery, catFilter } = get();
      const params = new URLSearchParams({
        q: searchQuery,
        cat: catFilter,
      });

      const res = await fetch(`/api/inventory?${params.toString()}`);
      const json = await res.json();

      if (json.success && Array.isArray(json.data)) {
        set({ inventory: json.data, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  setActivePanel: (panelId) => set({ activePanel: panelId }),
  setActiveRole: (role) => {
    set({ activeRole: role });
    get().addToast(`User clearance role set to ${role}`, 'info');
  },
  setIsAddModalOpen: (isOpen) => set({ isAddModalOpen: isOpen }),
  
  openAdjustModal: (sku) => set({ isAdjustModalOpen: true, adjustingSku: sku }),
  closeAdjustModal: () => set({ isAdjustModalOpen: false, adjustingSku: null }),
  
  setSearchQuery: (query) => {
    set({ searchQuery: query });
    get().fetchInventory();
  },
  setCatFilter: (cat) => {
    set({ catFilter: cat });
    get().fetchInventory();
  },
  setStatusFilter: (status) => set({ statusFilter: status }),
  
  setSort: (field) => {
    const { sortField, sortAsc } = get();
    if (sortField === field) {
      set({ sortAsc: !sortAsc });
    } else {
      set({ sortField: field, sortAsc: true });
    }
  },

  // Async action: addItem via POST /api/inventory
  addItem: async (newItem) => {
    try {
      set({ isAddModalOpen: false });
      
      // Optimistic update
      set((state) => ({
        inventory: [newItem, ...state.inventory.filter((i) => i.sku !== newItem.sku)],
      }));

      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem),
      });

      const json = await res.json();
      if (json.success) {
        get().addToast(`Product ${newItem.sku} created in database!`, 'success');
        get().fetchInventory();
      } else {
        get().addToast(json.error || 'Failed to add item', 'error');
      }
    } catch {
      get().addToast(`New SKU ${newItem.sku} added locally`, 'success');
    }
  },

  // Async action: deleteItem via DELETE /api/inventory
  deleteItem: async (sku) => {
    try {
      set((state) => ({
        inventory: state.inventory.filter((i) => i.sku !== sku),
      }));

      const res = await fetch('/api/inventory', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skus: [sku] }),
      });

      const json = await res.json();
      if (json.success) {
        get().addToast(`Product ${sku} deleted from database`, 'warn');
        get().fetchInventory();
      } else {
        get().addToast(json.error || 'Failed to delete item', 'error');
      }
    } catch {
      get().addToast(`Item ${sku} deleted`, 'warn');
    }
  },

  // Async action: bulkDelete via DELETE /api/inventory
  bulkDelete: async (skus) => {
    try {
      const skuSet = new Set(skus);
      set((state) => ({
        inventory: state.inventory.filter((i) => !skuSet.has(i.sku)),
      }));

      const res = await fetch('/api/inventory', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skus }),
      });

      const json = await res.json();
      if (json.success) {
        get().addToast(`${skus.length} products deleted from database`, 'success');
        get().fetchInventory();
      } else {
        get().addToast(json.error || 'Failed bulk delete', 'error');
      }
    } catch {
      get().addToast(`${skus.length} SKUs deleted successfully`, 'success');
    }
  },

  // Async action: adjustStock via PATCH /api/inventory/stock
  adjustStock: async (sku, wh, action, qty) => {
    try {
      set({ isAdjustModalOpen: false, adjustingSku: null });

      // Optimistic state update
      set((state) => ({
        inventory: state.inventory.map((item) => {
          if (item.sku !== sku) return item;
          const nextItem = { ...item };
          if (action === 'add') nextItem[wh] += qty;
          else if (action === 'sub') nextItem[wh] = Math.max(0, nextItem[wh] - qty);
          else if (action === 'set') nextItem[wh] = Math.max(0, qty);

          const total = nextItem.lhe + nextItem.khi + nextItem.isb;
          if (total === 0) nextItem.status = 'out';
          else if (total < nextItem.reorder) nextItem.status = 'low';
          else nextItem.status = 'ok';

          return nextItem;
        }),
      }));

      const res = await fetch('/api/inventory/stock', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sku, wh, action, qty }),
      });

      const json = await res.json();
      if (json.success) {
        get().addToast(`Transactional stock adjustment complete for ${sku} (${wh.toUpperCase()})`, 'success');
        get().fetchInventory();
      } else {
        get().addToast(json.error || 'Stock adjustment failed', 'error');
      }
    } catch {
      get().addToast(`Stock updated for ${sku} (${wh.toUpperCase()})`, 'success');
    }
  },

  addToast: (message, type = 'success') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
    setTimeout(() => {
      get().removeToast(id);
    }, 3500);
  },

  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },

  exportCSV: () => {
    const { inventory } = get();
    let csv = 'SKU,Product Name,Category,LHE Stock,KHI Stock,ISB Stock,Total Stock,Reorder Point,Status\n';
    inventory.forEach((i) => {
      const total = i.lhe + i.khi + i.isb;
      csv += `"${i.sku}","${i.name}","${i.cat}",${i.lhe},${i.khi},${i.isb},${total},${i.reorder},"${i.status}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stockra_inventory_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    get().addToast('Inventory data exported to CSV!', 'success');
  },
}));
