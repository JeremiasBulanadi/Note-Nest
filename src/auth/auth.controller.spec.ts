import { Test, TestingModule } from '@nestjs/testing';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { Role } from '../common/enums/role.enum';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;
  let configService: ConfigService;

  const mockAuthService = {
    getGoogleAuthUrl: jest.fn(),
    handleGoogleCallback: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  const mockResponse = {
    redirect: jest.fn(),
    json: jest.fn(),
  } as unknown as Response;

  const mockUser = {
    _id: '507f1f77bcf86cd799439011',
    name: 'John Doe',
    email: 'john.doe@example.com',
    role: Role.USER,
    picture: 'https://example.com/profile.jpg',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('googleAuth', () => {
    it('should redirect to Google OAuth URL', async () => {
      const clientId = 'test-client-id';
      const port = '3000';
      const expectedRedirectUrl =
        'https://accounts.google.com/o/oauth2/v2/auth?client_id=test-client-id&redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Fapi%2Fauth%2Fgoogle%2Fcallback&response_type=code&scope=openid+email+profile';

      mockConfigService.get
        .mockReturnValueOnce(clientId) // GOOGLE_CLIENT_ID
        .mockReturnValueOnce(port); // PORT

      await controller.googleAuth(mockResponse);

      expect(mockResponse.redirect).toHaveBeenCalledWith(expectedRedirectUrl);
      expect(configService.get).toHaveBeenCalledWith('GOOGLE_CLIENT_ID');
      expect(configService.get).toHaveBeenCalledWith('PORT');
    });

    it('should handle missing configuration values', async () => {
      mockConfigService.get
        .mockReturnValueOnce(undefined) // GOOGLE_CLIENT_ID
        .mockReturnValueOnce(undefined); // PORT

      await controller.googleAuth(mockResponse);

      expect(mockResponse.redirect).toHaveBeenCalledWith(
        expect.stringContaining(
          'client_id=&redirect_uri=http%3A%2F%2Flocalhost%3Aundefined',
        ),
      );
    });

    it('should construct URL with correct parameters', async () => {
      const clientId = 'test-client-id';
      const port = '3000';

      mockConfigService.get
        .mockReturnValueOnce(clientId)
        .mockReturnValueOnce(port);

      await controller.googleAuth(mockResponse);

      const redirectUrl = (mockResponse.redirect as jest.Mock).mock.calls[0][0];
      expect(redirectUrl).toContain(
        'https://accounts.google.com/o/oauth2/v2/auth',
      );
      expect(redirectUrl).toContain('client_id=test-client-id');
      expect(redirectUrl).toContain(
        'redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Fapi%2Fauth%2Fgoogle%2Fcallback',
      );
      expect(redirectUrl).toContain('response_type=code');
      expect(redirectUrl).toContain('scope=openid+email+profile');
    });
  });

  describe('googleAuthCallback', () => {
    const mockCode = 'test-auth-code';
    const mockAuthResult = {
      user: mockUser,
      access_token: 'test-jwt-token',
    };

    it('should handle Google callback successfully', async () => {
      mockAuthService.handleGoogleCallback.mockResolvedValue(mockAuthResult);

      await controller.googleAuthCallback(mockCode, mockResponse);

      expect(authService.handleGoogleCallback).toHaveBeenCalledWith(mockCode);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Google login successful',
        user: mockAuthResult,
      });
    });

    it('should handle callback with different user data', async () => {
      const differentUser = {
        ...mockUser,
        name: 'Jane Doe',
        email: 'jane.doe@example.com',
      };
      const differentAuthResult = {
        user: differentUser,
        access_token: 'different-jwt-token',
      };

      mockAuthService.handleGoogleCallback.mockResolvedValue(
        differentAuthResult,
      );

      await controller.googleAuthCallback(mockCode, mockResponse);

      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Google login successful',
        user: differentAuthResult,
      });
    });

    it('should handle auth service errors', async () => {
      const authError = new Error('Authentication failed');
      mockAuthService.handleGoogleCallback.mockRejectedValue(authError);

      await expect(
        controller.googleAuthCallback(mockCode, mockResponse),
      ).rejects.toThrow('Authentication failed');

      expect(authService.handleGoogleCallback).toHaveBeenCalledWith(mockCode);
      expect(mockResponse.json).not.toHaveBeenCalled();
    });

    it('should handle invalid authorization code', async () => {
      const invalidCodeError = new Error('Invalid authorization code');
      mockAuthService.handleGoogleCallback.mockRejectedValue(invalidCodeError);

      await expect(
        controller.googleAuthCallback(mockCode, mockResponse),
      ).rejects.toThrow('Invalid authorization code');

      expect(authService.handleGoogleCallback).toHaveBeenCalledWith(mockCode);
    });

    it('should handle empty authorization code', async () => {
      const emptyCode = '';
      mockAuthService.handleGoogleCallback.mockResolvedValue(mockAuthResult);

      await controller.googleAuthCallback(emptyCode, mockResponse);

      expect(authService.handleGoogleCallback).toHaveBeenCalledWith(emptyCode);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Google login successful',
        user: mockAuthResult,
      });
    });

    it('should handle undefined authorization code', async () => {
      const undefinedCode = '';
      mockAuthService.handleGoogleCallback.mockResolvedValue(mockAuthResult);

      await controller.googleAuthCallback(undefinedCode, mockResponse);

      expect(authService.handleGoogleCallback).toHaveBeenCalledWith(
        undefinedCode,
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Google login successful',
        user: mockAuthResult,
      });
    });
  });
});
