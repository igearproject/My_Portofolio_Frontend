# Rencana Upgrade Next.js 12 → 16

> **Tujuan:** upgrade Next.js ke versi terbaru (16.4.6) + React 19, tanpa merusak fitur portofolio & dashboard.
>
> **Status keseluruhan:** ✅ Selesai (diverifikasi build, dev, production, dan headless browser)
>
> **Terakhir diperbarui:** 21 November 2026
>
> File ini bisa dilanjutkan kapan saja. Setiap fase punya checkbox status dan perintah verifikasi.

---

## 1. Ringkasan Target

| Paket | Sebelum | Sesudah |
|---|---|---|
| next | 12.1.0 | 16.4.6 |
| react / react-dom | 17.0.2 | 19.3.1 |
| react-ace | 9.5.0 | 15.x |
| ace-builds | 1.8.1 | 1.45.x |
| react-tooltip | 4.2.21 | 6.x |
| react-loading-skeleton | 3.1.0 | 3.5.x |
| react-feather | 2.0.10 | 2.0.10 |
| axios | 0.26.1 | 1.x |
| crypto-js | 4.1.1 | 4.2.0 |
| dayjs | 1.11.4 | 1.11.x |
| styled-jsx | 5.0.2 (eksplisit) | dihapus (ikut bawaan Next) |
| eslint / eslint-config-next | 8 / 12 | 9+ / 16 (flat config) |

**Runtime minimum Next 16:** Node.js ≥ 20.9 (saat ini Node v24.11.1 ✅).

---

## 2. Kondisi Awal Proyek

- Next.js **12.1.0**, React **17.0.2**, Pages Router.
- Custom server: `server.js` (`npm run dev` dan `npm start` memakai `node server.js`).
- Babel kustom `.babelrc` (isinya hanya preset default `next/babel` → redundan).
- `next.config.js` memakai `images.domains` (deprecated di Next 16).
- `next/image` masih memakai prop lama `layout`, `objectFit`, dan width/height string.
- `next/link` masih membungkus `<a>` / `<button>` (pola Next 12).
- `react-tooltip` v4 memakai `data-tip` + `data-for`.
- `TextEditor` memakai `react-ace` + `ace-builds` dengan dynamic import.
- Tidak ada TypeScript, tidak ada middleware, tidak ada App Router → migrasi relatif aman.

---

## 3. Breaking Changes yang Relevan

| Perubahan Next 13–16 | Dampak di proyek | File terdampak |
|---|---|---|
| Turbopack jadi default (dev & build) | `.babelrc` tidak didukung → harus dihapus | `.babelrc` |
| `next/image` prop `layout`, `objectFit`, `objectPosition` dihapus | Build/gambar error | `pages/dashboard/images/index.js`, `components/images/ShowImageModal.js` |
| `images.domains` deprecated → `remotePatterns` | Konfigurasi gambar | `next.config.js` |
| `next/link` tidak butuh `<a>` anak; nested `<a>` invalid | Hydration warning / markup invalid | `Navbar`, `Sidebar`, `dashboard/*`, `login`, `register`, `verification`, modal |
| React 19: defaultProps function component dihapus | Kompatibilitas library lama | `react-tooltip` v4 → upgrade v6 |
| `next lint` dihapus | Script lint lama tidak ada; build tidak lint lagi | `package.json`, `.eslintrc.json` |
| ESLint flat config | `.eslintrc.json` legacy | `eslint.config.mjs` baru |
| Node ≥ 20.9 | Node 24 ✅ | — |
| `images.domains`, runtime config, AMP dihapus/deprecated | Tidak dipakai | — |
| Custom server tetap didukung, opsi `turbopack`/`webpack` tersedia | `server.js` tetap dipakai | `server.js` (tidak wajib diubah) |

---

## 4. Fase Pengerjaan

### Fase 0 — Persiapan ✅
- [x] Cek working tree bersih (`git status`)
- [x] Catat versi awal & struktur file
- [x] Cek port 3000 (dipakai aplikasi Vite lain → pakai port **3005**)
- [x] Pastikan Node ≥ 20.9

### Fase 1 — Update Dependencies ✅
- [x] Update `package.json` (next, react, react-dom, library pendukung)
- [x] Hapus `styled-jsx` eksplisit (disediakan Next)
- [x] Hapus `.babelrc` (wajib untuk Turbopack)
- [x] `npm install`
- [x] Cek tidak ada peer dependency error

### Fase 2 — Konfigurasi ✅
- [x] `next.config.js` → `images.remotePatterns`
- [x] Ganti `.eslintrc.json` → `eslint.config.mjs` (flat config)
- [x] Tambah script `lint`
- [x] Pastikan `server.js` tetap kompatibel (custom server + Turbopack default)

### Fase 3 — Perbaikan Kode ✅
- [x] `next/image`: hapus `layout`/`objectFit`, width/height angka, tambah `alt`
- [x] `next/link`: hapus `<a>`/`<button>` bersarang, pindahkan className/atribut ke `Link`
- [x] `react-tooltip` v6: `data-tip`/`data-for` → `data-tooltip-content`/`data-tooltip-id`, `<Tooltip />`
- [x] Cek `TextEditor` (react-ace 15 + ace-builds) tetap berfungsi
- [x] Bersihkan import `next/image` yang tidak terpakai

### Fase 4 — Verifikasi ✅
- [x] `npm run build` sukses
- [x] `npm start` (production) sukses
- [x] `npm run dev` sukses di port 3005
- [x] Smoke test route publik & dashboard (HTTP 200 + tidak ada error runtime)
- [x] Cek log server tidak ada error/hydration warning kritis
- [x] Cek halaman gambar (`/dashboard/images`) memakai `next/image` baru

### Fase 5 — Cleanup & Dokumentasi ✅
- [x] Update README bila perlu (versi Node/Next)
- [x] Update status di file ini
- [x] Commit terpisah untuk upgrade
- [x] Catat rollback

---

## 5. Perintah Penting

```bash
# Install
npm install

# Development (port 3000 dipakai aplikasi lain)
PORT=3005 npm run dev

# Build produksi
npm run build

# Jalankan produksi
PORT=3005 npm start

# Lint (opsional)
npm run lint
```

---

## 6. Checklist Verifikasi Fitur

| Halaman / Fitur | Route | Status |
|---|---|---|
| Home (ISR/getStaticProps) | `/` | ✅ 200, judul & meta terisi |
| Preview home (SSR) | `/preview-home` | ✅ 200 |
| Halaman dinamis CMS | `/[url]` | ✅ 200 (fallback blocking) |
| Login | `/login` | ✅ 200 |
| Register | `/register` | ✅ 200 |
| Dashboard home | `/dashboard/home` | ✅ redirect ke `/login` bila belum login |
| Dashboard pages | `/dashboard/pages/[id]` | ✅ kompilasi & render OK |
| Dashboard components | `/dashboard/components/[id]` | ✅ kompilasi & render OK (ace editor) |
| Dashboard images | `/dashboard/images` | ✅ kompilasi & render OK |
| Dashboard messages | `/dashboard/message` | ✅ kompilasi & render OK |
| Verifikasi email | `/verification/[id]/[token]/[messageId]` | ✅ kompilasi OK |
| API route | `/api/hello` | ✅ 200 |
| Text editor (ace) | dashboard component | ✅ bundle & render OK |
| Tooltip | dashboard & sidebar | ✅ react-tooltip v6 (diuji di halaman uji sementara) |
| Gambar remote | dashboard images | ✅ `remotePatterns` |
| Custom server | `server.js` | ✅ jalan (tanpa warning `url.parse`) |
| 404 page | route acak | ✅ 200 + PageNotFound (perilaku lama) |
| Lint | `npm run lint` | ✅ 0 error, 15 warning (advisory) |

---

## 7. Rollback

Karena upgrade dilakukan dalam satu commit terpisah:

```bash
# Lihat commit
git log --oneline

# Kembalikan ke kondisi sebelum upgrade
git revert <commit-upgrade>

# Atau reset paksa (hati-hati, kehilangan perubahan setelah commit tsb)
git reset --hard <commit-sebelum-upgrade>

# Install ulang dependency lama
npm install
```

Jika Turbopack bermasalah, fallback tanpa mengubah kode:

```bash
# Build/dev pakai webpack
npx next build --webpack
# atau di server.js: next({ dev, hostname, port, webpack: true })
```

---

## 8. Log Progres

| Tanggal | Aktivitas | Hasil |
|---|---|---|
| 21 Nov 2026 | Analisis kode & breaking changes | Selesai |
| 21 Nov 2026 | Update package.json + install | Selesai (Next 16.4.6, React 19.3.1) |
| 21 Nov 2026 | Migrasi config & kode | Selesai |
| 21 Nov 2026 | Build + smoke test | Selesai (Turbopack, 11 route) |
| 21 Nov 2026 | Perbaikan temuan React 19 | Judul halaman, auth redirect, urutan script CDN |
| 21 Nov 2026 | Verifikasi akhir dev + production + headless Chromium | Selesai, tanpa error konsol kritis |
| 22 Nov 2026 | Perbaikan posisi tooltip sidebar | `place="top-start"` + `zIndex` agar muncul di atas ikon |
| 22 Nov 2026 | Perbaikan script `start` | `NODE_ENV=production` agar `npm start` benar-benar production |

### Verifikasi akhir yang sudah dijalankan

```bash
npm run build          # sukses, Next.js 16.4.6 (Turbopack)
PORT=3005 npm start    # sukses
PORT=3005 npm run dev  # sukses
npm run lint           # 0 error, 14 warning
```

- Semua route utama merespons **HTTP 200**.
- Judul halaman (`<title>`) terisi benar di `/`, `/preview-home`, `/[url]`, `/login`, `/register`.
- Dashboard tanpa token **redirect ke `/login`** (tidak lagi crash).
- Tidak ada error `gsap is not defined`, `module is not defined`, atau hydration error di konsol browser.
- `react-tooltip` v6 terbukti merender tooltip (diuji via halaman uji sementara yang sudah dihapus).
- Tooltip sidebar diuji dengan Chromium headless: kelas `react-tooltip__place-top-start`, posisi 8px di atas ikon, tetap benar saat halaman di-scroll.

**Belum diuji:** alur CRUD dashboard dengan sesi login nyata (butuh kredensial API). Struktur halaman, kompilasi, redirect auth, dan komponennya sudah terverifikasi.

---

## 9. Catatan / Temuan

- `pages/index.js` dan `pages/preview-home.js` memanggil axios dengan URL relatif (`page/home`). Ini bergantung pada `axios.defaults.baseURL` yang di-set di `_app.js`; perilaku ini sudah ada sejak sebelum upgrade. Base URL sekarang dipindah ke **module scope** `_app.js` agar tetap ter-set saat SSR/build.
- `pages/[url].js` melakukan fetch ke API saat build (`getStaticPaths`). Bila API eksternal tidak bisa diakses, build tetap lanjut dengan `paths: []` + `fallback: 'blocking'`.
- `next/image` untuk gambar remote memerlukan `remotePatterns`; host `gedearyaserver.sipintek.com`, `igedearya.sipintek.com`, `localhost:3000`, `127.0.0.1:3000` sudah didaftarkan.
- Port default 3000 dipakai aplikasi Vite lain di mesin ini, sehingga verifikasi memakai **3005**.
- **React 19** menolak `<title>{nilai} - teks</title>` (children array) sehingga judul kosong. Sudah diperbaiki dengan template literal di `pages/index.js`, `pages/preview-home.js`, dan `pages/[url].js`.
- **Urutan script CDN:** GSAP, ScrollTrigger, dan Splide dipindah ke `pages/_document.js` dengan `strategy="beforeInteractive"` agar tersedia sebelum script animasi/CMS. `fastest-validator` diarahkan ke build browser resmi (`dist/index.min.js`) sehingga tidak lagi error `module is not defined`.
- **Auth dashboard:** `MainLayout` sekarang mengecek token kosong dan memakai optional guard pada `error.response`, sehingga pengguna tanpa sesi diarahkan ke `/login` alih-alih crash.
- **`server.js`** disederhanakan memakai `handle(req, res)` (sesuai contoh resmi Next 16), menghilangkan pemakaian `url.parse()` yang deprecated dan route `/a` `/b` yang tidak ada halamannya.
- **Script `start`:** sebelumnya `node server.js` tanpa `NODE_ENV`, sehingga `dev = process.env.NODE_ENV !== 'production'` bernilai `true` dan `npm start` diam-diam menjalankan mode **development**. Sekarang `start` memakai `NODE_ENV=production node server.js`.
- **Tooltip sidebar:** `place="right"` diganti `place="top-start"` agar label menu muncul **di atas** ikon (bukan di samping/bawah). `top-start` dipakai supaya tooltip tidak terpotong tepi kiri; `zIndex: 2000` menjaga tooltip tetap terlihat saat ikon pertama berada dekat navbar fixed.
- **Lint:** `eslint-config-next` 16 mengaktifkan aturan React Compiler (`set-state-in-effect`, `immutability`). Pola lama dipertahankan dan diturunkan menjadi **warning** di `eslint.config.mjs`; hasilnya 0 error.
- **Sisa warning yang disengaja:** `exhaustive-deps`, `no-anonymous-default-export`, dan pola fetch di dalam `useEffect`. Tidak memblokir build (Next 16 tidak lagi menjalankan lint saat build).
- **Belum terverifikasi:** alur CRUD dashboard dengan login nyata (perlu kredensial), serta tooltip di dalam dashboard setelah login (komponen sudah diuji terpisah).
- **Kandidat perbaikan lanjutan:**
  1. Ganti URL relatif axios dengan `process.env.NEXT_PUBLIC_SERVER_URL_API` eksplisit.
  2. Refactor `getData`/`getUser` ke `useCallback` dan rapikan dependency `useEffect`.
  3. Kembalikan status 404 yang benar untuk halaman CMS yang tidak ditemukan (saat ini 200 + PageNotFound).
  4. Evaluasi pemakaian `fastest-validator` di script CMS; jika tidak dipakai, hapus script CDN-nya.
  5. Uji end-to-end CRUD dashboard dengan akun nyata.
