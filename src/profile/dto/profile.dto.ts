import {
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator'
import { Type } from 'class-transformer'
import { MSISDN_PATTERN } from '../../auth/dto/auth.dto'

export class UpdateProfileDto {
  @IsOptional()
  @IsString({ message: 'Nama tidak valid.' })
  @MinLength(3, { message: 'Nama minimal 3 karakter.' })
  name?: string

  @IsOptional()
  @IsString({ message: 'Email tidak valid.' })
  @IsEmail({}, { message: 'Format email tidak valid.' })
  email?: string
}

export class UpdateIdentityDto {
  @IsString({ message: 'NIK wajib diisi.' })
  @Matches(/^\d{16}$/, { message: 'NIK harus 16 digit angka.' })
  nik!: string
}

export class UpdateFamilyAllocationDto {
  @IsNumber({}, { message: 'Alokasi kuota tidak valid.' })
  @Min(0, { message: 'Alokasi kuota tidak valid.' })
  allocationGb!: number
}

export class AddFamilyMemberDto {
  @IsString({ message: 'Nama tidak valid.' })
  @MinLength(3, { message: 'Nama minimal 3 karakter.' })
  name!: string

  @IsString({ message: 'Nomor HP wajib diisi.' })
  @Matches(MSISDN_PATTERN, { message: 'Nomor HP Indonesia tidak valid.' })
  msisdn!: string

  @IsNumber({}, { message: 'Alokasi kuota tidak valid.' })
  @Min(0, { message: 'Alokasi kuota tidak valid.' })
  allocationGb!: number
}

export class FamilyAllocationItemDto {
  @IsString({ message: 'Anggota keluarga tidak ditemukan.' })
  id!: string

  @IsNumber({}, { message: 'Alokasi kuota tidak valid.' })
  @Min(0, { message: 'Alokasi kuota tidak valid.' })
  allocationGb!: number
}

export class UpdateFamilyAllocationsDto {
  @IsArray({ message: 'Alokasi kuota tidak valid.' })
  @ArrayMinSize(1, { message: 'Alokasi kuota tidak valid.' })
  @ValidateNested({ each: true })
  @Type(() => FamilyAllocationItemDto)
  allocations!: FamilyAllocationItemDto[]
}
