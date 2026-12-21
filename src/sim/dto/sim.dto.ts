import { IsIn, IsObject, IsOptional, IsString, Matches, MinLength } from 'class-validator'

export class CreateSimOrderDto {
  @IsIn(['physical', 'esim'], { message: 'Tipe SIM tidak valid.' })
  type!: 'physical' | 'esim'

  @IsString({ message: 'Nomor perdana wajib dipilih.' })
  msisdn!: string

  @IsString({ message: 'Paket awal wajib dipilih.' })
  @MinLength(1, { message: 'Paket awal wajib dipilih.' })
  packageId!: string

  @IsOptional()
  @IsObject({ message: 'Alamat pengiriman tidak valid.' })
  address?: Record<string, unknown>

  @IsString({ message: 'Metode pembayaran wajib dipilih.' })
  @MinLength(1, { message: 'Metode pembayaran wajib dipilih.' })
  paymentMethod!: string
}

export class ActivateSimDto {
  @IsString({ message: 'NIK wajib diisi.' })
  @Matches(/^\d{16}$/, { message: 'NIK harus 16 digit angka.' })
  nik!: string

  @IsString({ message: 'Nomor KK wajib diisi.' })
  @Matches(/^\d{16}$/, { message: 'Nomor KK harus 16 digit angka.' })
  kk!: string
}
