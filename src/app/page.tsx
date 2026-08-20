'use client';

import React, { useState, useEffect } from 'react';
import { useInventoryStore } from '@/store/useInventoryStore';
import { Sidebar } from '@/components/Sidebar';
import { BentoGrid } from '@/components/BentoGrid';
import { InventoryTable } from '@/components/InventoryTable';
import { AddItemModal } from '@/components/AddItemModal';
import { AdjustStockModal } from '@/components/AdjustStockModal';
import { ToastNotification } from '@/components/ToastNotification';

export default function WarehouseDashboardPage() {
  const activePanel = useInventoryStore((s) => s.activePanel);
  const setActivePanel = useInventoryStore((s) => s.setActivePanel);
  const addToast = useInventoryStore((s) => s.addToast);
  const fetchInventory = useInventoryStore((s) => s.fetchInventory);

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Fetch initial data from API routes on mount
  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Sidebar Component */}
      <Sidebar
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main App Canvas */}
      <div className="flex-1 flex flex-col overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        {/* Glassmorphic Topbar Header */}
        <header className="h-16 bg-slate-900/80 border-b border-slate-800/80 backdrop-blur-xl flex items-center px-6 gap-4 flex-shrink-0 z-30">
          <button
            onClick={() => setIsMobileSidebarOpen(true)}
            className="md:hidden p-2 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all"
          >
            ☰
          </button>

          <h1 className="font-extrabold text-base flex-1 tracking-tight font-syne text-slate-100">
            🏭 {activePanel} — Stockra Warehouse OS
          </h1>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-xs font-semibold px-3 py-1 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-800/60">
              🟢 System & API Live
            </span>

            <div
              onClick={() => addToast('User profile settings focused 👤', 'info')}
              className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-extrabold text-xs shadow-lg shadow-indigo-500/25 border border-indigo-400/30 cursor-pointer"
            >
              ZB
            </div>
          </div>
        </header>

        {/* Dynamic Content View */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {activePanel === 'Dashboard' ? (
            <BentoGrid
              onNavigateTab={setActivePanel}
              onShowToast={addToast}
            />
          ) : activePanel === 'Inventory' ? (
            <InventoryTable />
          ) : (
            <div className="flex flex-col items-center justify-center p-14 glass-panel rounded-3xl text-center space-y-4 max-w-xl mx-auto my-12 animate-panel-in">
              <span className="text-5xl">🛠️</span>
              <h2 className="font-extrabold text-lg font-syne text-slate-100">
                {activePanel} Module
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                This full-stack module is reactive and powered by Zustand state management & Prisma API routes.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setActivePanel('Dashboard')}
                  className="px-4 py-2 text-xs font-semibold text-slate-300 bg-slate-900 border border-slate-800 rounded-xl hover:text-white"
                >
                  View Bento Dashboard
                </button>
                <button
                  onClick={() => setActivePanel('Inventory')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 shadow-lg shadow-indigo-500/25"
                >
                  View Inventory Data
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modal Components */}
      <AddItemModal />
      <AdjustStockModal />

      {/* Toast Notification Container */}
      <ToastNotification />
    </div>
  );
}
