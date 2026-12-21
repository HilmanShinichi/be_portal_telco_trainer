import { IsIn, IsNumber, Min } from 'class-validator'

export type PaymentMethod = 'qris' | 'va' | 'cc'

export class CreatePaymentDto {
  @IsNumber({}, { message: 'Nominal top-up tidak valid.' })
  @Min(10000, { message: 'Nominal top-up minimal Rp10.000.' })
  amount!: number

  @IsIn(['qris', 'va', 'cc'], { message: 'Metode pembayaran tidak dikenal.' })
  method!: PaymentMethod
}
