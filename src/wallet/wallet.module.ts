import { Module } from '@nestjs/common'
import { DataModule } from '../common/data/data.module'
import { WalletController } from './wallet.controller'

@Module({
  imports: [DataModule],
  controllers: [WalletController],
})
export class WalletModule {}
