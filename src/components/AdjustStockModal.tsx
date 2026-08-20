'use client';

import React, { useState, useEffect } from 'react';
import { useInventoryStore } from '@/store/useInventoryStore';

export const AdjustStockModal: React.FC = () => {
  const isAdjustModalOpen = useInventoryStore((s) => s.isAdjustModalOpen);
  const adjustingSku = useInventoryStore((s) => s.adjustingSku);
  const inventory = useInventoryStore((s) => s.inventory);
  const closeAdjustModal = useInventoryStore((s) => s.closeAdjustModal);
  const adjustStock = useInventoryStore((s) => s.adjustStock);

  const item = inventory.find((i) => i.sku === adjustingSku);

  const [wh, setWh] = useState<'lhe' | 'khi' | 'isb'>('lhe');
  const [action, setAction] = useState<'add' | 'sub' | 'set'>('add');
  const [qty, setQty] = useState(10);

  useEffect(() => {
    if (item) {
      setQty(10);
    }
  }, [adjustingSku, item]);

  if (!isAdjustModalOpen || !item) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    adjustStock(item.sku, wh, action, Number(qty) || 0);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-panel-in">
      <div className="glass-modal rounded-3xl w-full max-w-md overflow-hidden border border-slate-800 shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/80">
          <h3 className="font-extrabold text-base text-slate-100 flex items-center gap-2 font-syne">
            <span>⚙️</span>
            <span>Adjust Stock Level</span>
          </h3>
          <button
            onClick={closeAdjustModal}
            className="text-slate-400 hover:text-white text-xl font-bold p-1 rounded-lg"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs text-slate-200">
          <div>
            <label className="block font-bold text-slate-400 mb-1">Target Product</label>
            <input
              type="text"
              disabled
              value={`${item.name} (${item.sku})`}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 font-semibold cursor-not-allowed"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Warehouse</label>
              <select
                value={wh}
                onChange={(e) => setWh(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-200"
              >
                <option value="lhe">Lahore Central ({item.lhe})</option>
                <option value="khi">Karachi Hub ({item.khi})</option>
                <option value="isb">Islamabad Depot ({item.isb})</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Action</label>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-200"
              >
                <option value="add">➕ Add Quantity</option>
                <option value="sub">➖ Subtract Quantity</option>
                <option value="set">📌 Set Absolute</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Adjustment Units</label>
            <input
              type="number"
              min="1"
              required
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100 focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={closeAdjustModal}
              className="px-4 py-2 font-semibold text-slate-400 bg-slate-900 border border-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 shadow-lg shadow-indigo-500/25"
            >
              Apply Adjustment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
