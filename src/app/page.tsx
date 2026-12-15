'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { formatRupiah, formatTanggalSingkat } from '@/lib/format';
import { AppShell } from '@/components/AppShell';
import Swal from 'sweetalert2';
import { ArrowDownLeft, ArrowUpRight, Trash2, Wallet } from 'lucide-react';

interface WalletItem {
  id: string;
  name: string;
  initial_balance: number;
  color: string;
  current_balance?: number;
}

interface TransactionItem {
  id: string;
  type: 'expense' | 'income';
  item_name: string;
  amount: number;
  transaction_date: string;
  wallet_id: string;
  categories: { name: string; color: string } | null;
  wallets: { name: string } | null;
}

export default function DashboardPage() {
  const [wallets, setWallets] = useState<WalletItem[]>([]);
  const [recentTx, setRecentTx] = useState<TransactionItem[]>([]);
  const [monthIncome, setMonthIncome] = useState(0);
  const [monthExpense, setMonthExpense] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    const [{ data: walletRows }, { data: allTxForBalance }, { data: latestTx }] =
      await Promise.all([
        supabase.from('wallets').select('*').order('created_at'),
        supabase.from('transactions').select('wallet_id, type, amount, transaction_date'),
        supabase
          .from('transactions')
          .select('id, type, item_name, amount, transaction_date, wallet_id, categories(name, color), wallets(name)')
          .order('transaction_date', { ascending: false })
          .limit(12),
      ]);

    // Hitung saldo masing-masing dompet & total bulan ini
    let mInc = 0;
    let mExp = 0;
    const balanceMap: Record<string, number> = {};

    (allTxForBalance || []).forEach((t) => {
      const delta = t.type === 'income' ? Number(t.amount) : -Number(t.amount);
      balanceMap[t.wallet_id] = (balanceMap[t.wallet_id] || 0) + delta;

      if (t.transaction_date >= startOfMonth) {
        if (t.type === 'income') mInc += Number(t.amount);
        else mExp += Number(t.amount);
      }
    });

    const computedWallets = (walletRows || []).map((w) => ({
      ...w,
      current_balance: Number(w.initial_balance) + (balanceMap[w.id] || 0),
    }));

    setWallets(computedWallets);
    setMonthIncome(mInc);
    setMonthExpense(mExp);
    setRecentTx((latestTx as unknown as TransactionItem[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleDelete = async (id: string, name: string) => {
    const confirm = await Swal.fire({
      title: 'Hapus transaksi?',
      text: `"${name}" akan dihapus permanen.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#F43F5E',
      cancelButtonColor: '#3F3F46',
      confirmButtonText: 'Hapus',
      cancelButtonText: 'Batal',
      background: '#18181B',
      color: '#FAFAFA',
    });

    if (confirm.isConfirmed) {
      await supabase.from('transactions').delete().eq('id', id);
      loadDashboard();
    }
  };

  const totalBalance = wallets.reduce((acc, w) => acc + (w.current_balance || 0), 0);
  const netMonth = monthIncome - monthExpense;

  return (
    <AppShell onTransactionAdded={loadDashboard}>
      <div className="space-y-6">
        {/* Total Saldo & Ringkasan Bulan Ini */}
        <section className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Total Saldo Gabungan
            </span>
            <span
              className={`text-xs font-semibold tabular-nums px-2 py-0.5 rounded-full ${
                netMonth >= 0
                  ? 'bg-emerald-500/10 text-emerald-500'
                  : 'bg-rose-500/10 text-rose-500'
              }`}
            >
              Bulan ini: {netMonth >= 0 ? '+' : ''}
              {formatRupiah(netMonth)}
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight tabular-nums mb-5">
            {formatRupiah(totalBalance)}
          </h1>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-zinc-100 dark:border-white/[0.06]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <ArrowDownLeft className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Masuk Bulan Ini</p>
                <p className="text-sm font-bold tabular-nums text-emerald-500">
                  {formatRupiah(monthIncome)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Keluar Bulan Ini</p>
                <p className="text-sm font-bold tabular-nums text-rose-500">
                  {formatRupiah(monthExpense)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Daftar Dompet / Sumber Dana */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2.5">
            Sumber Dana
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {wallets.map((w) => (
              <div
                key={w.id}
                className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.08] rounded-xl p-3"
              >
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Wallet className="w-3.5 h-3.5 text-zinc-400" />
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
                    {w.name}
                  </span>
                </div>
                <p className="text-xs md:text-sm font-bold tabular-nums truncate">
                  {formatRupiah(w.current_balance || 0)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Transaksi Terakhir */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Transaksi Terbaru
            </h2>
          </div>

          <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.08] rounded-2xl divide-y divide-zinc-100 dark:divide-white/[0.06]">
            {loading ? (
              <p className="p-5 text-xs text-zinc-500 text-center">Memuat data...</p>
            ) : recentTx.length === 0 ? (
              <p className="p-6 text-xs text-zinc-500 text-center">
                Belum ada catatan transaksi. Tekan tombol + untuk mulai mencatat.
              </p>
            ) : (
              recentTx.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{tx.item_name}</p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      {tx.categories?.name} • {tx.wallets?.name} •{' '}
                      <span className="tabular-nums">{formatTanggalSingkat(tx.transaction_date)}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        tx.type === 'income' ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatRupiah(tx.amount)}
                    </span>
                    <button
                      onClick={() => handleDelete(tx.id, tx.item_name)}
                      aria-label="Hapus"
                      className="p-1.5 text-zinc-400 hover:text-rose-500 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
