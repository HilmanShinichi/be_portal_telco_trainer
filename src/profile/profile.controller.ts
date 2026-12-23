import {
  Body,
  ConflictException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  UnprocessableEntityException,
} from '@nestjs/common'
import { DataStoreService } from '../common/data/data-store.service'
import { ApiMessage } from '../common/http/api-message.decorator'
import {
  AddFamilyMemberDto,
  UpdateFamilyAllocationDto,
  UpdateFamilyAllocationsDto,
  UpdateIdentityDto,
  UpdateProfileDto,
} from './dto/profile.dto'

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

  @ApiMessage('Update identity success')
  @Patch('identity')
  updateIdentity(@Body() dto: UpdateIdentityDto) {
    // NIK hanya dipakai untuk verifikasi demo; nilai mentah tidak pernah disimpan.
    this.store.profile.nikMasked = `${dto.nik.slice(0, 2)}${'•'.repeat(10)}${dto.nik.slice(-4)}`
    this.store.profile.nikVerified = true
    return this.store.profile
  }

  @ApiMessage('Get data family quota success')
  @Get('family')
  getFamily() {
    return this.store.family
  }

  @ApiMessage('Add family member success')
  @Post('family')
  addFamilyMember(@Body() dto: AddFamilyMemberDto) {
    const family = this.store.family
    const msisdn = dto.msisdn.trim()
    if (family.members.some((member) => member.msisdn === msisdn)) {
      throw new ConflictException('Nomor ini sudah menjadi anggota keluarga.')
    }
    if (!Number.isInteger(dto.allocationGb)) {
      throw new UnprocessableEntityException('Alokasi kuota harus bilangan bulat (GB).')
    }
    const currentTotal = family.members.reduce((sum, member) => sum + member.allocationGb, 0)
    if (currentTotal + dto.allocationGb > family.totalGb) {
      throw new UnprocessableEntityException(
        `Total alokasi melebihi kuota keluarga (${family.totalGb} GB).`,
      )
    }

    family.members.push({
      id: this.store.nextFamilyMemberId(),
      name: dto.name.trim(),
      role: 'Anggota',
      msisdn,
      allocationGb: dto.allocationGb,
      usedGb: 0,
    })
    return family
  }

  @ApiMessage('Update family allocations success')
  @Patch('family/allocations')
  updateFamilyAllocations(@Body() dto: UpdateFamilyAllocationsDto) {
    const family = this.store.family
    const seenIds = new Set<string>()
    const planned = new Map<string, number>()

    // Validasi seluruh perubahan dulu; tidak ada alokasi yang diterapkan bila satu saja gagal.
    for (const item of dto.allocations) {
      if (seenIds.has(item.id)) {
        throw new UnprocessableEntityException('Alokasi anggota tidak boleh duplikat.')
      }
      seenIds.add(item.id)
      const member = family.members.find((candidate) => candidate.id === item.id)
      if (!member) {
        throw new NotFoundException('Anggota keluarga tidak ditemukan.')
      }
      if (!Number.isInteger(item.allocationGb)) {
        throw new UnprocessableEntityException('Alokasi kuota harus bilangan bulat (GB).')
      }
      if (item.allocationGb < member.usedGb) {
        throw new UnprocessableEntityException('Alokasi tidak boleh kurang dari kuota yang sudah terpakai.')
      }
      planned.set(item.id, item.allocationGb)
    }

    const prospectiveTotal = family.members.reduce(
      (sum, member) => sum + (planned.get(member.id) ?? member.allocationGb),
      0,
    )
    if (prospectiveTotal > family.totalGb) {
      throw new UnprocessableEntityException(
        `Total alokasi melebihi kuota keluarga (${family.totalGb} GB).`,
      )
    }

    for (const member of family.members) {
      const nextAllocation = planned.get(member.id)
      if (nextAllocation !== undefined) {
        member.allocationGb = nextAllocation
      }
    }
    return family
  }

  @ApiMessage('Update family allocation success')
  @Patch('family/:id')
  updateFamilyAllocation(@Param('id') id: string, @Body() dto: UpdateFamilyAllocationDto) {
    const member = this.store.family.members.find((item) => item.id === id)
    if (!member) {
      throw new NotFoundException('Anggota keluarga tidak ditemukan.')
    }
    if (!Number.isInteger(dto.allocationGb)) {
      throw new UnprocessableEntityException('Alokasi kuota harus bilangan bulat (GB).')
    }
    if (dto.allocationGb < member.usedGb) {
      throw new UnprocessableEntityException('Alokasi tidak boleh kurang dari kuota yang sudah terpakai.')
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
