import { supabase } from './supabase';

const DEFAULT_WALLETS = [
  { name: 'Cash / Tunai', initial_balance: 0, color: '#faff69' },
  { name: 'Rekening Bank', initial_balance: 0, color: '#3b82f6' },
  { name: 'E-Wallet / QRIS', initial_balance: 0, color: '#22c55e' },
];

const DEFAULT_CATEGORIES = [
  { name: 'Makanan & Minuman', type: 'expense', icon: 'utensils', color: '#ef4444' },
  { name: 'Transportasi & BBM', type: 'expense', icon: 'fuel', color: '#f59e0b' },
  { name: 'Tagihan & Utilitas', type: 'expense', icon: 'zap', color: '#eab308' },
  { name: 'Belanja Kebutuhan', type: 'expense', icon: 'shopping-bag', color: '#8b5cf6' },
  { name: 'Hiburan & Nongkrong', type: 'expense', icon: 'coffee', color: '#ec4899' },
  { name: 'Kesehatan & Darurat', type: 'expense', icon: 'heart-pulse', color: '#f43f5e' },
  { name: 'Lain-lain', type: 'expense', icon: 'tag', color: '#888888' },
  { name: 'Gaji / Hasil Usaha', type: 'income', icon: 'briefcase', color: '#22c55e' },
  { name: 'Bonus / Komisi', type: 'income', icon: 'trending-up', color: '#14b8a6' },
  { name: 'Transfer Masuk / Lainnya', type: 'income', icon: 'wallet', color: '#3b82f6' },
];

let seedInFlight = false;

export async function ensureInitialData(userId: string) {
  if (seedInFlight) return;
  seedInFlight = true;

  try {
    const { data: existingWallets } = await supabase
      .from('wallets')
      .select('name')
      .eq('user_id', userId);

    if (!existingWallets || existingWallets.length === 0) {
      await supabase
        .from('wallets')
        .insert(DEFAULT_WALLETS.map((w) => ({ ...w, user_id: userId })));
    }

    const { data: existingCats } = await supabase
      .from('categories')
      .select('name, type')
      .eq('user_id', userId);

    if (!existingCats || existingCats.length === 0) {
      await supabase
        .from('categories')
        .insert(DEFAULT_CATEGORIES.map((c) => ({ ...c, user_id: userId })));
    }
  } finally {
    seedInFlight = false;
  }
}
