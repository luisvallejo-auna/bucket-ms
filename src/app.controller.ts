import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('app')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({
    summary: 'Welcome endpoint',
    description: 'Returns a welcome message',
  })
  @ApiResponse({
    status: 200,
    description: 'Welcome message',
    schema: {
      type: 'string',
      example: 'Hello World!',
    },
  })
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('test')
  @ApiOperation({
    summary: 'Test endpoint',
    description: 'Returns test information',
  })
  @ApiResponse({
    status: 200,
    description: 'Test information',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Test endpoint working' },
        timestamp: { type: 'string', example: '2024-01-15T10:30:00Z' },
      },
    },
  })
  getTest() {
    return {
      message: 'Test endpoint working',
      timestamp: new Date().toISOString(),
    };
  }
}
