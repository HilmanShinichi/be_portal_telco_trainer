import { Body, ConflictException, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common'
import { DataStoreService } from '../common/data/data-store.service'
import { ApiMessage } from '../common/http/api-message.decorator'
import { RedeemVoucherDto } from './dto/voucher.dto'

@Controller('vouchers')
export class VouchersController {
  constructor(private readonly store: DataStoreService) {}

  @ApiMessage('Redeem voucher success')
  @HttpCode(HttpStatus.OK)
  @Post('redeem')
  redeem(@Body() dto: RedeemVoucherDto) {
    if (dto.code === 'EXPIRED2026') {
      throw new ConflictException('Kode voucher sudah kedaluwarsa.')
    }
    if (this.store.voucherUsed.has(dto.code)) {
      throw new ConflictException('Kode voucher sudah pernah ditukar.')
    }

    this.store.voucherUsed.add(dto.code)
    const bonus = 50000
    this.store.mainLine().balance += bonus
    this.store.transactions.unshift({
      id: `trx-${Date.now()}`,
      title: `Redeem Voucher ${dto.code}`,
      amount: bonus,
      type: 'credit',
      status: 'success',
      createdAt: new Date().toISOString(),
    })

    return { message: `Voucher ${dto.code} berhasil ditukar. Saldo +Rp${bonus.toLocaleString('id-ID')}.` }
  }
}
