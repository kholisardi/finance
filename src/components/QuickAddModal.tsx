'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Swal from 'sweetalert2';
import { X, Plus } from 'lucide-react';

interface Wallet {
  id: string;
  name: string;
}

interface Category {
  id: string;
  name: string;
  type: 'expense' | 'income';
}

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

function getLocalDateTimeString() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

export function QuickAddModal({ isOpen, onClose, onSuccess }: QuickAddModalProps) {
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [itemName, setItemName] = useState('');
  const [rawAmount, setRawAmount] = useState('');
  const [walletId, setWalletId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [transactionDate, setTransactionDate] = useState(getLocalDateTimeString());
  const [notes, setNotes] = useState('');

  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTransactionDate(getLocalDateTimeString());
      fetchOptions();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const fetchOptions = async () => {
    const [{ data: wData }, { data: cData }] = await Promise.all([
      supabase.from('wallets').select('id, name').order('created_at'),
      supabase.from('categories').select('id, name, type').order('created_at'),
    ]);

    if (wData && wData.length > 0) {
      setWallets(wData);
      if (!walletId) setWalletId(wData[0].id);
    }
    if (cData) {
      setCategories(cData as Category[]);
    }
  };

  const filteredCategories = categories.filter((c) => c.type === type);

  useEffect(() => {
    if (filteredCategories.length > 0) {
      const stillValid = filteredCategories.some((c) => c.id === categoryId);
      if (!stillValid) setCategoryId(filteredCategories[0].id);
    } else {
      setCategoryId('');
    }
  }, [type, categories]);

  const handleAmountChange = (val: string) => {
    const digits = val.replace(/\D/g, '');
    setRawAmount(digits);
  };

  const formattedDisplayAmount = rawAmount
    ? Number(rawAmount).toLocaleString('id-ID')
    : '';

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    const { data: userData } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('categories')
      .insert([{ user_id: userData.user?.id, name: newCategoryName.trim(), type }])
      .select('id, name, type')
      .single();

    if (error) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal',
        text: error.message,
        background: '#1a1a1a',
        color: '#ffffff',
      });
      return;
    }

    if (data) {
      setCategories((prev) => [...prev, data as Category]);
      setCategoryId(data.id);
      setNewCategoryName('');
      setAddingCategory(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(rawAmount);

    if (!itemName.trim() || numericAmount <= 0 || !walletId || !categoryId) {
      Swal.fire({
        icon: 'warning',
        title: 'Data Belum Lengkap',
        text: 'Pastikan nominal, nama item, sumber dana, dan kategori terisi.',
        background: '#1a1a1a',
        color: '#ffffff',
      });
      return;
    }

    setSaving(true);
    const { data: userData } = await supabase.auth.getUser();

    const { error } = await supabase.from('transactions').insert([
      {
        user_id: userData.user?.id,
        type,
        item_name: itemName.trim(),
        amount: numericAmount,
        wallet_id: walletId,
        category_id: categoryId,
        transaction_date: new Date(transactionDate).toISOString(),
        notes: notes.trim() || null,
      },
    ]);

    setSaving(false);

    if (error) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menyimpan',
        text: error.message,
        background: '#1a1a1a',
        color: '#ffffff',
      });
      return;
    }

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Transaksi tercatat',
      showConfirmButton: false,
      timer: 1800,
      background: '#1a1a1a',
      color: '#ffffff',
    });

    setItemName('');
    setRawAmount('');
    setNotes('');
    onSuccess();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/75 p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-add-title"
    >
      <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white dark:bg-[#121212] border-t md:border border-zinc-200 dark:border-[#2a2a2a] rounded-t-2xl md:rounded-xl p-5 pb-8 md:pb-5">
        <div className="flex items-center justify-between mb-4">
          <h2 id="quick-add-title" className="text-base font-bold tracking-tight">
            Catat Transaksi
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="p-2 rounded-lg text-zinc-500 dark:text-[#888888] hover:bg-zinc-100 dark:hover:bg-[#1a1a1a] hover:text-[#0a0a0a] dark:hover:text-white transition"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Toggle Pengeluaran / Pemasukan */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-zinc-100 dark:bg-[#1a1a1a] border border-zinc-200 dark:border-[#2a2a2a] rounded-lg mb-4">
          <button
            type="button"
            onClick={() => setType('expense')}
            className={`py-2 text-xs font-semibold rounded-md transition ${
              type === 'expense'
                ? 'bg-[#ef4444] text-white'
                : 'text-zinc-600 dark:text-[#888888]'
            }`}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => setType('income')}
            className={`py-2 text-xs font-semibold rounded-md transition ${
              type === 'income'
                ? 'bg-[#22c55e] text-[#0a0a0a]'
                : 'text-zinc-600 dark:text-[#888888]'
            }`}
          >
            Pemasukan
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          <div>
            <label
              htmlFor="tx-amount"
              className="block text-xs font-medium text-zinc-600 dark:text-[#888888] mb-1"
            >
              Nominal (Rp)
            </label>
            <input
              id="tx-amount"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              required
              autoFocus
              value={formattedDisplayAmount}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="0"
              className="w-full px-3.5 py-2.5 text-xl font-bold font-mono tabular-nums bg-zinc-50 dark:bg-[#1a1a1a] border border-zinc-200 dark:border-[#2a2a2a] rounded-lg focus:outline-none focus:border-[#faff69]"
            />
          </div>

          <div>
            <label
              htmlFor="tx-name"
              className="block text-xs font-medium text-zinc-600 dark:text-[#888888] mb-1"
            >
              Nama Item / Keperluan
            </label>
            <input
              id="tx-name"
              type="text"
              required
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder={
                type === 'expense' ? 'Misal: Pertamax, Makan Siang' : 'Misal: Profit Tour, Gaji'
              }
              className="w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-[#1a1a1a] border border-zinc-200 dark:border-[#2a2a2a] rounded-lg focus:outline-none focus:border-[#faff69]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Dompet & Kategori */}
<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
  <div>
    <label
      htmlFor="tx-wallet"
      className="block text-xs font-medium text-zinc-600 dark:text-[#888888] mb-1"
    >
      Sumber Dana
    </label>
    <select
      id="tx-wallet"
      value={walletId}
      onChange={(e) => setWalletId(e.target.value)}
      className="w-full px-3 py-2.5 text-xs font-medium bg-zinc-50 dark:bg-[#1a1a1a] border border-zinc-200 dark:border-[#2a2a2a] rounded-lg focus:outline-none focus:border-[#faff69]"
    >
      {wallets.map((w) => (
        <option key={w.id} value={w.id}>
          {w.name}
        </option>
      ))}
    </select>
  </div>

  <div>
    <div className="flex items-center justify-between mb-1">
      <label
        htmlFor="tx-category"
        className="text-xs font-medium text-zinc-600 dark:text-[#888888]"
      >
        Kategori
      </label>
      <button
        type="button"
        onClick={() => setAddingCategory(!addingCategory)}
        className="text-[11px] font-semibold text-[#0a0a0a] dark:text-[#faff69] hover:underline flex items-center gap-0.5"
      >
        <Plus className="w-3 h-3" aria-hidden="true" /> Baru
      </button>
    </div>
    <select
      id="tx-category"
      value={categoryId}
      onChange={(e) => setCategoryId(e.target.value)}
      className="w-full px-3 py-2.5 text-xs font-medium bg-zinc-50 dark:bg-[#1a1a1a] border border-zinc-200 dark:border-[#2a2a2a] rounded-lg focus:outline-none focus:border-[#faff69]"
    >
      {filteredCategories.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  </div>
</div>


            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="tx-category"
                  className="text-xs font-medium text-zinc-600 dark:text-[#888888]"
                >
                  Kategori
                </label>
                <button
                  type="button"
                  onClick={() => setAddingCategory(!addingCategory)}
                  className="text-[11px] font-semibold text-[#0a0a0a] dark:text-[#faff69] hover:underline flex items-center gap-0.5"
                >
                  <Plus className="w-3 h-3" aria-hidden="true" /> Baru
                </button>
              </div>
              <select
                id="tx-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 text-xs font-medium bg-zinc-50 dark:bg-[#1a1a1a] border border-zinc-200 dark:border-[#2a2a2a] rounded-lg focus:outline-none focus:border-[#faff69]"
              >
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {addingCategory && (
            <div className="flex items-center gap-2 p-2 bg-zinc-100 dark:bg-[#1a1a1a] border border-zinc-200 dark:border-[#2a2a2a] rounded-lg">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Nama kategori baru..."
                className="flex-1 px-2.5 py-1.5 text-xs bg-white dark:bg-[#121212] border border-zinc-200 dark:border-[#2a2a2a] rounded-md focus:outline-none focus:border-[#faff69]"
              />
              <button
                type="button"
                onClick={handleCreateCategory}
                className="px-3 py-1.5 text-xs font-semibold bg-[#faff69] text-[#0a0a0a] rounded-md"
              >
                Tambah
              </button>
            </div>
          )}

          <div>
            <label
              htmlFor="tx-date"
              className="block text-xs font-medium text-zinc-600 dark:text-[#888888] mb-1"
            >
              Tanggal & Jam
            </label>
            <input
              id="tx-date"
              type="datetime-local"
              required
              value={transactionDate}
              onChange={(e) => setTransactionDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs font-mono tabular-nums bg-zinc-50 dark:bg-[#1a1a1a] border border-zinc-200 dark:border-[#2a2a2a] rounded-lg focus:outline-none focus:border-[#faff69]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 mt-2 bg-[#0a0a0a] dark:bg-[#faff69] text-white dark:text-[#0a0a0a] font-semibold text-sm rounded-lg hover:opacity-90 dark:hover:bg-[#e6eb52] transition disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : 'Simpan Transaksi'}
          </button>
        </form>
      </div>
    </div>
  );
}
