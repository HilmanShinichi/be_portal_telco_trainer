import { Module } from '@nestjs/common'
import { DataModule } from '../common/data/data.module'
import { PackagesController } from './packages.controller'
import { PackagesService } from './packages.service'

@Module({
  imports: [DataModule],
  controllers: [PackagesController],
  providers: [PackagesService],
})
export class PackagesModule {}
