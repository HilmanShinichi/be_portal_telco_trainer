import { Module } from '@nestjs/common'
import { DataModule } from '../common/data/data.module'
import { VouchersController } from './vouchers.controller'

@Module({
  imports: [DataModule],
  controllers: [VouchersController],
})
export class VouchersModule {}
