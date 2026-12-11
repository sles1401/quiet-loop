# QuietLoop — Product & Feature Requirements (`requirement.md`)

**QuietLoop** adalah aplikasi web *Single-Page Application* (SPA) berbahasa Indonesia yang berfungsi sebagai ruang catatan *brain dump* untuk menampung dan mengurai pikiran *overthinking* dengan mekanik *cozy RPG* yang empatik dan tidak menghakimi (*non-punitive*).

- **Live Production URL:** https://quietloop-navy.vercel.app
- **Repositori GitHub:** https://github.com/sles1401/quiet-loop

---

## 1. Filosofi & Mekanik Inti (*Cozy RPG Non-Punitive*)

- **Karakter Pendamping (Luma):** Sosok wanita berhijab hitam yang menemani pengguna di **Suaka Luma** (`src/components/LumaSanctuary.tsx`). Luma tidak pernah marah, terluka, atau berkurang nyawanya saat pengguna menuangkan pikiran negatif.
- **Cuaca Batin Dinamis (`getWeatherState`):**
  - `fogLoad === 0` & mood `relieved`/default → **Langit Berbintang** (`/scenes/starry_sky.jpg`)
  - `fogLoad === 0` & mood `neutral` → **Angin Sepoi** (`/scenes/gentle_breeze.jpg`)
  - `fogLoad` 1–2 → **Gerimis Ringan** (`/scenes/light_rain.jpg`)
  - `fogLoad` >= 3 → **Kabut Tebal** (`/scenes/thick_fog.jpg`)
- **Indikator Status:**
  - **Beban Kabut (`fogLoad`):** Bertambah saat ada catatan berat yang belum diurai, tidak pernah di bawah `0`.
  - **Clarity XP (`clarityXP`):** Poin progres jangka panjang yang **tidak pernah berkurang**.
  - **Level Ketenangan (`calculateLevel`):** Naik bertahap berdasarkan total *Clarity XP* (*Penjaga Lentera Pemula*, *Pereda Kabut*, *Sahabat Hening*, *Penjaga Senja*, *Pengurai Bintang*, *Jiwa Jernih*).

---

## 2. Daftar Fitur yang Tersedia

### A. Ruang Tuang Pikiran (*Quick Dump & Voice-to-Text*)
- **Zero-Friction Input** (`src/components/QuickDumpForm.tsx`): Kolom teks utama langsung fokus tanpa wajib mengisi judul, mendukung pintasan **`Ctrl/Cmd + Enter`** untuk simpan cepat.
- **Pilihan Suasana (*Mood Tag*):**
  - `Berat / Cemas` (`heavy`) & `Muter-muter` (`looping`) → `fogLoad +1`, `clarityXP +5`, status catatan `Masih Berkabut` (kecuali kolom refleksi langsung diisi saat dibuat, maka `fogLoad +0`, `clarityXP +20`, status `Sudah Jernih`).
  - `Netral` (`neutral`) & `Lega` (`relieved`) → `clarityXP +10`, status `Sudah Jernih`.
- **Bantu Urai Pikiran (Opsional):** Kolom **Fakta yang Terjadi** dan **Asumsi / Kekhawatiran**.
- **Curhat Suara (*Voice-to-Text* Lokal):** Tombol mikrofon (`SpeechRecognition` / `webkitSpeechRecognition`, bahasa `id-ID`, mode `continuous`) dengan penanganan error spesifik jika izin mikrofon diblokir atau tidak didukung *webview*.

### B. Micro-Quest & Aksi pada Kartu Catatan (`src/components/NoteCard.tsx`)
- **Urai Fakta vs. Asumsi:** Mengisi atau melengkapi refleksi pada catatan berkabut (`fogLoad -1`, `clarityXP +15`, status menjadi `Sudah Jernih`).
- **Tarik Napas 30 Detik** (`src/components/BreathingModal.tsx`): Panduan pernapasan ritme **4-4-4 detik** (*Tarik Napas* → *Tahan Sebentar* → *Hembuskan Pelan*) bersama Luma (`clarityXP +10`).
- **Titip ke Luma (*Worry Parking*):** Menitipkan catatan berkabut ke **Kotak Titip Pikiran** (`src/components/ParkedThoughtsCard.tsx`) selama 10 jam agar keluar dari beban aktif (`fogLoad -1`, `clarityXP +5`), dan dapat diambil kembali kapan saja lewat tombol **Ambil Lagi**.
- **Lepaskan Catatan:** Mengarsipkan/menghapus catatan dengan animasi kunang-kunang (`fogLoad -1` jika masih berkabut, `clarityXP +10`, `fireflyCount +1`), dilengkapi **Undo Toast 5 detik** untuk membatalkan jika tidak sengaja terklik.

### C. Fitur Pendamping Ketenangan & *Cozy RPG*
- **Panduan Grounding 5-4-3-2-1** (`src/components/GroundingModal.tsx`): Mode interaktif langkah demi langkah (**5 lihat → 4 sentuh → 3 dengar → 2 cium → 1 sensasi tubuh**) dengan gelembung tap tanpa wajib mengetik (`clarityXP +15`).
- **Mini-Game "Jeda 1 Detik" (*Counter-Reaction Switch*)** (`src/components/CounterSwitchModal.tsx`): Latihan jeda mikro saat fakta logis sudah diketahui tetapi reaksi emosi/tubuh tetap berkebalikan. Menyajikan kartu skenario (*Fakta yang Diketahui* vs *Reaksi Berkebalikan*), 3 pilihan aksi ringan (*Tunda Dorongan*, *Akui Tanpa Menuruti*, *Langkah Fisik Kecil*), jeda opsional 5 detik, dan hadiah `+10 Clarity XP` (serta `-1 fogLoad` jika ditautkan ke catatan berkabut).
- **Ruang Bermain Tenang — 10 Mini-Game** (`src/components/games/MiniGamesModal.tsx` & `src/components/games/GameShell.tsx`): Hub mini-game non-punitive dengan filter suasana (*Reaksi Berkebalikan*, *Kepala Penuh & Muter*, *Kosong & Tegang*):
  1. *Jeda 1 Detik*, 2. *Pangkas Akar Pikiran*, 3. *Pemilah Kabut*, 4. *Rakit Napas & Kunang-Kunang* (`+1` kunang-kunang), 5. *Timbangan Kendali*, 6. *Teropong 5 Tahun*, 7. *Alih Bahasa Batin*, 8. *Radar Tubuh*, 9. *Botol Titip Esok* (terhubung ke *Kotak Titip Pikiran*), 10. *Jejak Bukti Nyata*.
- **Misi Harian Lembut** (`src/components/DailyQuestsCard.tsx`): 3 misi ringan harian (*Minum Segelas Air* `+5 XP`, *Tarik Napas 30 Detik* `+10 XP`, *Tuang 1 Isi Kepala* `+5 XP`) yang reset otomatis setiap hari tanpa hukuman *streak*.
- **Toples Kunang-Kunang & Kartu Afirmasi** (`src/components/FireflyAffirmationCard.tsx`): Menghitung setiap catatan yang dilepaskan menjadi cahaya kunang-kunang, serta tombol **Kartu Lain** untuk mengacak kalimat afirmasi (*Pelukan Kata dari Luma*).
- **Surat untuk Diri Sendiri (*Time Capsule*)** (`src/components/TimeCapsuleCard.tsx`): Menulis pesan hangat yang disegel selama **3, 7, atau 30 hari** (`clarityXP +10` saat disegel, `clarityXP +5` saat amplop cahaya terbuka dan dibaca).
- **Mode Pengantar Tidur (*Sleep Wind-Down*)** (`src/components/SleepWindDownModal.tsx`): Layar ekstra redup dengan pilihan timer **5 / 10 / 15 menit**, toggle suara **Hujan Malam**, dan pertanyaan penutup hari opsional (`clarityXP +10`).
- **Suasana & Efek Suaka** (`src/components/WardrobeModal.tsx`): Pengaturan nuansa cahaya Suaka (*Amber Hangat*, *Biru Malam*, *Zamrud Tenang*, *Senja Ungu*), efek kunang-kunang & kelip bintang, serta *override* tema cuaca Suaka.
- **Ambient Soundscape** (`src/utils/soundscape.ts`): Sintesis suara alam berbasis Web Audio API (tanpa file audio eksternal) yang menyesuaikan cuaca dan memberi lonceng halus saat refleksi/pelepasan.

### D. Privasi, Arsip, & Kesiapan Offline
- **Penyimpanan Lokal:** Seluruh state disimpan di `localStorage` (`quietloop_state_v1`) tanpa server/login (`src/utils/storage.ts`).
- **Kunci PIN Privasi 4-Digit** (`src/components/PinLockModal.tsx`): Mengunci layar secara lokal di perangkat.
- **Filter, Pencarian & Jejak Tenang:** Tab filter (`Semua Catatan`, `Masih Berkabut`, `Sudah Jernih`), kolom pencarian kata kunci, dan ringkasan **Jejak Tenang 7 Hari Terakhir** (`src/components/GentleInsights.tsx`).
- **Backup & Impor JSON:** Ekspor cadangan data ke `.json` dan pulihkan kembali dari file `.json`.
- **PWA Offline-Ready:** Dilengkapi `public/manifest.webmanifest`, `public/sw.js`, dan `public/favicon.svg`.

---

## 3. Standar Teknis & Pengujian

- **Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React.
- **Pengujian Otomatis (`src/test/quietloop.test.tsx`):** Vitest + React Testing Library (`jsdom`) dengan `data-testid` konsisten pada seluruh elemen interaktif utama (`note-input`, `mood-select-*`, `submit-note-btn`, `luma-status-badge`, `fog-load-value`, `clarity-xp-value`, `breathing-quest-btn`, `release-note-btn`, `pin-lock-toggle`, dll.).
- **Perintah Utama:**
  - `npm run dev` — Menjalankan server pengembangan lokal.
  - `npx vitest run` — Menjalankan seluruh pengujian unit & integrasi (13/13 lolos).
  - `npm run build` — Melakukan pengecekan TypeScript (`tsc -b`) dan build produksi (`vite build`).
