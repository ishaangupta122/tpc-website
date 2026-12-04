import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection, ConnectionStates } from 'mongoose';

@Controller()
export class SystemController {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  @Get('health')
  health() {
    const database =
      this.connection.readyState === ConnectionStates.connected ? 'up' : 'down';
    const status = {
      status: database === 'up' ? 'ok' : 'error',
      database,
      uptime: Math.round(process.uptime()),
    };
    if (database === 'down') throw new ServiceUnavailableException(status);
    return status;
  }
}
