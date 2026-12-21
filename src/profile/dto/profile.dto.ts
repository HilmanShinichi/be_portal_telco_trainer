import { IsEmail, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator'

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

export class UpdateFamilyAllocationDto {
  @IsNumber({}, { message: 'Alokasi kuota tidak valid.' })
  @Min(0, { message: 'Alokasi kuota tidak valid.' })
  allocationGb!: number
}
