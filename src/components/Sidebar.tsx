'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useInventoryStore } from '@/store/useInventoryStore';
import { createClient } from '@/lib/supabase/client';
import { UserRole } from '@/types/inventory';

interface SidebarProps {
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const router = useRouter();
  const supabase = createClient();

  const activePanel = useInventoryStore((s) => s.activePanel);
  const setActivePanel = useInventoryStore((s) => s.setActivePanel);
  const activeRole = useInventoryStore((s) => s.activeRole);
  const setActiveRole = useInventoryStore((s) => s.setActiveRole);
  const addToast = useInventoryStore((s) => s.addToast);

  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Fetch actual authenticated user session on mount
  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserEmail(user.email || null);
        const roleFromMetadata = (user.user_metadata?.role || 'Admin') as UserRole;
        setActiveRole(roleFromMetadata);
      }
    }
    loadUser();
  }, [supabase, setActiveRole]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    addToast('Signed out of terminal', 'info');
    router.push('/auth/login');
    router.refresh();
  };

  const navSections = [
    {
      title: 'Warehouse',
      items: [
        { id: 'Dashboard', label: 'Dashboard Overview', icon: '📊' },
        { id: 'QuickInvoice', label: 'Quick Invoice', icon: '🧾' },
        { id: 'Warehouses', label: 'Warehouses', icon: '🏭', badge: '3' },
        { id: 'Inventory', label: 'Inventory Data', icon: '📦', badge: '18' },
        { id: 'ProductsSKUs', label: 'Products / SKUs', icon: '🏷️' },
      ],
    },
    {
      title: 'B2B & Ledger',
      items: [
        { id: 'B2BInvoices', label: 'B2B Invoices', icon: '📜' },
        { id: 'PartyLedger', label: 'Party Ledger', icon: '👥', badge: '₨ 820K' },
      ],
    },
    {
      title: 'Procurement',
      items: [
        { id: 'PurchaseOrders', label: 'Purchase Orders', icon: '📋', badge: '6' },
        { id: 'StockTransfers', label: 'Stock Transfers', icon: '🚚', badge: '3' },
        { id: 'Suppliers', label: 'Suppliers Catalog', icon: '🏢' },
      ],
    },
    {
      title: 'Analytics & Reports',
      items: [
        { id: 'Analytics', label: 'Analytics', icon: '📈' },
        { id: 'FBRReports', label: 'FBR Reports', icon: '📄' },
      ],
    },
    {
      title: 'System',
      items: [{ id: 'Settings', label: 'Settings', icon: '⚙️' }],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-40 md:hidden transition-opacity"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`w-64 bg-slate-900/80 border-r border-slate-800/80 backdrop-blur-xl flex flex-col flex-shrink-0 transition-all duration-300 z-50 ${
          isMobileOpen ? 'fixed inset-y-0 left-0 shadow-2xl shadow-indigo-950/50' : 'hidden md:flex'
        }`}
      >
        {/* Logo Header */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-800/80">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-extrabold text-sm shadow-lg shadow-indigo-500/25">
            S
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-base text-slate-100 tracking-tight font-syne">
              Stockra
            </span>
            <span className="text-[10px] text-indigo-400 font-semibold tracking-wider uppercase">
              Warehouse OS v2.0
            </span>
          </div>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navSections.map((section) => (
            <div key={section.title}>
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 mb-2">
                {section.title}
              </div>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const isActive = activePanel === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActivePanel(item.id);
                        if (onCloseMobile) onCloseMobile();
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group relative ${
                        isActive
                          ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold shadow-lg shadow-indigo-500/25 border border-indigo-400/30'
                          : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 hover:border hover:border-slate-700/50'
                      }`}
                    >
                      <span className="text-base group-hover:scale-110 transition-transform">
                        {item.icon}
                      </span>
                      <span className="flex-1 text-left truncate">{item.label}</span>
                      {item.badge && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-indigo-950/80 text-indigo-300 border border-indigo-800/60'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* User Role Clearance Display */}
          <div className="border-t border-slate-800/80 pt-4 px-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
              Terminal Clearance Role
            </label>
            <div className="relative">
              <select
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value as UserRole)}
                className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer appearance-none"
              >
                <option value="Admin">👑 Admin / Owner</option>
                <option value="Cashier">💵 Cashier Terminal</option>
                <option value="Warehouse">📦 Warehouse Staff</option>
                <option value="Manager">💼 Store Manager</option>
              </select>
              <span className="absolute right-3 top-2.5 text-xs text-slate-500 pointer-events-none">
                ▼
              </span>
            </div>
          </div>
        </div>

        {/* Sidebar Footer with Authenticated User Profile */}
        <div className="p-3 border-t border-slate-800/80 space-y-2 bg-slate-950/40">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 flex items-center justify-center text-sm font-bold">
              {userEmail ? userEmail.charAt(0).toUpperCase() : 'ZB'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-200 truncate">
                {userEmail || 'Zubair Brothers'}
              </div>
              <div className="text-[10px] text-indigo-400 font-medium truncate">
                Clearance: {activeRole}
              </div>
            </div>
          </div>

          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-red-400 hover:bg-red-950/30 hover:border hover:border-red-900/40 transition-all"
          >
            <span>🚪</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
