'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { formatRupiah, formatTanggalSingkat } from '@/lib/format';
import { AppShell } from '@/components/AppShell';
import Swal from 'sweetalert2';
import { Trash2 } from 'lucide-react';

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
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#2a2a2a',
      confirmButtonText: 'Hapus',
      cancelButtonText: 'Batal',
      background: '#1a1a1a',
      color: '#ffffff',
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
        {/* Hero Total Saldo */}
        <section className="bg-white dark:bg-[#1a1a1a] border border-zinc-200 dark:border-[#2a2a2a] rounded-xl p-5 md:p-6">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-medium text-zinc-500 dark:text-[#888888]">
              Total Saldo Gabungan
            </span>
            <span
              className={`text-xs font-semibold font-mono tabular-nums px-2.5 py-0.5 rounded-full ${
                netMonth >= 0
                  ? 'bg-[#22c55e]/15 text-[#22c55e]'
                  : 'bg-[#ef4444]/15 text-[#ef4444]'
              }`}
            >
              Bulan ini: {netMonth >= 0 ? '+' : ''}
              {formatRupiah(netMonth)}
            </span>
          </div>

          <h1 className="text-3xl md:text-5xl font-bold tracking-tight font-mono tabular-nums text-[#0a0a0a] dark:text-[#faff69] mb-6">
            {formatRupiah(totalBalance)}
          </h1>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-200 dark:border-[#2a2a2a]">
            <div>
              <p className="text-xs text-zinc-500 dark:text-[#888888] mb-0.5">
                Masuk Bulan Ini
              </p>
              <p className="text-base md:text-lg font-bold font-mono tabular-nums text-[#22c55e]">
                {formatRupiah(monthIncome)}
              </p>
            </div>

            <div>
              <p className="text-xs text-zinc-500 dark:text-[#888888] mb-0.5">
                Keluar Bulan Ini
              </p>
              <p className="text-base md:text-lg font-bold font-mono tabular-nums text-[#ef4444]">
                {formatRupiah(monthExpense)}
              </p>
            </div>
          </div>
        </section>

        {/* Sumber Dana */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-[1.5px] text-zinc-500 dark:text-[#888888] mb-2.5">
            Sumber Dana
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 bg-white dark:bg-[#1a1a1a] border border-zinc-200 dark:border-[#2a2a2a] rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 dark:divide-[#2a2a2a]">
            {wallets.map((w) => (
              <div key={w.id} className="px-4 py-3.5">
                <p className="text-xs text-zinc-500 dark:text-[#888888] truncate mb-1">
                  {w.name}
                </p>
                <p className="text-sm font-bold font-mono tabular-nums truncate">
                  {formatRupiah(w.current_balance || 0)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Transaksi Terbaru */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-[1.5px] text-zinc-500 dark:text-[#888888] mb-2.5">
            Transaksi Terbaru
          </h2>

          <div className="bg-white dark:bg-[#1a1a1a] border border-zinc-200 dark:border-[#2a2a2a] rounded-xl divide-y divide-zinc-200 dark:divide-[#2a2a2a]">
            {loading ? (
              <p className="p-5 text-xs text-zinc-500 dark:text-[#888888] text-center">
                Memuat data...
              </p>
            ) : recentTx.length === 0 ? (
              <p className="p-6 text-xs text-zinc-500 dark:text-[#888888] text-center">
                Belum ada catatan transaksi. Tekan tombol + untuk mulai mencatat.
              </p>
            ) : (
              recentTx.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{tx.item_name}</p>
                    <p className="text-xs text-zinc-500 dark:text-[#888888] truncate">
                      {tx.categories?.name} • {tx.wallets?.name} •{' '}
                      <span className="font-mono tabular-nums">
                        {formatTanggalSingkat(tx.transaction_date)}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-sm font-semibold font-mono tabular-nums ${
                        tx.type === 'income' ? 'text-[#22c55e]' : 'text-[#ef4444]'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatRupiah(tx.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(tx.id, tx.item_name)}
                      aria-label={`Hapus ${tx.item_name}`}
                      className="p-2 rounded-lg text-zinc-400 hover:text-[#ef4444] hover:bg-zinc-100 dark:hover:bg-[#242424] transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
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
