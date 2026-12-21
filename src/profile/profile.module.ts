import { Module } from '@nestjs/common'
import { DataModule } from '../common/data/data.module'
import { ProfileController } from './profile.controller'

@Module({
  imports: [DataModule],
  controllers: [ProfileController],
})
export class ProfileModule {}
