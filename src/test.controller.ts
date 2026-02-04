import { Controller, Get, Req } from '@nestjs/common';
import express from 'express';

@Controller('test')
export class TestController {
  @Get()
  test(@Req() req: express.Request) {
    return {
      message: 'Request allowed',
      ip: req.ip,
      userAgent: req.headers['user-agent'] ?? null,
      timestamp: Date.now(),
    };
  }
}
