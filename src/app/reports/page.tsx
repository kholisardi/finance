'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { formatRupiah } from '@/lib/format';
import { AppShell } from '@/components/AppShell';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CategoryBreakdown {
  name: string;
  color: string;
  total: number;
  percentage: number;
}

export default function ReportsPage() {
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [incomeTotal, setIncomeTotal] = useState(0);
  const [expenseTotal, setExpenseTotal] = useState(0);
  const [breakdown, setBreakdown] = useState<CategoryBreakdown[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReport = useCallback(async () => {
    setLoading(true);
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const start = new Date(year, month, 1).toISOString();
    const end = new Date(year, month + 1, 0, 23, 59, 59).toISOString();

    const { data } = await supabase
      .from('transactions')
      .select('type, amount, categories(name, color)')
      .gte('transaction_date', start)
      .lte('transaction_date', end);

    let inc = 0;
    let exp = 0;
    const map: Record<string, { name: string; color: string; total: number }> = {};

    (data || []).forEach((row: unknown) => {
      const item = row as {
        type: 'income' | 'expense';
        amount: number;
        categories: { name: string; color: string } | null;
      };
      const amt = Number(item.amount);
      if (item.type === 'income') {
        inc += amt;
      } else {
        exp += amt;
        const catName = item.categories?.name || 'Lain-lain';
        const catColor = item.categories?.color || '#f43f5e';
        if (!map[catName]) {
          map[catName] = { name: catName, color: catColor, total: 0 };
        }
        map[catName].total += amt;
      }
    });

    const sorted = Object.values(map)
      .sort((a, b) => b.total - a.total)
      .map((c) => ({
        ...c,
        percentage: exp > 0 ? Math.round((c.total / exp) * 100) : 0,
      }));

    setIncomeTotal(inc);
    setExpenseTotal(exp);
    setBreakdown(sorted);
    setLoading(false);
  }, [selectedDate]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const changeMonth = (offset: number) => {
    setSelectedDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
  };

  const monthLabel = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(selectedDate);

  const surplus = incomeTotal - expenseTotal;

  return (
    <AppShell onTransactionAdded={loadReport}>
      <div className="space-y-5">
        {/* Month Switcher */}
        <div className="flex items-center justify-between bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.08] rounded-2xl px-4 py-3">
          <button
            onClick={() => changeMonth(-1)}
            className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/10"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h1 className="text-sm font-bold">{monthLabel}</h1>
          <button
            onClick={() => changeMonth(1)}
            className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/10"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.08] rounded-xl p-3">
            <p className="text-[11px] text-zinc-500 mb-1">Uang Masuk</p>
            <p className="text-xs md:text-sm font-bold tabular-nums text-emerald-500">
              {formatRupiah(incomeTotal)}
            </p>
          </div>
          <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.08] rounded-xl p-3">
            <p className="text-[11px] text-zinc-500 mb-1">Uang Keluar</p>
            <p className="text-xs md:text-sm font-bold tabular-nums text-rose-500">
              {formatRupiah(expenseTotal)}
            </p>
          </div>
          <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.08] rounded-xl p-3">
            <p className="text-[11px] text-zinc-500 mb-1">Selisih</p>
            <p
              className={`text-xs md:text-sm font-bold tabular-nums ${
                surplus >= 0 ? 'text-emerald-500' : 'text-rose-500'
              }`}
            >
              {surplus >= 0 ? '+' : ''}
              {formatRupiah(surplus)}
            </p>
          </div>
        </div>

        {/* Breakdown Kategori Pengeluaran */}
        <section className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-4">
            Rincian Pengeluaran per Kategori
          </h2>

          {loading ? (
            <p className="text-xs text-zinc-500 text-center py-4">Menghitung laporan...</p>
          ) : breakdown.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-4">
              Belum ada data pengeluaran di bulan {monthLabel}.
            </p>
          ) : (
            <div className="space-y-4">
              {breakdown.map((item) => (
                <div key={item.name}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium">{item.name}</span>
                    <span className="tabular-nums font-semibold">
                      {formatRupiah(item.total)}{' '}
                      <span className="text-zinc-400 font-normal">({item.percentage}%)</span>
                    </span>
                  </div>
                  <div className="w-full h-2 bg-zinc-100 dark:bg-white/[0.06] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${item.percentage}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
