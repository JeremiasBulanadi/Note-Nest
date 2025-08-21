import { Controller, Get, Query, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { ApiOperation, ApiResponse, ApiTags, ApiQuery } from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {}

  @Get('google')
  @ApiOperation({
    summary: 'Initiate Google OAuth authentication',
    description:
      'Redirects user to Google OAuth consent screen for authentication',
  })
  @ApiResponse({
    status: 302,
    description: 'Redirects to Google OAuth consent screen',
  })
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

  @Get('google/callback')
  @ApiOperation({
    summary: 'Handle Google OAuth callback',
    description:
      'Processes the authorization code from Google and authenticates the user',
  })
  @ApiQuery({
    name: 'code',
    description: 'Authorization code from Google OAuth',
    example: '4/0AfJohXnQq...',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Google login successful',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Google login successful',
        },
        user: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '507f1f77bcf86cd799439011',
            },
            name: {
              type: 'string',
              example: 'John Doe',
            },
            email: {
              type: 'string',
              example: 'john.doe@example.com',
            },
            role: {
              type: 'string',
              example: 'USER',
            },
            picture: {
              type: 'string',
              example: 'https://example.com/profile.jpg',
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid authorization code',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication failed',
  })
  async googleAuthCallback(@Query('code') code: string, @Res() res: Response) {
    const user = await this.authService.handleGoogleCallback(code);

    return res.json({
      message: 'Google login successful',
      user,
    });
  }
}
