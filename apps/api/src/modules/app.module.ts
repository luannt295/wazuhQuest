import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthController } from './auth.controller.js';
import { HealthController } from './health.controller.js';
import { WazuQuestController } from './wazuquest.controller.js';
import { PrismaService } from './prisma.service.js';
import { AuthService } from './auth.service.js';
import { WazuQuestService } from './wazuquest.service.js';

@Module({
  imports: [
    JwtModule.register({}),
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 60
      }
    ])
  ],
  controllers: [AuthController, HealthController, WazuQuestController],
  providers: [PrismaService, AuthService, WazuQuestService],
  exports: [PrismaService]
})
export class AppModule {}
