import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common'
import type { Request, Response } from 'express'
import { localizeMessage, resolveRequestLanguage } from '../i18n/localize'

/**
 * Semua error dikembalikan dengan bentuk yang sama seperti response sukses:
 * { status: 'failed', message: '...', data: null }
 * Pesan error dilokalkan mengikuti header Accept-Language.
 */
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name)

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp()
    const response = http.getResponse<Response>()
    const request = http.getRequest<Request>()
    const lang = resolveRequestLanguage(request)
    const httpStatus = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR
    let message = 'Terjadi kesalahan pada server.'

    if (exception instanceof HttpException) {
      const body = exception.getResponse()
      if (typeof body === 'string') {
        message = body
      } else if (typeof body === 'object' && body !== null && 'message' in body) {
        const raw = (body as { message?: unknown }).message
        if (Array.isArray(raw)) {
          message = raw.join(' ')
        } else if (typeof raw === 'string') {
          message = raw
        } else {
          message = exception.message
        }
      } else {
        message = exception.message
      }
    } else {
      this.logger.error(exception instanceof Error ? (exception.stack ?? exception.message) : String(exception))
    }

    response.status(httpStatus).json({ status: 'failed', message: localizeMessage(lang, message), data: null })
  }
}
