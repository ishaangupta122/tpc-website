import { Controller, Get } from '@nestjs/common';
import { RequiresAuth } from '../auth/auth.guard';
import { DashboardService } from './dashboard.service';

@Controller()
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get('dashboard')
  @RequiresAuth()
  summary() {
    return this.dashboard.summary();
  }

  @Get('stats')
  stats() {
    return this.dashboard.counts();
  }
}
