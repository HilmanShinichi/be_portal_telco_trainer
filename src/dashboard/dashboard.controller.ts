import { Controller, Get, NotFoundException, Query } from '@nestjs/common'
import { DataStoreService } from '../common/data/data-store.service'
import { ApiMessage } from '../common/http/api-message.decorator'

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly store: DataStoreService) {}

  @ApiMessage('Get data msisdn success')
  @Get('msisdn')
  getMsisdnList() {
    return this.store.lines.map(({ msisdn, label, type }) => ({ msisdn, label, type }))
  }

  @ApiMessage('Get data kuota success')
  @Get('usage')
  getUsage(@Query('msisdn') msisdn?: string) {
    const line = this.store.lines.find((item) => item.msisdn === msisdn)
    if (!line) {
      throw new NotFoundException('Nomor MSISDN tidak ditemukan.')
    }
    return line
  }
}
