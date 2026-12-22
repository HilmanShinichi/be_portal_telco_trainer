import { Controller, Get, HttpCode, HttpStatus, NotFoundException, Param, Patch, Post } from '@nestjs/common'
import { DataStoreService } from '../common/data/data-store.service'
import { ApiMessage } from '../common/http/api-message.decorator'
import { PackagesService } from './packages.service'

@Controller('packages')
export class PackagesController {
  constructor(
    private readonly store: DataStoreService,
    private readonly purchases: PackagesService,
  ) {}

  @ApiMessage('Create package purchase success')
  @HttpCode(HttpStatus.CREATED)
  @Post(':id/purchases')
  createPurchase(@Param('id') id: string) {
    return this.purchases.createPurchase(id)
  }

  @ApiMessage('Get package purchase status success')
  @Get('purchases/:reference')
  getPurchaseStatus(@Param('reference') reference: string) {
    return this.purchases.getPurchaseStatus(reference)
  }


  @ApiMessage('Get data packages success')
  @Get()
  findAll() {
    return this.store.packages
  }

  @ApiMessage('Update favorite package success')
  @Patch(':id/favorite')
  toggleFavorite(@Param('id') id: string) {
    const pkg = this.store.packages.find((item) => item.id === id)
    if (!pkg) {
      throw new NotFoundException('Paket tidak ditemukan.')
    }
    pkg.isFavorite = !pkg.isFavorite
    return { isFavorite: pkg.isFavorite }
  }
}
