import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import type { Request } from 'express'
import { map, type Observable } from 'rxjs'
import { localizeDataValue, resolveRequestLanguage } from '../i18n/localize'
import { API_MESSAGE_KEY } from './api-message.decorator'

export type ApiSuccessStatus = 'successfully'

export type ApiSuccessEnvelope<T> = {
  status: ApiSuccessStatus
  message: string
  data: T
}

/**
 * Membungkus seluruh response sukses menjadi:
 * { status: 'successfully', message: '...', data: ... }
 * Isi `data` dilokalkan mengikuti header Accept-Language.
 */
@Injectable()
export class ResponseEnvelopeInterceptor<T> implements NestInterceptor<T, ApiSuccessEnvelope<T | null>> {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<ApiSuccessEnvelope<T | null>> {
    const http = context.switchToHttp()
    const request = http.getRequest<Request>()
    const lang = resolveRequestLanguage(request)
    const message = this.reflector.get<string>(API_MESSAGE_KEY, context.getHandler()) ?? 'Request success.'

    return next.handle().pipe(
      map((data) => ({
        status: 'successfully' as const,
        message,
        data: data == null ? null : localizeDataValue(lang, data),
      })),
    )
  }
}
