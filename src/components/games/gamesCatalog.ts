import type { MiniGameCategory, MiniGameId } from '../../types/quietloop'

export interface MiniGameMeta {
  id: MiniGameId
  title: string
  subtitle: string
  category: Exclude<MiniGameCategory, 'all'>
  xp: number
  duration: string
  reducesFog?: boolean
  addsFirefly?: boolean
  lowEnergy?: boolean
}

export const MINIGAME_CATEGORIES: {
  id: MiniGameCategory
  label: string
}[] = [
  { id: 'all', label: 'Semua (11)' },
  { id: 'low_energy', label: 'Energi Rendah / Lelah' },
  { id: 'reaksi', label: 'Reaksi Berkebalikan' },
  { id: 'penuh', label: 'Kepala Penuh & Muter' },
  { id: 'tegang', label: 'Kosong & Tegang' },
]

export const MINIGAMES_CATALOG: MiniGameMeta[] = [
  {
    id: 'jeda_1_detik',
    title: 'Jeda 1 Detik',
    subtitle: 'Beri jarak antara fakta logis & dorongan reaksi yang berkebalikan.',
    category: 'reaksi',
    xp: 10,
    duration: '30–60 dtk',
    reducesFog: true,
  },
  {
    id: 'pangkas_akar',
    title: 'Pangkas Akar Pikiran',
    subtitle: 'Potong cabang di luar kendali dan pilih 1 aksi realistis hari ini.',
    category: 'penuh',
    xp: 15,
    duration: '45–90 dtk',
    reducesFog: true,
  },
  {
    id: 'pemilah_kabut',
    title: 'Pemilah Kabut',
    subtitle: 'Pisahkan 5 kalimat menjadi Fakta Objektif atau Cerita Kepala.',
    category: 'reaksi',
    xp: 15,
    duration: '45–90 dtk',
    reducesFog: true,
  },
  {
    id: 'rakit_napas',
    title: 'Rakit Napas & Kunang-Kunang',
    subtitle: 'Hubungkan titik cahaya seirama napas 4-4-4 untuk melepas kunang-kunang.',
    category: 'tegang',
    xp: 10,
    duration: '40–60 dtk',
    addsFirefly: true,
    lowEnergy: true,
  },
  {
    id: 'timbangan_kendali',
    title: 'Timbangan Kendali',
    subtitle: 'Pilah kekhawatiran ke Dalam Kendali vs. Di Luar Kendali.',
    category: 'penuh',
    xp: 15,
    duration: '45–90 dtk',
    reducesFog: true,
  },
  {
    id: 'teropong_5_tahun',
    title: 'Teropong 5 Tahun',
    subtitle: 'Geser perspektif dari Hari Ini hingga 5 Tahun ke depan.',
    category: 'penuh',
    xp: 10,
    duration: '30–60 dtk',
    reducesFog: true,
  },
  {
    id: 'alih_bahasa',
    title: 'Alih Bahasa Batin',
    subtitle: 'Ubah kritik diri yang keras menjadi bahasa pengamat yang netral.',
    category: 'reaksi',
    xp: 15,
    duration: '45–90 dtk',
    reducesFog: true,
  },
  {
    id: 'radar_tubuh',
    title: 'Radar Tubuh',
    subtitle: 'Cek 5 titik tegang di tubuh dan lepaskan perlahan selama 5 detik.',
    category: 'tegang',
    xp: 10,
    duration: '45–90 dtk',
    lowEnergy: true,
  },
  {
    id: 'botol_esok',
    title: 'Botol Titip Esok',
    subtitle: 'Segel 1–3 pikiran larut malam ke botol kaca & titipkan ke Luma.',
    category: 'penuh',
    xp: 10,
    duration: '30–60 dtk',
  },
  {
    id: 'jejak_bukti',
    title: 'Jejak Bukti Nyata',
    subtitle: 'Rangkai 3 bukti nyata hari ini menjadi rasi bintang di langit Suaka.',
    category: 'tegang',
    xp: 15,
    duration: '45–90 dtk',
  },
  {
    id: 'jalur_lentera',
    title: 'Jalur Lentera ke Garis Finis',
    subtitle: 'Platformer santai menuju Kotak Hadiah untuk membuka bundel micro-quest.',
    category: 'tegang',
    xp: 15,
    duration: '45–90 dtk',
    reducesFog: true,
    lowEnergy: true,
  },
]
