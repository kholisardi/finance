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
        background: '#18181B',
        color: '#FAFAFA',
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
        background: '#18181B',
        color: '#FAFAFA',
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
        background: '#18181B',
        color: '#FAFAFA',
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
      background: '#18181B',
      color: '#FAFAFA',
    });

    setItemName('');
    setRawAmount('');
    setNotes('');
    onSuccess();
    onClose();
  };


  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-xs p-0 md:p-4">
      <div className="w-full max-w-md bg-white dark:bg-[#121215] border-t md:border border-zinc-200 dark:border-white/10 rounded-t-3xl md:rounded-2xl p-5 pb-8 md:pb-5 animate-in fade-in slide-in-from-bottom-4 duration-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold">Catat Transaksi</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toggle Pengeluaran / Pemasukan */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-zinc-100 dark:bg-[#18181B] rounded-xl mb-4">
          <button
            type="button"
            onClick={() => setType('expense')}
            className={`py-2 text-xs font-semibold rounded-lg transition ${
              type === 'expense'
                ? 'bg-rose-500 text-white'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => setType('income')}
            className={`py-2 text-xs font-semibold rounded-lg transition ${
              type === 'income'
                ? 'bg-emerald-500 text-zinc-950'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            Pemasukan
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          {/* Nominal */}
          <div>
            <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
              Nominal (Rp)
            </label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              required
              autoFocus
              value={formattedDisplayAmount}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="0"
              className="w-full px-3.5 py-2.5 text-xl font-bold tabular-nums bg-zinc-50 dark:bg-[#18181B] border border-zinc-200 dark:border-white/10 rounded-xl focus:outline-none focus:border-emerald-500"
            />

          </div>

          {/* Nama Item */}
          <div>
            <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
              Nama Item / Keperluan
            </label>
            <input
              type="text"
              required
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder={type === 'expense' ? 'Misal: Pertamax, Makan Siang' : 'Misal: Profit Tour, Gaji'}
              className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-[#18181B] border border-zinc-200 dark:border-white/10 rounded-xl focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Dompet & Kategori */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                Sumber Dana
              </label>
              <select
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium bg-zinc-50 dark:bg-[#18181B] border border-zinc-200 dark:border-white/10 rounded-xl focus:outline-none"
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
                <label className="text-xs text-zinc-500 dark:text-zinc-400">Kategori</label>
                <button
                  type="button"
                  onClick={() => setAddingCategory(!addingCategory)}
                  className="text-[11px] font-medium text-emerald-500 hover:underline flex items-center gap-0.5"
                >
                  <Plus className="w-3 h-3" /> Baru
                </button>
              </div>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium bg-zinc-50 dark:bg-[#18181B] border border-zinc-200 dark:border-white/10 rounded-xl focus:outline-none"
              >
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Inline Tambah Kategori Cepat */}
          {addingCategory && (
            <div className="flex items-center gap-2 p-2 bg-zinc-100 dark:bg-[#18181B] rounded-xl">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Nama kategori baru..."
                className="flex-1 px-2.5 py-1.5 text-xs bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/10 rounded-lg focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCreateCategory}
                className="px-3 py-1.5 text-xs font-semibold bg-emerald-500 text-zinc-950 rounded-lg"
              >
                Tambah
              </button>
            </div>
          )}

          {/* Waktu & Tanggal */}
          <div>
            <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
              Tanggal & Jam
            </label>
            <input
              type="datetime-local"
              required
              value={transactionDate}
              onChange={(e) => setTransactionDate(e.target.value)}
              className="w-full px-3.5 py-2 text-xs tabular-nums bg-zinc-50 dark:bg-[#18181B] border border-zinc-200 dark:border-white/10 rounded-xl focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 mt-2 bg-zinc-900 dark:bg-emerald-500 text-white dark:text-zinc-950 font-semibold text-sm rounded-xl hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : 'Simpan Transaksi'}
          </button>
        </form>
      </div>
    </div>
  );
}
