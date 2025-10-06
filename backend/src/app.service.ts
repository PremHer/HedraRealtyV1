import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): object {
    return {
      message: 'Hedra Realty API',
      version: '1.0.0',
      status: 'online',
      timestamp: new Date().toISOString(),
    };
  }
}
