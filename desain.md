# Design System & Anti-Slop Rules

## 1. Visual Direction & Color Tokens
- **Default Theme:** Dark Mode (`class="dark"`), dilengkapi toggle switch ke Light Mode (`next-themes`).
- **Dark Palette (Zinc Obsidian):**
  - Canvas Background: `#09090B`
  - Surface / Card: `#121215`
  - Elevated / Modal: `#18181B`
  - Hairline Border: `rgba(255, 255, 255, 0.08)` (1px solid, tanpa drop-shadow tebal)
- **Light Palette (Crisp Paper):**
  - Canvas Background: `#FAFAFA`
  - Surface / Card: `#FFFFFF`
  - Hairline Border: `#E4E4E7`
- **Semantic Financial Accents (Tanpa gradasi neon):**
  - Pemasukan (Income): `#10B981` (Emerald)
  - Pengeluaran (Expense): `#F43F5E` (Rose)
  - Netral / Fokus UI: `#E4E4E7` (Dark) / `#18181B` (Light)

## 2. Typography & Financial Precision
- **Primary Font:** `Plus Jakarta Sans`
- **Numeric Discipline:** Wajib terapkan `tabular-nums` (`font-variant-numeric: tabular-nums`) pada semua angka nominal Rupiah, saldo dompet, persentase, dan jam agar sejajar vertikal seperti buku kas profesional.
- **Currency Format:** `Rp 25.000` (tanpa `,00` di belakang agar ringkas di layar mobile).

## 3. Layout & Navigation (Mobile-First)
- **Viewport Safe-Area:** Terapkan `env(safe-area-inset-top)` dan `env(safe-area-inset-bottom)` agar tidak bertabrakan dengan notch/home bar iOS saat dibuka sebagai PWA.
- **Mobile Navigation (`< 768px`):** Fixed Bottom Navigation Bar dengan 4 menu utama (*Ringkasan*, *Riwayat*, *Laporan*, *Pengaturan*) + 1 tombol aksi utama **`+` Catat** yang menonjol di tengah/kanan.
- **Desktop Navigation (`>= 768px`):** Floating top navigation bar (glassmorphism halus `backdrop-blur-md`) di bagian atas tengah layar.

## 4. Anti-Slop Prohibitions
- **DILARANG** menggunakan kartu bertumpuk (nested cards di dalam card). Gunakan garis pemisah tipis (`divide-y`) untuk daftar transaksi.
- **DILARANG** menggunakan dekorasi AI klise (blob gradasi ungu-biru, teks sambutan bertele-tele, atau ilustrasi kosong berukuran besar).
- **Feedback Interaktif:** Gunakan **SweetAlert2** bertema dark/light adaptif untuk konfirmasi hapus dan toast sukses simpan transaksi.
