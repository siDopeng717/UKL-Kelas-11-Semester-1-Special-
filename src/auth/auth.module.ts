// src/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from 'src/prisma/prisma.module';
import { JwtStrategy } from './jwt.strategy'; // kalau sudah ada

@Module({
  imports: [
    PrismaModule,
    JwtModule.register({
      global: false, // boleh true kalau mau global, tapi jangan ganda di module lain
      secret: process.env.JWT_SECRET || 'defaultSecretChangeThis',
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, PrismaModule, JwtStrategy],
})
export class AuthModule {}
