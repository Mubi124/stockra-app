'use client';

import React, { useState } from 'react';
import { useInventoryStore } from '@/store/useInventoryStore';

export const AddItemModal: React.FC = () => {
  const isAddModalOpen = useInventoryStore((s) => s.isAddModalOpen);
  const setIsAddModalOpen = useInventoryStore((s) => s.setIsAddModalOpen);
  const addItem = useInventoryStore((s) => s.addItem);

  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [cat, setCat] = useState('Household');
  const [lhe, setLhe] = useState(0);
  const [khi, setKhi] = useState(0);
  const [isb, setIsb] = useState(0);
  const [reorder, setReorder] = useState(100);

  if (!isAddModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sku.trim() || !name.trim()) return;

    const total = lhe + khi + isb;
    let status: 'ok' | 'low' | 'out' = 'ok';
    if (total === 0) status = 'out';
    else if (total < reorder) status = 'low';

    addItem({
      sku: sku.trim(),
      name: name.trim(),
      cat,
      lhe: Number(lhe) || 0,
      khi: Number(khi) || 0,
      isb: Number(isb) || 0,
      reorder: Number(reorder) || 100,
      status,
    });

    // Reset fields & close
    setSku('');
    setName('');
    setLhe(0);
    setKhi(0);
    setIsb(0);
    setReorder(100);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-panel-in">
      <div className="glass-modal rounded-3xl w-full max-w-lg overflow-hidden border border-slate-800 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/80">
          <h3 className="font-extrabold text-base text-slate-100 flex items-center gap-2 font-syne">
            <span>📦</span>
            <span>＋ Add New Product SKU</span>
          </h3>
          <button
            onClick={() => setIsAddModalOpen(false)}
            className="text-slate-400 hover:text-white text-xl font-bold leading-none p-1 rounded-lg hover:bg-slate-800 transition-all"
          >
            ×
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs text-slate-200">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-300 mb-1.5">SKU Code *</label>
              <input
                type="text"
                required
                placeholder="e.g. HH-SX-1KG"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1.5">Category</label>
              <select
                value={cat}
                onChange={(e) => setCat(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="Household">Household</option>
                <option value="Grain">Grain</option>
                <option value="Oil & Ghee">Oil & Ghee</option>
                <option value="Dairy">Dairy</option>
                <option value="Beverage">Beverage</option>
                <option value="Personal Care">Personal Care</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1.5">Product Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Surf Excel 1kg Powder"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-300 mb-1.5">LHE Stock</label>
              <input
                type="number"
                min="0"
                value={lhe}
                onChange={(e) => setLhe(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100 focus:outline-none focus:border-indigo-500 transition-all"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-300 mb-1.5">KHI Stock</label>
              <input
                type="number"
                min="0"
                value={khi}
                onChange={(e) => setKhi(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100 focus:outline-none focus:border-indigo-500 transition-all"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-300 mb-1.5">ISB Stock</label>
              <input
                type="number"
                min="0"
                value={isb}
                onChange={(e) => setIsb(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100 focus:outline-none focus:border-indigo-500 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1.5">
              Reorder Point Threshold
            </label>
            <input
              type="number"
              min="1"
              value={reorder}
              onChange={(e) => setReorder(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100 focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2.5 font-semibold text-slate-400 bg-slate-900 border border-slate-800 hover:text-white rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl shadow-lg shadow-indigo-500/25 transition-all"
            >
              Save Product SKU
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
