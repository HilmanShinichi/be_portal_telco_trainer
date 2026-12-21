import { IsOptional, IsString, Matches, MinLength } from 'class-validator'

export const MSISDN_PATTERN = /^08\d{8,12}$/

export class RegisterDto {
  @IsString({ message: 'Nomor HP wajib diisi.' })
  @Matches(MSISDN_PATTERN, { message: 'Nomor HP Indonesia tidak valid.' })
  msisdn!: string

  @IsString({ message: 'Password wajib diisi.' })
  @MinLength(8, { message: 'Password minimal 8 karakter.' })
  password!: string
}

export class RequestOtpDto {
  @IsString({ message: 'Nomor HP wajib diisi.' })
  @Matches(MSISDN_PATTERN, { message: 'Nomor HP Indonesia tidak valid.' })
  msisdn!: string
}

export class VerifyOtpDto {
  @IsString({ message: 'Nomor HP wajib diisi.' })
  @Matches(MSISDN_PATTERN, { message: 'Nomor HP Indonesia tidak valid.' })
  msisdn!: string

  @IsString({ message: 'Kode OTP wajib diisi.' })
  @Matches(/^\d{6}$/, { message: 'Kode OTP harus 6 digit angka.' })
  otp!: string
}

export class LoginDto {
  @IsString({ message: 'Nomor HP wajib diisi.' })
  @Matches(MSISDN_PATTERN, { message: 'Nomor HP tidak valid.' })
  msisdn!: string

  @IsOptional()
  @IsString({ message: 'Password tidak valid.' })
  password?: string

  @IsOptional()
  @IsString({ message: 'Kode OTP tidak valid.' })
  otp?: string
}
