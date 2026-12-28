# Invoice & Struk — Dlingoscarves (`invtwo`)

Project ini sudah dimigrasikan ke **React + Vite** agar komponen dan helper lebih rapi dan mudah dikembangkan. File HTML standalone lama disimpan di folder `legacy/` sebagai cadangan.

## Struktur React + Vite
- `index.html` — Entry HTML untuk Vite.
- `public/logo.png` — Logo Dlingoscarves.
- `src/utils/docHelpers.js` — `formatRupiah`, `terbilang`, `calculateTotals`, `bankInfo`, dan data contoh.
- `src/components/Toolbar.jsx` — Toolbar navigasi, toggle ukuran struk (58mm/80mm), toggle editor, reset, dan tombol cetak.
- `src/components/TransactionEditor.jsx` — Form editor transaksi dan daftar item yang dipakai ulang di ketiga dokumen.
- `src/components/InvoiceDocument.jsx` — Template A4 untuk **Invoice Pembayaran** (dengan VA, tanpa cap lunas) dan **Invoice Pelunasan** (cap LUNAS, tanpa VA).
- `src/components/ThermalReceipt.jsx` — Template **Struk Kasir Termal** 58mm / 80mm.
- `src/pages/HomeSelector.jsx` — Halaman menu pilihan dokumen.
- `src/App.jsx` — Navigasi hash (`#/`, `#/pembayaran`, `#/pelunasan`, `#/struk`), state per dokumen, dan aturan `@page` cetak dinamis.

## Cara Menjalankan
```bash
cd invtwo
npm install
npm run dev
```

## Build Produksi
```bash
npm run build
npm run preview
```

## Catatan Cetak
- Klik **Cetak / Simpan PDF** atau **Cetak Struk**.
- Panel editor dan toolbar otomatis disembunyikan saat mencetak (`@media print`).
- Ukuran halaman otomatis disesuaikan: **A4 portrait** untuk Invoice dan **auto (margin 2mm)** untuk Struk Termal.

## Penomoran Otomatis
Nomor dokumen dibuat otomatis per hari dan per jenis dokumen menggunakan `localStorage` browser:
- **Invoice Pembayaran**: `INV-PAY-YYYYMMDD-001`, `002`, ...
- **Invoice Pelunasan**: `INV-YYYYMMDD-001`, `002`, ...
- **Struk Kasir Termal**: `STR-YYYYMMDD-001`, `002`, ...

Saat menekan **Cetak / Simpan PDF** atau **Cetak Struk**, nomor tersebut ditandai sudah terpakai sehingga pembuatan dokumen berikutnya lewat tombol **+ Invoice Baru** / **+ Struk Baru** (atau saat halaman dibuka ulang) otomatis melanjutkan ke nomor berikutnya. Nomor tetap bisa diubah manual lewat tombol **Ubah** jika diperlukan.

> Catatan: Karena masih menggunakan `localStorage`, urutan nomor tersimpan per browser/perangkat (akan sinkron antar perangkat setelah terhubung ke backend/database).
