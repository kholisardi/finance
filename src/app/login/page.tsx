'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ensureInitialData } from '@/lib/seed';
import Swal from 'sweetalert2';
import { Lock, Mail } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setLoading(false);
      Swal.fire({
        icon: 'error',
        title: 'Akses Ditolak',
        text: error.message,
        background: '#1a1a1a',
        color: '#ffffff',
        confirmButtonColor: '#faff69',
      });
      return;
    }

    if (data.user) {
      await ensureInitialData(data.user.id);
    }

    router.push('/');
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white dark:bg-[#1a1a1a] border border-zinc-200 dark:border-[#2a2a2a] rounded-xl p-6">
        <div className="mb-6">
          <p className="text-xs font-semibold tracking-[1.5px] uppercase text-zinc-500 dark:text-[#faff69] mb-1">
            Personal Cashflow
          </p>
          <h1 className="text-2xl font-bold tracking-tight">Masuk ke Finance</h1>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-medium text-zinc-600 dark:text-[#888888] mb-1.5"
            >
              Email
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-zinc-400 dark:text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-[#121212] border border-zinc-200 dark:border-[#2a2a2a] rounded-lg focus:outline-none focus:border-[#faff69]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-zinc-600 dark:text-[#888888] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-zinc-400 dark:text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-[#121212] border border-zinc-200 dark:border-[#2a2a2a] rounded-lg focus:outline-none focus:border-[#faff69]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#0a0a0a] dark:bg-[#faff69] text-white dark:text-[#0a0a0a] font-semibold text-sm rounded-lg hover:opacity-90 dark:hover:bg-[#e6eb52] transition disabled:opacity-50"
          >
            {loading ? 'Memverifikasi...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  );
}
