'use client';

import React, { useState } from 'react';

interface BentoGridProps {
  onNavigateTab: (tabId: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warn' | 'error') => void;
}

export const BentoGrid: React.FC<BentoGridProps> = ({
  onNavigateTab,
  onShowToast,
}) => {
  const [chartTimeframe, setChartTimeframe] = useState<'week' | 'month' | 'year'>('week');
  const [isComparing, setIsComparing] = useState(false);

  const kpis = [
    {
      title: 'Total Stock Value',
      value: 'AED 1,482,900',
      change: '+12.4%',
      isPositive: true,
      icon: '💎',
      color: 'from-indigo-500/20 to-purple-500/10 border-indigo-500/30',
    },
    {
      title: 'Low Stock Alerts',
      value: '4 Items Exceeded',
      change: 'Action Required',
      isPositive: false,
      icon: '⚠️',
      color: 'from-amber-500/20 to-orange-500/10 border-amber-500/30',
    },
    {
      title: 'Active Suppliers',
      value: '28 Connected',
      change: '100% Verified',
      isPositive: true,
      icon: '🏢',
      color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30',
    },
    {
      title: 'Fulfillment Orders',
      value: '142 Dispatched',
      change: '+8.7% vs last week',
      isPositive: true,
      icon: '🚚',
      color: 'from-blue-500/20 to-cyan-500/10 border-blue-500/30',
    },
  ];

  const actionCards = [
    {
      emoji: '⚠️',
      pill: 'Reorder',
      pillColor: 'bg-amber-950/80 text-amber-300 border-amber-800/60',
      value: '4 SKUs',
      label: 'Low stock thresholds triggered. Auto-PO ready.',
      tab: 'Inventory',
    },
    {
      emoji: '🚨',
      pill: 'Urgent',
      pillColor: 'bg-red-950/80 text-red-300 border-red-800/60',
      value: '7 Items',
      label: 'Expiring within 3 days in Karachi Hub.',
      tab: 'Inventory',
    },
    {
      emoji: '⏸',
      pill: 'Hold',
      pillColor: 'bg-orange-950/80 text-orange-300 border-orange-800/60',
      value: '2 Bills',
      label: 'Suspended terminal receipts waiting for checkout.',
      tab: 'QuickInvoice',
    },
    {
      emoji: '💸',
      pill: 'Payouts',
      pillColor: 'bg-blue-950/80 text-blue-300 border-blue-800/60',
      value: '3 Pending',
      label: 'Supplier payments overdue. NTN compliance checked.',
      tab: 'Suppliers',
    },
  ];

  const chartBars = [
    { day: 'Mon', height: '65%', value: 'AED 184K' },
    { day: 'Tue', height: '45%', value: 'AED 120K' },
    { day: 'Wed', height: '85%', value: 'AED 240K' },
    { day: 'Thu', height: '60%', value: 'AED 175K' },
    { day: 'Fri', height: '95%', value: 'AED 290K' },
    { day: 'Sat', height: '70%', value: 'AED 210K' },
    { day: 'Sun', height: '40%', value: 'AED 110K' },
  ];

  return (
    <div className="space-y-6 animate-panel-in">
      {/* Quick Actions Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => onNavigateTab('Inventory')}
          className="flex items-center justify-center gap-2 p-3 rounded-2xl glass-panel-interactive text-xs font-bold text-slate-100"
        >
          <span>➕</span> Add Product SKU
        </button>
        <button
          onClick={() => onNavigateTab('QuickInvoice')}
          className="flex items-center justify-center gap-2 p-3 rounded-2xl glass-panel-interactive text-xs font-bold text-slate-100"
        >
          <span>🛒</span> Open Quick Invoice
        </button>
        <button
          onClick={() => onNavigateTab('Suppliers')}
          className="flex items-center justify-center gap-2 p-3 rounded-2xl glass-panel-interactive text-xs font-bold text-slate-100"
        >
          <span>🏢</span> Add Supplier
        </button>
        <button
          onClick={() => onShowToast('Store Expense of AED 4,500 recorded! 💸', 'success')}
          className="flex items-center justify-center gap-2 p-3 rounded-2xl glass-panel-interactive text-xs font-bold text-slate-100"
        >
          <span>💸</span> Record Expense
        </button>
      </div>

      {/* Bento Top Row: KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.title}
            className={`p-5 rounded-2xl bg-gradient-to-br ${kpi.color} glass-panel-interactive flex flex-col justify-between space-y-3`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {kpi.title}
              </span>
              <span className="text-xl p-2 rounded-xl bg-slate-900/60 border border-slate-800">
                {kpi.icon}
              </span>
            </div>
            <div>
              <div className="text-xl font-extrabold text-slate-100 font-syne tracking-tight">
                {kpi.value}
              </div>
              <div
                className={`text-[11px] font-semibold mt-1 ${
                  kpi.isPositive ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {kpi.change}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bento Middle Row: Action Center + Revenue Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Action Center Widget (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-3xl glass-panel space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="font-extrabold text-sm text-slate-100 flex items-center gap-2 font-syne">
              <span>⚡</span> Today's Action Center
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-950/80 text-indigo-300 border border-indigo-800">
              Live Feed
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {actionCards.map((card) => (
              <div
                key={card.label}
                onClick={() => onNavigateTab(card.tab)}
                className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/40 cursor-pointer transition-all hover:scale-[1.02] flex flex-col justify-between space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg">{card.emoji}</span>
                  <span
                    className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${card.pillColor}`}
                  >
                    {card.pill}
                  </span>
                </div>
                <div className="font-extrabold text-base text-slate-100 font-syne">
                  {card.value}
                </div>
                <div className="text-[11px] text-slate-400 line-clamp-2 leading-snug">
                  {card.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bar Chart Widget (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-3xl glass-panel space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
            <div>
              <h3 className="font-extrabold text-sm text-slate-100 font-syne">
                📈 Stock Movement & Revenue Analytics
              </h3>
              <p className="text-[11px] text-slate-400">
                Weekly dispatch volume vs historical benchmark
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-1.5 text-xs text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isComparing}
                  onChange={(e) => {
                    setIsComparing(e.target.checked);
                    onShowToast(
                      e.target.checked
                        ? 'Comparison mode enabled 📈'
                        : 'Comparison mode disabled',
                      'info'
                    );
                  }}
                  className="rounded border-slate-700 bg-slate-900 text-indigo-600"
                />
                <span>Compare</span>
              </label>

              <select
                value={chartTimeframe}
                onChange={(e) => {
                  setChartTimeframe(e.target.value as any);
                  onShowToast(`Analytics timeframe set to ${e.target.value}`, 'info');
                }}
                className="text-xs px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>
            </div>
          </div>

          {/* Chart Display */}
          <div className="h-44 flex items-end justify-between gap-3 pt-6 px-2">
            {chartBars.map((bar) => (
              <div
                key={bar.day}
                className="flex-1 flex flex-col items-center gap-2 h-full justify-end group relative"
              >
                {/* Tooltip */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 px-2 py-1 bg-slate-900 border border-slate-700 rounded-lg text-[10px] font-bold text-indigo-300 pointer-events-none whitespace-nowrap shadow-lg z-10">
                  {bar.day}: {bar.value}
                </div>

                <div className="w-full bg-slate-800/50 rounded-t-xl overflow-hidden h-full flex items-end relative">
                  <div
                    style={{ height: bar.height }}
                    className="w-full bg-gradient-to-t from-indigo-600 to-purple-500 rounded-t-xl group-hover:brightness-125 transition-all duration-300"
                  />
                  {isComparing && (
                    <div
                      style={{ bottom: '50%' }}
                      className="absolute left-1/2 -translate-x-1/2 w-2 h-2 rounded-full border-2 border-amber-400 bg-amber-950"
                    />
                  )}
                </div>
                <span className="text-[11px] font-bold text-slate-400">
                  {bar.day}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
