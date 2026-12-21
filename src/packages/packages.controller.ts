import { Controller, Get, NotFoundException, Param, Patch } from '@nestjs/common'
import { DataStoreService } from '../common/data/data-store.service'
import { ApiMessage } from '../common/http/api-message.decorator'

@Controller('packages')
export class PackagesController {
  constructor(private readonly store: DataStoreService) {}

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
