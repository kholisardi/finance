'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { AppShell } from '@/components/AppShell';
import { Plus, Trash2, LogOut } from 'lucide-react';
import Swal from 'sweetalert2';

interface Category {
  id: string;
  name: string;
  type: 'expense' | 'income';
}

export default function SettingsPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<'expense' | 'income'>('expense');

  const loadCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('id, name, type')
      .order('type')
      .order('created_at');
    setCategories((data as Category[]) || []);
  };

  useEffect(() => {
    loadCategories();
  }, []);

    const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;

    const { error } = await supabase
      .from('categories')
      .insert([{ user_id: userId, name: newName.trim(), type: newType }]);

    if (error) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menambah Kategori',
        text: error.message,
        background: '#18181B',
        color: '#FAFAFA',
      });
      return;
    }

    setNewName('');
    loadCategories();
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Kategori ditambahkan',
      showConfirmButton: false,
      timer: 1500,
      background: '#18181B',
      color: '#FAFAFA',
    });
  };


  const handleDeleteCategory = async (id: string, name: string) => {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) {
      Swal.fire({
        icon: 'error',
        title: 'Tidak Bisa Dihapus',
        text: `Kategori "${name}" masih dipakai oleh transaksi yang ada.`,
        background: '#18181B',
        color: '#FAFAFA',
      });
    } else {
      loadCategories();
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace('/login');
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold">Pengaturan</h1>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-500 bg-rose-500/10 rounded-xl hover:bg-rose-500/20 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar
          </button>
        </div>

        {/* Form Tambah Kategori Manual */}
        <section className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
            Tambah Kategori Baru
          </h2>
          <form onSubmit={handleAddCategory} className="flex flex-col sm:flex-row gap-2">
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as 'expense' | 'income')}
              className="px-3 py-2 text-xs font-medium bg-zinc-50 dark:bg-[#18181B] border border-zinc-200 dark:border-white/10 rounded-xl"
            >
              <option value="expense">Pengeluaran</option>
              <option value="income">Pemasukan</option>
            </select>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nama kategori baru..."
              className="flex-1 px-3 py-2 text-xs bg-zinc-50 dark:bg-[#18181B] border border-zinc-200 dark:border-white/10 rounded-xl focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-500 text-zinc-950 font-semibold text-xs rounded-xl flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah
            </button>
          </form>
        </section>

        {/* Daftar Kategori */}
        <section className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.08] rounded-2xl divide-y divide-zinc-100 dark:divide-white/[0.06]">
          {categories.map((cat) => (
            <div key={cat.id} className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    cat.type === 'income' ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
                <span className="text-sm font-medium">{cat.name}</span>
              </div>
              <button
                onClick={() => handleDeleteCategory(cat.id, cat.name)}
                className="p-1.5 text-zinc-400 hover:text-rose-500"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </section>
      </div>
    </AppShell>
  );
}
