import { Controller, Get } from '@nestjs/common'
import { ApiMessage } from './common/http/api-message.decorator'

@Controller()
export class AppController {
  @ApiMessage('Get info API success')
  @Get()
  getInfo() {
    return {
      name: 'Portal Telco Self-Care API',
      version: '1.0.0',
      basePath: '/api/v1',
      status: 'ok',
    }
  }
}
