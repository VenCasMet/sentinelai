import { Controller, Get, Delete, Param, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminApiKeyGuard } from './admin-api-key.guard';

@UseGuards(AdminApiKeyGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // 🔍 List all active bans
  @Get('bans')
  getBans() {
    return this.adminService.getActiveBans();
  }

  // 📊 Inspect risk score for an IP
  @Get('risk/:ip')
  getRisk(@Param('ip') ip: string) {
    return this.adminService.getRiskForIp(ip);
  }

  // 🔓 Unban IP
  @Delete('bans/:ip')
  removeBan(@Param('ip') ip: string) {
    return this.adminService.removeBan(ip);
  }
}
