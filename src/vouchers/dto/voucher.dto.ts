import { Transform } from 'class-transformer'
import { IsOptional, IsString, Length } from 'class-validator'

export class RedeemVoucherDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsString({ message: 'Kode voucher wajib diisi.' })
  @Length(8, 16, { message: 'Kode voucher harus 8–16 karakter.' })
  code!: string

  @IsOptional()
  @IsString()
  msisdn?: string
}
