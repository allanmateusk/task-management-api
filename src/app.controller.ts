import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('health')
@Controller()
export class AppController {
  @Get()
  @ApiOperation({ summary: 'Verifica se a API esta online' })
  @ApiOkResponse({
    schema: {
      example: {
        name: 'task-management-api',
        status: 'ok',
      },
    },
  })
  getHealth() {
    return {
      name: 'task-management-api',
      status: 'ok',
    };
  }
}
