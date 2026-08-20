'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
      } else if (data.session) {
        router.push('/');
        router.refresh();
      } else {
        setErrorMsg('Authentication failed. Please check credentials.');
        setLoading(false);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred.');
      setLoading(false);
    }
  };

  const setQuickDemoRole = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Container Bento Layout */}
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left Column: Bento Showcase (7 cols) */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="lg:col-span-7 space-y-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-indigo-500/30">
              S
            </div>
            <div>
              <h1 className="font-extrabold text-2xl font-syne tracking-tight text-slate-100">
                Stockra OS
              </h1>
              <p className="text-xs text-indigo-400 font-semibold tracking-wider uppercase">
                Enterprise Warehouse Management
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl sm:text-4xl font-extrabold font-syne tracking-tight leading-tight text-slate-100">
              Real-Time Multi-Hub Supply Chain Operations
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed max-w-lg">
              Secure, high-contrast terminal access for Lahore, Karachi, and Islamabad distribution hubs with transactional Prisma audit logging and Supabase Row Level Security.
            </p>
          </div>

          {/* Bento Feature Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl space-y-2">
              <span className="text-xl">🏭</span>
              <div className="font-bold text-xs text-slate-200">3 Hub Integration</div>
              <div className="text-[11px] text-slate-400">LHE, KHI, and ISB stock synchronization</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl space-y-2">
              <span className="text-xl">🛡️</span>
              <div className="font-bold text-xs text-slate-200">PostgreSQL RLS</div>
              <div className="text-[11px] text-slate-400">Enforced Role-Based Access Control</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl space-y-2">
              <span className="text-xl">⚡</span>
              <div className="font-bold text-xs text-slate-200">Transactional POs</div>
              <div className="text-[11px] text-slate-400">Atomic StockMovement audit logs</div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-800/80 font-semibold text-[11px]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Supabase Auth Active
            </span>
            <span>· All systems online</span>
          </div>
        </motion.div>

        {/* Right Column: Glassmorphic Auth Form (5 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="lg:col-span-5"
        >
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/80 border border-slate-800/90 backdrop-blur-xl shadow-2xl shadow-indigo-950/50 space-y-6">
            <div>
              <h3 className="font-extrabold text-xl font-syne text-slate-100">
                Terminal Clearance Login
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Enter authorized credentials to unlock terminal access
              </p>
            </div>

            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="p-3 rounded-xl bg-red-950/90 border border-red-800 text-red-200 text-xs font-medium flex items-center gap-2"
              >
                <span>🚨</span>
                <span>{errorMsg}</span>
              </motion.div>
            )}

            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="admin@stockra.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all font-medium"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-bold text-slate-300">Password *</label>
                  <span className="text-[11px] text-indigo-400 hover:underline cursor-pointer">
                    Forgot password?
                  </span>
                </div>
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all font-medium"
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 font-bold text-sm text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Terminal</span>
                    <span>→</span>
                  </>
                )}
              </motion.button>
            </form>

            {/* Quick Demo Credentials */}
            <div className="pt-4 border-t border-slate-800/80 space-y-2">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Quick Test Credentials
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setQuickDemoRole('admin@stockra.com', 'stockra123')}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-semibold text-indigo-300 hover:border-indigo-500 transition-all text-left"
                >
                  👑 Admin Owner
                </button>
                <button
                  type="button"
                  onClick={() => setQuickDemoRole('manager@stockra.com', 'stockra123')}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-semibold text-slate-300 hover:border-indigo-500 transition-all text-left"
                >
                  💼 Store Manager
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
