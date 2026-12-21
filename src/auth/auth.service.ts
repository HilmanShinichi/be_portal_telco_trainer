import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common'
import { DataStoreService } from '../common/data/data-store.service'
import type { LoginDto, RegisterDto, RequestOtpDto, VerifyOtpDto } from './dto/auth.dto'

@Injectable()
export class AuthService {
  constructor(private readonly store: DataStoreService) {}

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
    if (dto.otp !== undefined) {
      if (dto.otp !== '123456') {
        throw new UnauthorizedException('Kode OTP salah. Gunakan 123456 untuk mode demo.')
      }
    } else if (typeof dto.password !== 'string' || dto.password.length < 8) {
      throw new UnauthorizedException('Password salah. Minimal 8 karakter (mode demo).')
    }

    return { name: this.store.profile.name, msisdn: dto.msisdn }
  }
}
