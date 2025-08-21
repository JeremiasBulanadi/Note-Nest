import { Controller, Get, Query, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {}

  @Get('google')
  async googleAuth(@Res() res: Response) {
    const redirectUrl =
      'https://accounts.google.com/o/oauth2/v2/auth?' +
      new URLSearchParams({
        client_id: this.configService.get<string>('GOOGLE_CLIENT_ID') ?? '',
        redirect_uri: `http://localhost:${this.configService.get<string>('PORT')}/api/auth/google/callback`,
        response_type: 'code',
        scope: 'openid email profile',
      });

    res.redirect(redirectUrl);
  }

  // Step 2: Google redirects here
  @Get('google/callback')
  async googleAuthCallback(@Query('code') code: string, @Res() res: Response) {
    const user = await this.authService.handleGoogleCallback(code);

    // You could return JWT or redirect to a frontend
    return res.json({
      message: 'Google login successful',
      user,
    });
  }
}
