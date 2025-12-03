// src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  // REGISTER: buat user baru (hash password)
  async register(data: { email: string; password: string; role?: string }) {
    // cek kalau email sudah ada (opsional tapi direkomendasikan)
    const exists = await this.prisma.user.findUnique({
      where: { email: data.email },
    });
    if (exists) {
      throw new UnauthorizedException('Email already registered');
    }

    const hashed = await bcrypt.hash(data.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        password: hashed,
        role: data.role ?? 'mahasiswa',
      },
    });

    // jangan return password hash ke client
    const { password, ...rest } = user as any;
    return { message: 'User created', user: rest };
  }

  // LOGIN: verifikasi + generate JWT
  async login(data: { email: string; password: string }) {
    const user = await this.prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) throw new UnauthorizedException('Invalid credentials');

    const match = await bcrypt.compare(data.password, user.password);
    if (!match) throw new UnauthorizedException('Invalid credentials');

    const payload = { sub: user.id, email: user.email, role: user.role };
    const token = await this.jwt.signAsync(payload);

    // kembaliin token + sedikit info user tanpa password
    const { password, ...rest } = user as any;
    return {
      message: 'Login berhasil',
      access_token: token,
      user: rest,
    };
  }
}
