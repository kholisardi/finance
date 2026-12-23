'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  History,
  PieChart,
  Settings,
  Plus,
  Sun,
  Moon,
} from 'lucide-react';

interface NavbarProps {
  onOpenQuickAdd: () => void;
}

export function Navbar({ onOpenQuickAdd }: NavbarProps) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const navItems = [
    { href: '/', label: 'Ringkasan', icon: LayoutDashboard },
    { href: '/history', label: 'Riwayat', icon: History },
    { href: '/reports', label: 'Laporan', icon: PieChart },
    { href: '/settings', label: 'Atur', icon: Settings },
  ];

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <>
      {/* DESKTOP: Floating Top Navbar */}
      <header className="hidden md:flex fixed top-4 left-1/2 -translate-x-1/2 z-40 items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/95 dark:bg-[#121212]/95 border border-zinc-200 dark:border-[#2a2a2a]">
        <span className="text-xs font-bold tracking-tight px-3 text-[#0a0a0a] dark:text-[#faff69]">
          FINANCE
        </span>

        <nav className="flex items-center gap-1" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-[#faff69] ${
                  active
                    ? 'bg-[#0a0a0a] text-white dark:bg-[#242424] dark:text-white'
                    : 'text-zinc-600 dark:text-[#888888] hover:text-[#0a0a0a] dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="h-4 w-[1px] bg-zinc-200 dark:bg-[#2a2a2a] mx-1" />

        <button
          type="button"
          onClick={onOpenQuickAdd}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#faff69] text-[#0a0a0a] hover:bg-[#e6eb52] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#faff69]"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
          Catat
        </button>

        {mounted && (
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Ganti tema"
            className="p-2 rounded-lg text-zinc-600 dark:text-[#888888] hover:bg-zinc-100 dark:hover:bg-[#1a1a1a] hover:text-[#0a0a0a] dark:hover:text-white transition"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        )}
      </header>

      {/* MOBILE: Top Minimal Header */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#FAFAFA]/95 dark:bg-[#0a0a0a]/95 border-b border-zinc-200 dark:border-[#2a2a2a]">
        <span className="text-sm font-bold tracking-tight dark:text-[#faff69]">
          Finance
        </span>
        {mounted && (
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Ganti tema"
            className="p-2 rounded-lg bg-white dark:bg-[#1a1a1a] border border-zinc-200 dark:border-[#2a2a2a] text-zinc-700 dark:text-white min-w-[40px] min-h-[40px] flex items-center justify-center"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        )}
      </header>

      {/* MOBILE: Bottom Navigation Bar */}
      {/* MOBILE: Bottom Navigation Bar */}
<nav
  aria-label="Navigasi bawah"
  className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-[#121212] border-t border-zinc-200 dark:border-[#2a2a2a] pb-[env(safe-area-inset-bottom)]"
>

        <div className="grid grid-cols-5 items-center h-16 px-2">
          {navItems.slice(0, 2).map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] font-medium ${
                  active
                    ? 'text-[#0a0a0a] dark:text-[#faff69]'
                    : 'text-zinc-500 dark:text-[#888888]'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="flex justify-center">
            <button
              type="button"
              onClick={onOpenQuickAdd}
              aria-label="Catat Transaksi"
              className="w-12 h-12 -mt-4 rounded-xl bg-[#faff69] text-[#0a0a0a] flex items-center justify-center active:bg-[#e6eb52] transition"
            >
              <Plus className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
            </button>
          </div>

          {navItems.slice(2, 4).map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] font-medium ${
                  active
                    ? 'text-[#0a0a0a] dark:text-[#faff69]'
                    : 'text-zinc-500 dark:text-[#888888]'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
