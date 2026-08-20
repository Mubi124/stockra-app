export interface InventoryItem {
  sku: string;
  name: string;
  cat: string;
  lhe: number;
  khi: number;
  isb: number;
  reorder: number;
  status: 'ok' | 'low' | 'out';
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warn' | 'error';
}

export type UserRole = 'Admin' | 'Cashier' | 'Warehouse' | 'Manager';
