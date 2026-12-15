'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ensureInitialData } from '@/lib/seed';
import { Navbar } from './Navbar';
import { QuickAddModal } from './QuickAddModal';

interface AppShellProps {
  children: React.ReactNode;
  onTransactionAdded?: () => void;
}

export function AppShell({ children, onTransactionAdded }: AppShellProps) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) {
        router.replace('/login');
      } else {
        await ensureInitialData(data.session.user.id);
        setAuthorized(true);
      }
    });
  }, [router]);

  if (!authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xs text-zinc-500">
        Memuat sesi...
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 md:pb-12 md:pt-20">
      <Navbar onOpenQuickAdd={() => setQuickAddOpen(true)} />
      <main className="max-w-3xl mx-auto px-4 pt-4 md:pt-2">{children}</main>
      <QuickAddModal
        isOpen={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onSuccess={() => {
          if (onTransactionAdded) onTransactionAdded();
        }}
      />
    </div>
  );
}
