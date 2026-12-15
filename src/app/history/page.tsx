'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { formatRupiah, formatTanggalSingkat } from '@/lib/format';
import { AppShell } from '@/components/AppShell';
import { Search, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';

type PeriodFilter = 'today' | 'week' | 'month' | 'year' | 'custom';

interface TransactionItem {
  id: string;
  type: 'expense' | 'income';
  item_name: string;
  amount: number;
  transaction_date: string;
  categories: { name: string } | null;
  wallets: { name: string } | null;
}

export default function HistoryPage() {
  const [period, setPeriod] = useState<PeriodFilter>('month');
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [items, setItems] = useState<TransactionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFiltered = useCallback(async () => {
    setLoading(true);
    const now = new Date();
    let fromISO = '';
    let toISO = '';

    if (period === 'today') {
      fromISO = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    } else if (period === 'week') {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      fromISO = new Date(now.getFullYear(), now.getMonth(), diff).toISOString();
    } else if (period === 'month') {
      fromISO = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    } else if (period === 'year') {
      fromISO = new Date(now.getFullYear(), 0, 1).toISOString();
    } else if (period === 'custom') {
      if (startDate) fromISO = new Date(`${startDate}T00:00:00`).toISOString();
      if (endDate) toISO = new Date(`${endDate}T23:59:59`).toISOString();
    }

    let query = supabase
      .from('transactions')
      .select('id, type, item_name, amount, transaction_date, categories(name), wallets(name)')
      .order('transaction_date', { ascending: false });

    if (fromISO) query = query.gte('transaction_date', fromISO);
    if (toISO) query = query.lte('transaction_date', toISO);
    if (search.trim()) query = query.ilike('item_name', `%${search.trim()}%`);

    const { data } = await query;
    setItems((data as unknown as TransactionItem[]) || []);
    setLoading(false);
  }, [period, search, startDate, endDate]);

  useEffect(() => {
    fetchFiltered();
  }, [fetchFiltered]);

  const handleDelete = async (id: string, name: string) => {
    const res = await Swal.fire({
      title: 'Hapus transaksi?',
      text: `"${name}" akan dihapus.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#F43F5E',
      confirmButtonText: 'Hapus',
      cancelButtonText: 'Batal',
      background: '#18181B',
      color: '#FAFAFA',
    });
    if (res.isConfirmed) {
      await supabase.from('transactions').delete().eq('id', id);
      fetchFiltered();
    }
  };

  const totalOut = items
    .filter((i) => i.type === 'expense')
    .reduce((a, b) => a + Number(b.amount), 0);
  const totalIn = items
    .filter((i) => i.type === 'income')
    .reduce((a, b) => a + Number(b.amount), 0);

  const tabs: { id: PeriodFilter; label: string }[] = [
    { id: 'today', label: 'Hari Ini' },
    { id: 'week', label: 'Minggu Ini' },
    { id: 'month', label: 'Bulan Ini' },
    { id: 'year', label: 'Tahun Ini' },
    { id: 'custom', label: 'Tanggal' },
  ];

  return (
    <AppShell onTransactionAdded={fetchFiltered}>
      <div className="space-y-4">
        <h1 className="text-lg font-bold">Riwayat & Filter</h1>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari item (misal: bensin, kopi, listrik)..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.08] rounded-xl focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setPeriod(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                period === t.id
                  ? 'bg-zinc-900 text-white dark:bg-emerald-500 dark:text-zinc-950'
                  : 'bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.08] text-zinc-500'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Custom Date Range */}
        {period === 'custom' && (
          <div className="grid grid-cols-2 gap-2.5 bg-white dark:bg-[#121215] p-3 rounded-xl border border-zinc-200 dark:border-white/[0.08]">
            <div>
              <label className="block text-[11px] text-zinc-500 mb-1">Dari Tanggal</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-zinc-50 dark:bg-[#18181B] border border-zinc-200 dark:border-white/10 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-500 mb-1">Sampai Tanggal</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-zinc-50 dark:bg-[#18181B] border border-zinc-200 dark:border-white/10 rounded-lg"
              />
            </div>
          </div>
        )}

        {/* Ringkasan Hasil Filter */}
        <div className="grid grid-cols-2 gap-3 bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.08] rounded-xl p-3.5">
          <div>
            <p className="text-[11px] text-zinc-500">Pemasukan Terfilter</p>
            <p className="text-sm font-bold tabular-nums text-emerald-500">
              {formatRupiah(totalIn)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-zinc-500">Pengeluaran Terfilter</p>
            <p className="text-sm font-bold tabular-nums text-rose-500">
              {formatRupiah(totalOut)}
            </p>
          </div>
        </div>

        {/* Daftar Hasil */}
        <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.08] rounded-2xl divide-y divide-zinc-100 dark:divide-white/[0.06]">
          {loading ? (
            <p className="p-5 text-xs text-zinc-500 text-center">Mencari data...</p>
          ) : items.length === 0 ? (
            <p className="p-6 text-xs text-zinc-500 text-center">
              Tidak ada transaksi pada periode atau kata kunci ini.
            </p>
          ) : (
            items.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{tx.item_name}</p>
                  <p className="text-[11px] text-zinc-500 truncate">
                    {tx.categories?.name} • {tx.wallets?.name} •{' '}
                    <span className="tabular-nums">{formatTanggalSingkat(tx.transaction_date)}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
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
                    className="p-1.5 text-zinc-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
