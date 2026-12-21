import { Body, Controller, HttpCode, HttpStatus, Post, Res } from '@nestjs/common'
import type { Response } from 'express'
import { ApiMessage } from '../common/http/api-message.decorator'
import { AuthService } from './auth.service'
import { LoginDto, RegisterDto, RequestOtpDto, VerifyOtpDto } from './dto/auth.dto'

const SESSION_COOKIE = 'telco_session'
const SESSION_MAX_AGE_MS = 1000 * 60 * 60 * 8

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiMessage('Register success')
  @HttpCode(HttpStatus.OK)
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto)
  }

  @ApiMessage('Request OTP success')
  @HttpCode(HttpStatus.OK)
  @Post('otp/request')
  requestOtp(@Body() dto: RequestOtpDto) {
    return this.authService.requestOtp(dto)
  }

  @ApiMessage('Verify OTP success')
  @HttpCode(HttpStatus.OK)
  @Post('verify-otp')
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto)
  }

  @ApiMessage('Login success')
  @HttpCode(HttpStatus.OK)
  @Post('login')
  login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const result = this.authService.login(dto)
    // Sesi demo disimpan di HttpOnly cookie, bukan localStorage.
    res.cookie(SESSION_COOKIE, Buffer.from(`${result.msisdn}:${Date.now()}`).toString('base64url'), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_MS,
    })
    return result
  }

  @ApiMessage('Logout success')
  @HttpCode(HttpStatus.OK)
  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(SESSION_COOKIE, { path: '/' })
    return { message: 'Berhasil keluar.' }
  }
}
