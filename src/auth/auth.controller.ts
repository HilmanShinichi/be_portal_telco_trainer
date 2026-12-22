import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common'
import type { Request, Response } from 'express'
import { ApiMessage } from '../common/http/api-message.decorator'
import { AuthService, SESSION_COOKIE, SESSION_MAX_AGE_MS } from './auth.service'
import { LoginDto, RegisterDto, RequestOtpDto, VerifyOtpDto } from './dto/auth.dto'

function readCookie(cookieHeader: string | undefined, name: string): string | undefined {
  if (!cookieHeader) return undefined
  const entry = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : undefined
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiMessage('Session retrieved')
  @Get('session')
  session(@Req() req: Request) {
    return this.authService.sessionFromToken(readCookie(req.headers.cookie, SESSION_COOKIE))
  }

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
    res.cookie(SESSION_COOKIE, this.authService.createSessionToken(result.msisdn), {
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
