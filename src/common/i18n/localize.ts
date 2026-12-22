import type { Request } from 'express'

export type Lang = 'id' | 'en'

/** Ambil bahasa dari header Accept-Language; default Indonesia. */
export function resolveRequestLanguage(request?: Pick<Request, 'headers'>): Lang {
  const raw = request?.headers?.['accept-language']
  const value = Array.isArray(raw) ? raw[0] : raw
  if (!value) return 'id'
  const preferred = value.split(',')[0]?.trim().toLowerCase() ?? ''
  return preferred.startsWith('en') ? 'en' : 'id'
}

/**
 * Terjemahan pesan error/validasi/sukses dari bahasa Indonesia ke Inggris.
 * Dipakai oleh filter & interceptor agar response mengikuti Accept-Language.
 */
const MESSAGE_TRANSLATIONS: Record<string, string> = {
  'Terjadi kesalahan pada server.': 'An error occurred on the server.',
  'Data tidak valid.': 'Invalid data.',
  'Kode OTP salah. Gunakan 123456 untuk mode demo.': 'Incorrect OTP code. Use 123456 in demo mode.',
  'Nomor berhasil diverifikasi.': 'Number verified successfully.',
  'Password salah.': 'Incorrect password.',
  'Nomor HP atau password salah.': 'Incorrect mobile number or password.',
  'Nomor HP atau kode OTP salah.': 'Incorrect mobile number or OTP code.',
  'Berhasil keluar.': 'Logged out successfully.',
  'Sesi tidak ditemukan.': 'Session not found.',
  'Sesi tidak valid.': 'Invalid session.',
  'Sesi kedaluwarsa.': 'Session expired.',
  'Nomor HP wajib diisi.': 'Mobile number is required.',
  'Nomor HP Indonesia tidak valid.': 'Invalid Indonesian mobile number.',
  'Nomor HP tidak valid.': 'Invalid mobile number.',
  'Password wajib diisi.': 'Password is required.',
  'Password minimal 8 karakter.': 'Password must be at least 8 characters.',
  'Kode OTP wajib diisi.': 'OTP code is required.',
  'Kode OTP harus 6 digit angka.': 'OTP code must be 6 digits.',
  'Password tidak valid.': 'Invalid password.',
  'Kode OTP tidak valid.': 'Invalid OTP code.',
  'Nama tidak valid.': 'Invalid name.',
  'Nama minimal 3 karakter.': 'Name must be at least 3 characters.',
  'Email tidak valid.': 'Invalid email.',
  'Format email tidak valid.': 'Invalid email format.',
  'Alokasi kuota tidak valid.': 'Invalid quota allocation.',
  'Tipe SIM tidak valid.': 'Invalid SIM type.',
  'Nomor perdana wajib dipilih.': 'SIM number is required.',
  'Paket awal wajib dipilih.': 'Starter package is required.',
  'Alamat pengiriman tidak valid.': 'Invalid shipping address.',
  'Metode pembayaran wajib dipilih.': 'Payment method is required.',
  'NIK wajib diisi.': 'NIK is required.',
  'NIK harus 16 digit angka.': 'NIK must be 16 digits.',
  'Nomor KK wajib diisi.': 'KK number is required.',
  'Nomor KK harus 16 digit angka.': 'KK number must be 16 digits.',
  'Kode voucher wajib diisi.': 'Voucher code is required.',
  'Kode voucher harus 8–16 karakter.': 'Voucher code must be 8–16 characters.',
  'Nominal top-up tidak valid.': 'Invalid top-up amount.',
  'Nominal top-up minimal Rp10.000.': 'Minimum top-up amount is Rp10,000.',
  'Metode pembayaran tidak dikenal.': 'Unknown payment method.',
  'Nomor MSISDN tidak ditemukan.': 'MSISDN number not found.',
  'Paket tidak ditemukan.': 'Package not found.',
  'Paket ini sudah aktif.': 'This package is already active.',
  'Pembayaran tidak ditemukan.': 'Payment not found.',
  'Anggota keluarga tidak ditemukan.': 'Family member not found.',
  'Nomor ini sudah menjadi anggota keluarga.': 'This number is already a family member.',
  'Alokasi kuota harus bilangan bulat (GB).': 'Quota allocation must be a whole number (GB).',
  'Alokasi anggota tidak boleh duplikat.': 'Family member allocations cannot be duplicated.',
  'Alokasi tidak boleh kurang dari kuota yang sudah terpakai.':
    'Allocation cannot be less than quota already used.',
  'Nomor perdana tidak tersedia.': 'SIM number is unavailable.',
  'Pesanan tidak ditemukan.': 'Order not found.',
  'Kode voucher sudah kedaluwarsa.': 'Voucher code has expired.',
  'Kode voucher sudah pernah ditukar.': 'Voucher code has already been redeemed.',
}

/** Pola pesan dinamis (mengandung nomor/ID/nominal) Indonesia → Inggris. */
const MESSAGE_PATTERNS: Array<[RegExp, string]> = [
  [/Kode OTP dikirim ke (08\d+)\./g, 'OTP code sent to $1.'],
  [/Kode OTP baru dikirim ke (08\d+)\./g, 'New OTP code sent to $1.'],
  [/Top-up Rp([\d.]+) berhasil\./g, 'Top-up Rp$1 successful.'],
  [
    /Voucher ([A-Z0-9]+) berhasil ditukar\. Saldo \+Rp([\d.]+)\./g,
    'Voucher $1 redeemed. Balance +Rp$2.',
  ],
  [/Aktivasi kartu ([A-Z0-9-]+) berhasil\./g, 'Card activation for $1 successful.'],
  [
    /Total alokasi melebihi kuota keluarga \((\d+) GB\)\./g,
    'Total allocation exceeds family quota ($1 GB).',
  ],
]

const SORTED_MESSAGE_KEYS = Object.keys(MESSAGE_TRANSLATIONS).sort((a, b) => b.length - a.length)

/** Terjemahkan pesan error/validasi (bisa berisi beberapa kalimat tergabung). */
export function localizeMessage(lang: Lang, message: string): string {
  if (lang === 'id') return message
  let result = message
  for (const key of SORTED_MESSAGE_KEYS) {
    if (result.includes(key)) {
      result = result.replaceAll(key, MESSAGE_TRANSLATIONS[key])
    }
  }
  for (const [pattern, replacement] of MESSAGE_PATTERNS) {
    result = result.replace(pattern, replacement)
  }
  return result
}

/** Terjemahan nilai data dummy (label, tipe, deskripsi, langkah pelacakan, dll). */
const DATA_TRANSLATIONS: Record<string, string> = {
  Utama: 'Primary',
  Kerja: 'Work',
  Pascabayar: 'Postpaid',
  Prabayar: 'Prepaid',
  Anggota: 'Member',
  Sen: 'Mon',
  Sel: 'Tue',
  Rab: 'Wed',
  Kam: 'Thu',
  Jum: 'Fri',
  Sab: 'Sat',
  Min: 'Sun',
  'Cocok untuk pemakaian harian ringan.': 'Great for light daily use.',
  'Kuota besar untuk streaming dan kerja.': 'Large quota for streaming and work.',
  'Bisa dibagi ke anggota keluarga.': 'Can be shared with family members.',
  'Kuota utama + 100 menit telepon.': 'Main quota + 100 call minutes.',
  'Isi Dompet Pulsa (QRIS)': 'Wallet Top-up (QRIS)',
  'Beli Paket Freedom Lite 20GB': 'Buy Package Freedom Lite 20GB',
  'Pesanan Dibayar': 'Order Paid',
  'Dikemas di Gudang': 'Packed at Warehouse',
  'Diterima Pelanggan': 'Delivered to Customer',
  'eSIM Diterbitkan': 'eSIM Issued',
  'QR Aktivasi Dikirim ke Email': 'Activation QR Sent to Email',
  'eSIM Aktif di Perangkat': 'eSIM Active on Device',
}

const DATA_PATTERNS: Array<[RegExp, string]> = [
  [/^Isi Dompet Pulsa \(([A-Z]+)\)$/, 'Wallet Top-up ($1)'],
  [/^Beli Paket (.+)$/, 'Buy Package $1'],
  [/^Dalam Pengiriman \((.+)\)$/, 'In Transit ($1)'],
]

function localizeDataString(lang: Lang, value: string): string {
  if (lang === 'id') return value
  const exact = DATA_TRANSLATIONS[value]
  if (exact !== undefined) return exact
  const localizedMessage = localizeMessage(lang, value)
  if (localizedMessage !== value) return localizedMessage
  for (const [pattern, replacement] of DATA_PATTERNS) {
    if (pattern.test(value)) return value.replace(pattern, replacement)
  }
  return value
}

/** Terjemahkan seluruh string di dalam payload data secara rekursif. */
export function localizeDataValue<T>(lang: Lang, value: T): T {
  if (lang === 'id' || value === null || value === undefined) return value
  if (typeof value === 'string') return localizeDataString(lang, value) as T
  if (Array.isArray(value)) {
    return value.map((item) => localizeDataValue(lang, item)) as T
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).map(([key, item]) => [
      key,
      localizeDataValue(lang, item),
    ])
    return Object.fromEntries(entries) as T
  }
  return value
}
