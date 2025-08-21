import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from 'src/users/users.service';
import axios from 'axios';
import { Role } from 'src/common/enums/role.enum';

@Injectable()
export class AuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly userService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  getGoogleAuthUrl(): string {
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    const redirectUri = `http://localhost:${this.configService.get<string>('PORT')}/api/auth/google/callback`;
    const scope = 'openid email profile';
    return (
      'https://accounts.google.com/o/oauth2/v2/auth?' +
      `client_id=${clientId}&` +
      `redirect_uri=${redirectUri}&` +
      `response_type=code&` +
      `scope=${scope}`
    );
  }

  async handleGoogleCallback(code: string) {
    const tokenRes = await axios.post(
      'https://oauth2.googleapis.com/token',
      new URLSearchParams({
        client_id: this.configService.get<string>('GOOGLE_CLIENT_ID') ?? '',
        client_secret:
          this.configService.get<string>('GOOGLE_CLIENT_SECRET') ?? '',
        code,
        grant_type: 'authorization_code',
        redirect_uri: `http://localhost:${this.configService.get<string>('PORT')}/api/auth/google/callback`,
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      },
    );

    const tokenData = tokenRes.data;

    const userRes = await axios.get(
      'https://www.googleapis.com/oauth2/v2/userinfo',
      {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      },
    );

    const googleUser = userRes.data;

    let user;
    try {
      user = await this.userService.findByEmail(googleUser.email);
    } catch (err) {
      user = null;
    }

    if (!user) {
      user = await this.userService.create({
        name: googleUser.name,
        email: googleUser.email,
        role: Role.USER,
        googleUID: googleUser.id,
      });
    }

    const token = this.jwtService.sign({
      sub: user._id,
      email: user.email,
    });

    return { user, access_token: token };
  }
}
