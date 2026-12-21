import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  UnprocessableEntityException,
} from '@nestjs/common'
import { DataStoreService } from '../common/data/data-store.service'
import { ApiMessage } from '../common/http/api-message.decorator'
import { UpdateFamilyAllocationDto, UpdateProfileDto } from './dto/profile.dto'

@Controller('profile')
export class ProfileController {
  constructor(private readonly store: DataStoreService) {}

  @ApiMessage('Get data profile success')
  @Get()
  getProfile() {
    return this.store.profile
  }

  @ApiMessage('Update profile success')
  @Patch()
  updateProfile(@Body() dto: UpdateProfileDto) {
    if (dto.name !== undefined) {
      this.store.profile.name = dto.name.trim()
    }
    if (dto.email !== undefined) {
      this.store.profile.email = dto.email.trim()
    }
    return this.store.profile
  }

  @ApiMessage('Get data family quota success')
  @Get('family')
  getFamily() {
    return this.store.family
  }

  @ApiMessage('Update family allocation success')
  @Patch('family/:id')
  updateFamilyAllocation(@Param('id') id: string, @Body() dto: UpdateFamilyAllocationDto) {
    const member = this.store.family.members.find((item) => item.id === id)
    if (!member) {
      throw new NotFoundException('Anggota keluarga tidak ditemukan.')
    }

    const previous = member.allocationGb
    member.allocationGb = dto.allocationGb
    const total = this.store.family.members.reduce((sum, item) => sum + item.allocationGb, 0)
    if (total > this.store.family.totalGb) {
      member.allocationGb = previous
      throw new UnprocessableEntityException(
        `Total alokasi melebihi kuota keluarga (${this.store.family.totalGb} GB).`,
      )
    }

    return this.store.family
  }
}
