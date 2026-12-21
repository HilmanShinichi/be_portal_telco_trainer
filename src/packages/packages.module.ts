import { Module } from '@nestjs/common'
import { DataModule } from '../common/data/data.module'
import { PackagesController } from './packages.controller'

@Module({
  imports: [DataModule],
  controllers: [PackagesController],
})
export class PackagesModule {}
