import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { DataStoreService, type PackagePurchaseRecord } from '../common/data/data-store.service'

const PURCHASE_TTL_MS = 1000 * 60 * 5
/** Mode demo: pembayaran QRIS dianggap diterima setelah jeda ini sejak QR dibuat. */
const AUTO_SUCCESS_AFTER_MS = 15000

@Injectable()
export class PackagesService {
  constructor(private readonly store: DataStoreService) {}

  createPurchase(packageId: string) {
    const pkg = this.store.packages.find((item) => item.id === packageId)
    if (!pkg) {
      throw new NotFoundException('Paket tidak ditemukan.')
    }

    const mainLine = this.store.mainLine()
    if (mainLine.activePackages.some((item) => item.packageId === pkg.id)) {
      throw new ConflictException('Paket ini sudah aktif.')
    }

    const now = Date.now()
    const pending = this.store.packagePurchases.find(
      (item) =>
        item.packageId === pkg.id &&
        item.status === 'pending' &&
        new Date(item.expiresAt).getTime() > now,
    )
    if (pending) {
      return { ...pending, qrPayload: this.qrPayload(pending) }
    }

    const record: PackagePurchaseRecord = {
      reference: this.store.nextPurchaseReference(),
      packageId: pkg.id,
      packageName: pkg.name,
      amount: pkg.price,
      quotaGb: pkg.quotaGb,
      validityDays: pkg.validityDays,
      method: 'qris',
      status: 'pending',
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + PURCHASE_TTL_MS).toISOString(),
    }
    this.store.packagePurchases.push(record)
    return { ...record, qrPayload: this.qrPayload(record) }
  }

  getPurchaseStatus(reference: string) {
    const record = this.store.packagePurchases.find((item) => item.reference === reference)
    if (!record) {
      throw new NotFoundException('Pembayaran tidak ditemukan.')
    }
    this.settle(record)
    return { ...record }
  }

  private qrPayload(record: PackagePurchaseRecord): string {
    return `TELCO-QRIS://${record.reference}/${record.packageId}/${record.amount}`
  }

  /** Terapkan pembayaran demo: pending -> success (setelah jeda demo) atau expired. */
  private settle(record: PackagePurchaseRecord) {
    if (record.status !== 'pending') return

    const now = Date.now()
    if (now > new Date(record.expiresAt).getTime()) {
      record.status = 'expired'
      return
    }
    if (now - new Date(record.createdAt).getTime() < AUTO_SUCCESS_AFTER_MS) {
      return
    }

    record.status = 'success'
    const mainLine = this.store.mainLine()
    if (!mainLine.activePackages.some((item) => item.packageId === record.packageId)) {
      mainLine.activePackages.push({
        packageId: record.packageId,
        name: record.packageName,
        quotaGb: record.quotaGb,
        quotaLeftGb: record.quotaGb,
        validityDays: record.validityDays,
      })
    }
    mainLine.quotaTotalGb += record.quotaGb
    mainLine.quotaLeftGb += record.quotaGb
    this.store.transactions.unshift({
      id: this.store.nextTransactionId(),
      title: `Beli Paket ${record.packageName} (QRIS)`,
      amount: record.amount,
      type: 'debit',
      status: 'success',
      createdAt: new Date(now).toISOString(),
    })
  }
}
