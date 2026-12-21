import { Module } from '@nestjs/common'
import { DataModule } from '../common/data/data.module'
import { SimController } from './sim.controller'

@Module({
  imports: [DataModule],
  controllers: [SimController],
})
export class SimModule {}
