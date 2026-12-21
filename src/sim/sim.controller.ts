import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  UnprocessableEntityException,
} from '@nestjs/common'
import { DataStoreService } from '../common/data/data-store.service'
import { ApiMessage } from '../common/http/api-message.decorator'
import { ActivateSimDto, CreateSimOrderDto } from './dto/sim.dto'

@Controller('sim')
export class SimController {
  constructor(private readonly store: DataStoreService) {}

  @ApiMessage('Get data sim numbers success')
  @Get('numbers')
  getNumbers() {
    return this.store.simNumbers.map((msisdn) => ({ msisdn }))
  }

  @ApiMessage('Create sim order success')
  @HttpCode(HttpStatus.OK)
  @Post('orders')
  createOrder(@Body() dto: CreateSimOrderDto) {
    if (!this.store.simNumbers.includes(dto.msisdn)) {
      throw new UnprocessableEntityException('Nomor perdana tidak tersedia.')
    }

    const total = dto.type === 'physical' ? 35000 : 20000
    const orderId = `ORD-${Date.now().toString().slice(-6)}`
    this.store.orders.set(orderId, {
      type: dto.type,
      msisdn: dto.msisdn,
      total,
      resi: dto.type === 'physical' ? 'JNE123456789' : 'ESIM-QR-ACTIVATION',
      paymentMethod: dto.paymentMethod,
    })

    return { orderId, total, paymentMethod: dto.paymentMethod }
  }

  @ApiMessage('Get tracking success')
  @Get('orders/:id/tracking')
  trackOrder(@Param('id') id: string) {
    const order = this.store.orders.get(id)
    if (!order) {
      throw new NotFoundException('Pesanan tidak ditemukan.')
    }

    const steps =
      order.type === 'physical'
        ? [
            { label: 'Pesanan Dibayar', status: 'done' as const },
            { label: 'Dikemas di Gudang', status: 'done' as const },
            { label: `Dalam Pengiriman (${order.resi})`, status: 'current' as const },
            { label: 'Diterima Pelanggan', status: 'todo' as const },
          ]
        : [
            { label: 'Pesanan Dibayar', status: 'done' as const },
            { label: 'eSIM Diterbitkan', status: 'done' as const },
            { label: 'QR Aktivasi Dikirim ke Email', status: 'current' as const },
            { label: 'eSIM Aktif di Perangkat', status: 'todo' as const },
          ]

    return { orderId: id, resi: order.resi, steps }
  }

  @ApiMessage('Activate sim success')
  @HttpCode(HttpStatus.OK)
  @Post('orders/:id/activate')
  activate(@Param('id') id: string, @Body() _dto: ActivateSimDto) {
    if (!this.store.orders.has(id)) {
      throw new NotFoundException('Pesanan tidak ditemukan.')
    }
    // Data NIK/KK sengaja tidak disimpan di store dummy.
    return { message: `Aktivasi kartu ${id} berhasil.` }
  }
}
