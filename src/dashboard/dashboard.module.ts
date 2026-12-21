import { Module } from '@nestjs/common'
import { DataModule } from '../common/data/data.module'
import { DashboardController } from './dashboard.controller'

@Module({
  imports: [DataModule],
  controllers: [DashboardController],
})
export class DashboardModule {}
