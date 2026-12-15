import { supabase } from './supabase';

export async function ensureInitialData(userId: string) {
  // 1. Cek apakah dompet sudah ada
  const { count: walletCount } = await supabase
    .from('wallets')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId);

  if (walletCount === 0) {
    await supabase.from('wallets').insert([
      { user_id: userId, name: 'Cash / Tunai', initial_balance: 0, color: '#10b981' },
      { user_id: userId, name: 'Rekening Bank', initial_balance: 0, color: '#3b82f6' },
      { user_id: userId, name: 'E-Wallet / QRIS', initial_balance: 0, color: '#f59e0b' },
    ]);
  }

  // 2. Cek apakah kategori sudah ada
  const { count: catCount } = await supabase
    .from('categories')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId);

  if (catCount === 0) {
    await supabase.from('categories').insert([
      // Pengeluaran
      { user_id: userId, name: 'Makanan & Minuman', type: 'expense', icon: 'utensils', color: '#f43f5e' },
      { user_id: userId, name: 'Transportasi & BBM', type: 'expense', icon: 'fuel', color: '#f97316' },
      { user_id: userId, name: 'Tagihan & Utilitas', type: 'expense', icon: 'zap', color: '#eab308' },
      { user_id: userId, name: 'Belanja Kebutuhan', type: 'expense', icon: 'shopping-bag', color: '#8b5cf6' },
      { user_id: userId, name: 'Hiburan & Nongkrong', type: 'expense', icon: 'coffee', color: '#ec4899' },
      { user_id: userId, name: 'Kesehatan & Darurat', type: 'expense', icon: 'heart-pulse', color: '#ef4444' },
      { user_id: userId, name: 'Lain-lain', type: 'expense', icon: 'tag', color: '#71717a' },
      // Pemasukan
      { user_id: userId, name: 'Gaji / Hasil Usaha', type: 'income', icon: 'briefcase', color: '#10b981' },
      { user_id: userId, name: 'Bonus / Komisi', type: 'income', icon: 'trending-up', color: '#14b8a6' },
      { user_id: userId, name: 'Transfer Masuk / Lainnya', type: 'income', icon: 'wallet', color: '#06b6d4' },
    ]);
  }
}
