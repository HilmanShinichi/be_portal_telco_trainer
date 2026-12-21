import { Module } from '@nestjs/common'
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core'
import { AppController } from './app.controller'
import { AuthModule } from './auth/auth.module'
import { ApiExceptionFilter } from './common/http/api-exception.filter'
import { ResponseEnvelopeInterceptor } from './common/http/response-envelope.interceptor'
import { DashboardModule } from './dashboard/dashboard.module'
import { PackagesModule } from './packages/packages.module'
import { ProfileModule } from './profile/profile.module'
import { SimModule } from './sim/sim.module'
import { VouchersModule } from './vouchers/vouchers.module'
import { WalletModule } from './wallet/wallet.module'

@Module({
  imports: [
    AuthModule,
    DashboardModule,
    PackagesModule,
    WalletModule,
    VouchersModule,
    ProfileModule,
    SimModule,
  ],
  controllers: [AppController],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: ResponseEnvelopeInterceptor },
    { provide: APP_FILTER, useClass: ApiExceptionFilter },
  ],
})
export class AppModule {}
