import { Controller, Get } from '@nestjs/common';
import { WazuQuestService } from './wazuquest.service.js';

@Controller()
export class HealthController {
  constructor(private readonly service: WazuQuestService) {}

  @Get('health')
  health() {
    return this.service.health();
  }

  @Get('ready')
  ready() {
    return this.service.ready();
  }
}
