'use client';

import React, { useState, useMemo } from 'react';
import { useInventoryStore } from '@/store/useInventoryStore';
import { InventoryItem } from '@/types/inventory';

export const InventoryTable: React.FC = () => {
  const inventory = useInventoryStore((s) => s.inventory);
  const searchQuery = useInventoryStore((s) => s.searchQuery);
  const setSearchQuery = useInventoryStore((s) => s.setSearchQuery);
  const catFilter = useInventoryStore((s) => s.catFilter);
  const setCatFilter = useInventoryStore((s) => s.setCatFilter);
  const statusFilter = useInventoryStore((s) => s.statusFilter);
  const setStatusFilter = useInventoryStore((s) => s.setStatusFilter);
  const sortField = useInventoryStore((s) => s.sortField);
  const sortAsc = useInventoryStore((s) => s.sortAsc);
  const setSort = useInventoryStore((s) => s.setSort);
  const setIsAddModalOpen = useInventoryStore((s) => s.setIsAddModalOpen);
  const openAdjustModal = useInventoryStore((s) => s.openAdjustModal);
  const deleteItem = useInventoryStore((s) => s.deleteItem);
  const bulkDelete = useInventoryStore((s) => s.bulkDelete);
  const exportCSV = useInventoryStore((s) => s.exportCSV);

  const [selectedSkus, setSelectedSkus] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Filtered & Sorted items reactively bound to Zustand state
  const filteredItems = useMemo(() => {
    return inventory
      .filter((item) => {
        const matchesSearch =
          item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCat = catFilter === 'all' || item.cat === catFilter;
        const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
        return matchesSearch && matchesCat && matchesStatus;
      })
      .sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];
        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();
        if (valA < valB) return sortAsc ? -1 : 1;
        if (valA > valB) return sortAsc ? 1 : -1;
        return 0;
      });
  }, [inventory, searchQuery, catFilter, statusFilter, sortField, sortAsc]);

  // Pagination logic
  const totalItems = filteredItems.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedItems = filteredItems.slice(startIdx, startIdx + itemsPerPage);

  // Selection handlers
  const toggleSelectItem = (sku: string) => {
    const next = new Set(selectedSkus);
    if (next.has(sku)) next.delete(sku);
    else next.add(sku);
    setSelectedSkus(next);
  };

  const toggleSelectAll = () => {
    if (selectedSkus.size === filteredItems.length && filteredItems.length > 0) {
      setSelectedSkus(new Set());
    } else {
      setSelectedSkus(new Set(filteredItems.map((i) => i.sku)));
    }
  };

  const handleDeleteSingle = (sku: string) => {
    if (confirm(`Delete SKU ${sku}?`)) {
      deleteItem(sku);
      const next = new Set(selectedSkus);
      next.delete(sku);
      setSelectedSkus(next);
    }
  };

  const handleBulkDeleteAction = () => {
    const skuArray = Array.from(selectedSkus);
    if (confirm(`Are you sure you want to delete ${skuArray.length} selected SKUs?`)) {
      bulkDelete(skuArray);
      setSelectedSkus(new Set());
    }
  };

  return (
    <div className="space-y-4 animate-panel-in">
      {/* Toolbar Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-3xl glass-panel">
        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
          <div className="relative flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="Search SKU, Product Name..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
            />
            <span className="absolute left-3 top-2.5 text-xs text-slate-500">🔍</span>
          </div>

          <select
            value={catFilter}
            onChange={(e) => {
              setCatFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="all">All Categories</option>
            <option value="Household">Household</option>
            <option value="Grain">Grain</option>
            <option value="Oil & Ghee">Oil & Ghee</option>
            <option value="Dairy">Dairy</option>
            <option value="Beverage">Beverage</option>
            <option value="Personal Care">Personal Care</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="ok">Normal (OK)</option>
            <option value="low">Reorder (Low)</option>
            <option value="out">Critical (Out)</option>
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="px-3.5 py-2 text-xs font-semibold text-slate-300 bg-slate-900 border border-slate-800 rounded-xl hover:border-indigo-500 hover:text-indigo-300 transition-all"
          >
            📥 Export CSV
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-500/25 transition-all"
          >
            ＋ Add SKU Item
          </button>
        </div>
      </div>

      {/* Floating Bulk Action Bar */}
      {selectedSkus.size > 0 && (
        <div className="flex items-center justify-between px-5 py-3.5 bg-indigo-950/90 border border-indigo-500/40 backdrop-blur-xl rounded-2xl text-xs font-semibold text-slate-100 shadow-xl shadow-indigo-950/50 animate-panel-in">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
            <span>{selectedSkus.size} SKUs selected</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleBulkDeleteAction}
              className="px-3.5 py-1.5 bg-red-600 text-white rounded-xl hover:bg-red-500 transition-all text-xs font-bold shadow-md shadow-red-900/30"
            >
              Delete Selected
            </button>
            <button
              onClick={() => setSelectedSkus(new Set())}
              className="px-3.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-300 hover:text-white text-xs font-semibold"
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      {/* Glassmorphic Data Table */}
      <div className="rounded-3xl glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-200">
            <thead className="bg-slate-900/90 border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              <tr>
                <th className="p-4 w-12 text-center">
                  <input
                    type="checkbox"
                    checked={
                      filteredItems.length > 0 &&
                      selectedSkus.size === filteredItems.length
                    }
                    onChange={toggleSelectAll}
                    className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
                  />
                </th>
                <th
                  onClick={() => setSort('name')}
                  className="p-4 cursor-pointer hover:text-indigo-400 select-none"
                >
                  Product / SKU {sortField === 'name' ? (sortAsc ? '▲' : '▼') : '↕'}
                </th>
                <th
                  onClick={() => setSort('cat')}
                  className="p-4 cursor-pointer hover:text-indigo-400 select-none"
                >
                  Category {sortField === 'cat' ? (sortAsc ? '▲' : '▼') : '↕'}
                </th>
                <th
                  onClick={() => setSort('lhe')}
                  className="p-4 cursor-pointer hover:text-indigo-400 select-none"
                >
                  LHE Stock {sortField === 'lhe' ? (sortAsc ? '▲' : '▼') : '↕'}
                </th>
                <th
                  onClick={() => setSort('khi')}
                  className="p-4 cursor-pointer hover:text-indigo-400 select-none"
                >
                  KHI Stock {sortField === 'khi' ? (sortAsc ? '▲' : '▼') : '↕'}
                </th>
                <th
                  onClick={() => setSort('isb')}
                  className="p-4 cursor-pointer hover:text-indigo-400 select-none"
                >
                  ISB Stock {sortField === 'isb' ? (sortAsc ? '▲' : '▼') : '↕'}
                </th>
                <th
                  onClick={() => setSort('reorder')}
                  className="p-4 cursor-pointer hover:text-indigo-400 select-none"
                >
                  Reorder {sortField === 'reorder' ? (sortAsc ? '▲' : '▼') : '↕'}
                </th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60">
              {paginatedItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-10 text-center text-slate-500">
                    No matching inventory items found
                  </td>
                </tr>
              ) : (
                paginatedItems.map((item) => {
                  const isChecked = selectedSkus.has(item.sku);
                  const totalStock = item.lhe + item.khi + item.isb;

                  let pillClass = 'bg-emerald-950/80 text-emerald-300 border-emerald-800/80';
                  let pillText = 'OK';
                  if (totalStock === 0) {
                    pillClass = 'bg-red-950/80 text-red-300 border-red-800/80';
                    pillText = 'Critical';
                  } else if (totalStock < item.reorder) {
                    pillClass = 'bg-amber-950/80 text-amber-300 border-amber-800/80';
                    pillText = 'Reorder';
                  }

                  return (
                    <tr
                      key={item.sku}
                      className={`hover:bg-slate-800/40 transition-all ${
                        isChecked ? 'bg-indigo-950/30' : ''
                      }`}
                    >
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelectItem(item.sku)}
                          className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
                        />
                      </td>
                      <td className="p-4 font-semibold">
                        <div className="text-slate-100">{item.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          SKU: {item.sku}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-indigo-950/80 text-indigo-300 border border-indigo-800/60">
                          {item.cat}
                        </span>
                      </td>
                      <td className="p-4 font-medium">{item.lhe}</td>
                      <td className="p-4 font-medium">{item.khi}</td>
                      <td className="p-4 font-medium">{item.isb}</td>
                      <td className="p-4 font-medium text-slate-400">{item.reorder}</td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${pillClass}`}
                        >
                          {pillText}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-1">
                        <button
                          onClick={() => openAdjustModal(item.sku)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-indigo-300 hover:bg-indigo-950/80 rounded-lg border border-indigo-800/50 transition-all"
                        >
                          Adjust
                        </button>
                        <button
                          onClick={() => handleDeleteSingle(item.sku)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-red-400 hover:bg-red-950/80 rounded-lg border border-red-800/50 transition-all"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer / Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-t border-slate-800/80 bg-slate-950/40 text-xs text-slate-400">
          <div>
            Showing {totalItems > 0 ? startIdx + 1 : 0}-
            {Math.min(startIdx + itemsPerPage, totalItems)} of {totalItems} SKUs
          </div>

          <div className="flex items-center gap-3">
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="text-xs px-2.5 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 focus:outline-none"
            >
              <option value={5}>5 per page</option>
              <option value={10}>10 per page</option>
              <option value={20}>20 per page</option>
            </select>

            <div className="flex items-center gap-1.5">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 disabled:opacity-30 disabled:cursor-not-allowed hover:border-indigo-500 text-slate-200 transition-all"
              >
                Previous
              </button>
              <span className="font-semibold text-slate-300 px-2">
                {currentPage} / {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 disabled:opacity-30 disabled:cursor-not-allowed hover:border-indigo-500 text-slate-200 transition-all"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
