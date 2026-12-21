import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common'
import { DataStoreService } from '../common/data/data-store.service'
import { ApiMessage } from '../common/http/api-message.decorator'
import { CreatePaymentDto } from './dto/wallet.dto'

@Controller('wallet')
export class WalletController {
  constructor(private readonly store: DataStoreService) {}

  @ApiMessage('Get data balance success')
  @Get('balance')
  getBalance() {
    return { balance: this.store.mainLine().balance, updatedAt: new Date().toISOString() }
  }

  @ApiMessage('Get data transactions success')
  @Get('transactions')
  getTransactions() {
    return [...this.store.transactions].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }

  @ApiMessage('Create payment success')
  @HttpCode(HttpStatus.OK)
  @Post('payments')
  createPayment(@Body() dto: CreatePaymentDto) {
    this.store.mainLine().balance += dto.amount
    this.store.transactions.unshift({
      id: `trx-${Date.now()}`,
      title: `Isi Dompet Pulsa (${dto.method.toUpperCase()})`,
      amount: dto.amount,
      type: 'credit',
      status: 'success',
      createdAt: new Date().toISOString(),
    })

    const reference =
      dto.method === 'va' ? 'VA 8808 1234 5678 9012' : dto.method === 'qris' ? 'QRIS-TRX-2026' : 'CC-TOKEN-OK'

    return {
      message: `Top-up Rp${dto.amount.toLocaleString('id-ID')} berhasil.`,
      reference,
      amount: dto.amount,
      method: dto.method,
    }
  }
}
