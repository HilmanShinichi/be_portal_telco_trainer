import { Injectable } from '@nestjs/common'

export type UsagePoint = { day: string; gb: number }

export type PackageRecord = {
  id: string
  name: string
  price: number
  quotaGb: number
  validityDays: number
  description: string
  isFavorite: boolean
}

export type ActivePackageRecord = {
  packageId: string
  /** Nama paket lengkap dari katalog, mis. "Super Stream 60GB". */
  name: string
  quotaGb: number
  quotaLeftGb: number
  validityDays: number
}

export type LineRecord = {
  msisdn: string
  label: string
  type: string
  plan: string
  quotaTotalGb: number
  quotaLeftGb: number
  activeDays: number
  balance: number
  usage: UsagePoint[]
  activePackages: ActivePackageRecord[]
}

export type PackagePurchaseStatus = 'pending' | 'success' | 'expired'

export type PackagePurchaseRecord = {
  reference: string
  packageId: string
  packageName: string
  amount: number
  quotaGb: number
  validityDays: number
  method: 'qris'
  status: PackagePurchaseStatus
  createdAt: string
  expiresAt: string
}

export type TransactionRecord = {
  id: string
  title: string
  amount: number
  type: 'credit' | 'debit'
  status: 'success' | 'pending' | 'failed'
  createdAt: string
}

export type ProfileRecord = {
  name: string
  email: string
  msisdn: string
  nikMasked: string
  nikVerified: boolean
}

export type FamilyMemberRecord = {
  id: string
  name: string
  role: string
  msisdn: string
  allocationGb: number
  /** Kuota yang sudah terpakai anggota ini; sisa selalu dihitung dari alokasi - terpakai. */
  usedGb: number
}

export type FamilyRecord = {
  totalGb: number
  members: FamilyMemberRecord[]
}

export type OrderRecord = {
  type: 'physical' | 'esim'
  msisdn: string
  total: number
  resi: string
  paymentMethod: string
}

const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const toUsage = (bars: number[]): UsagePoint[] => bars.map((gb, i) => ({ day: DAYS[i], gb }))

/**
 * Penyimpanan dummy in-memory. Restart server untuk mereset data.
 * Jangan pernah menaruh password/OTP mentah/NIK/KK di sini.
 */
@Injectable()
export class DataStoreService {
  readonly packages: PackageRecord[] = [
    {
      id: 'pkg-01',
      name: 'Freedom Lite 20GB',
      price: 55000,
      quotaGb: 20,
      validityDays: 30,
      description: 'Cocok untuk pemakaian harian ringan.',
      isFavorite: true,
    },
    {
      id: 'pkg-02',
      name: 'Super Stream 60GB',
      price: 115000,
      quotaGb: 60,
      validityDays: 30,
      description: 'Kuota besar untuk streaming dan kerja.',
      isFavorite: false,
    },
    {
      id: 'pkg-03',
      name: 'Family Max 120GB',
      price: 189000,
      quotaGb: 120,
      validityDays: 30,
      description: 'Bisa dibagi ke anggota keluarga.',
      isFavorite: false,
    },
    {
      id: 'pkg-04',
      name: 'Work Combo 25GB',
      price: 75000,
      quotaGb: 25,
      validityDays: 30,
      description: 'Kuota utama + 100 menit telepon.',
      isFavorite: false,
    },
  ]

  readonly lines: LineRecord[] = [
    {
      msisdn: '081234567890',
      label: 'Utama',
      type: 'Pascabayar',
      plan: 'Super Stream 60GB',
      quotaTotalGb: 60,
      quotaLeftGb: 42.5,
      activeDays: 18,
      balance: 125000,
      usage: toUsage([1.8, 2.1, 1.5, 2.4, 2.9, 3.6, 3.2]),
      activePackages: [
        { packageId: 'pkg-02', name: 'Super Stream 60GB', quotaGb: 60, quotaLeftGb: 42.5, validityDays: 18 },
      ],
    },
    {
      msisdn: '081399881122',
      label: 'Kerja',
      type: 'Prabayar',
      plan: 'Work Combo 25GB',
      quotaTotalGb: 25,
      quotaLeftGb: 18.2,
      activeDays: 9,
      balance: 50000,
      usage: toUsage([1.5, 2.8, 2.2, 3.1, 1.9, 0.8, 1.2]),
      activePackages: [
        { packageId: 'pkg-04', name: 'Work Combo 25GB', quotaGb: 25, quotaLeftGb: 18.2, validityDays: 9 },
      ],
    },
    {
      msisdn: '085244110099',
      label: 'Tablet',
      type: 'Data Only',
      plan: 'Max Data Tab 120GB',
      quotaTotalGb: 120,
      quotaLeftGb: 88,
      activeDays: 24,
      balance: 10000,
      usage: toUsage([9.0, 11.4, 8.2, 12.1, 10.5, 13.0, 9.8]),
      activePackages: [
        { packageId: 'legacy-tab', name: 'Max Data Tab 120GB', quotaGb: 120, quotaLeftGb: 88, validityDays: 24 },
      ],
    },
  ]

  readonly transactions: TransactionRecord[] = [
    {
      id: 'trx-014',
      title: 'Isi Dompet Pulsa (QRIS)',
      amount: 100000,
      type: 'credit',
      status: 'success',
      createdAt: '2026-12-18T09:12:00.000Z',
    },
    {
      id: 'trx-013',
      title: 'Beli Paket Freedom Lite 20GB',
      amount: 55000,
      type: 'debit',
      status: 'success',
      createdAt: '2026-12-15T13:40:00.000Z',
    },
    {
      id: 'trx-012',
      title: 'Redeem Voucher TELCOHEMAT',
      amount: 25000,
      type: 'credit',
      status: 'success',
      createdAt: '2026-12-10T08:05:00.000Z',
    },
  ]

  readonly profile: ProfileRecord = {
    name: 'Budi Santoso',
    email: 'budi.santoso@example.com',
    msisdn: '081234567890',
    nikMasked: '••••••••••••1234',
    nikVerified: true,
  }

  readonly family: FamilyRecord = {
    totalGb: 100,
    members: [
      // Angka mengikuti screen Stitch: alokasi 40/35/25 (=100), terpakai 18/12/6 (=36).
      { id: 'fam-1', name: 'Budi Santoso', role: 'Admin', msisdn: '081234567890', allocationGb: 40, usedGb: 18 },
      { id: 'fam-2', name: 'Siti Aminah', role: 'Anggota', msisdn: '081300001234', allocationGb: 35, usedGb: 12 },
      { id: 'fam-3', name: 'Raka Pratama', role: 'Anggota', msisdn: '085700009876', allocationGb: 25, usedGb: 6 },
    ],
  }

  readonly simNumbers: string[] = ['081277008811', '081277009922', '081355004433']
  readonly orders = new Map<string, OrderRecord>()
  readonly voucherUsed = new Set<string>()
  readonly packagePurchases: PackagePurchaseRecord[] = []

  private purchaseSeq = 0

  nextPurchaseReference(): string {
    this.purchaseSeq += 1
    return `QRIS-${String(this.purchaseSeq).padStart(6, '0')}`
  }

  nextTransactionId(): string {
    return `trx-${String(this.transactions.length + 1).padStart(3, '0')}`
  }

  nextFamilyMemberId(): string {
    const highest = this.family.members.reduce((max, member) => {
      const numeric = Number(member.id.replace(/\D/g, ''))
      return Number.isFinite(numeric) ? Math.max(max, numeric) : max
    }, 0)
    return `fam-${highest + 1}`
  }

  /** Saldo dompet selalu mengikuti line utama (nomor yang sedang login). */
  mainLine(): LineRecord {
    return this.lines[0]
  }
}
