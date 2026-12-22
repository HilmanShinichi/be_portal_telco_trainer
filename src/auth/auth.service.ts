import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common'
import { DataStoreService } from '../common/data/data-store.service'
import type { LoginDto, RegisterDto, RequestOtpDto, VerifyOtpDto } from './dto/auth.dto'

const DEMO_PASSWORD = 'Phincon123$'

export const SESSION_COOKIE = 'telco_session'
export const SESSION_MAX_AGE_MS = 1000 * 60 * 60 * 8

@Injectable()
export class AuthService {
  constructor(private readonly store: DataStoreService) {}

  createSessionToken(msisdn: string): string {
    return Buffer.from(`${msisdn}:${Date.now()}`).toString('base64url')
  }

  sessionFromToken(token?: string) {
    if (!token) {
      throw new UnauthorizedException('Sesi tidak ditemukan.')
    }
    const [msisdn, issuedAtRaw] = Buffer.from(token, 'base64url').toString('utf8').split(':')
    const issuedAt = Number(issuedAtRaw)
    if (!msisdn || !Number.isFinite(issuedAt) || msisdn !== this.store.profile.msisdn) {
      throw new UnauthorizedException('Sesi tidak valid.')
    }
    const now = Date.now()
    if (now - issuedAt > SESSION_MAX_AGE_MS || issuedAt > now + 60_000) {
      throw new UnauthorizedException('Sesi kedaluwarsa.')
    }
    return { name: this.store.profile.name, msisdn }
  }

  register(dto: RegisterDto) {
    return { message: `Kode OTP dikirim ke ${dto.msisdn}.`, msisdn: dto.msisdn }
  }

  requestOtp(dto: RequestOtpDto) {
    return { message: `Kode OTP baru dikirim ke ${dto.msisdn}.` }
  }

  verifyOtp(dto: VerifyOtpDto) {
    if (dto.otp !== '123456') {
      throw new BadRequestException('Kode OTP salah. Gunakan 123456 untuk mode demo.')
    }
    return { message: 'Nomor berhasil diverifikasi.' }
  }

  login(dto: LoginDto) {
    const isOtpLogin = dto.otp !== undefined
    if (dto.msisdn !== this.store.profile.msisdn) {
      throw new UnauthorizedException(
        isOtpLogin ? 'Nomor HP atau kode OTP salah.' : 'Nomor HP atau password salah.',
      )
    }

    if (isOtpLogin) {
      if (dto.otp !== '123456') {
        throw new UnauthorizedException('Kode OTP salah. Gunakan 123456 untuk mode demo.')
      }
    } else if (dto.password !== DEMO_PASSWORD) {
      throw new UnauthorizedException('Password salah.')
    }

    return { name: this.store.profile.name, msisdn: dto.msisdn }
  }
}
