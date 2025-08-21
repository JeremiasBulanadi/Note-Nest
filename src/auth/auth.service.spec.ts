import { Test, TestingModule } from '@nestjs/testing';

import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { NotFoundException } from '@nestjs/common';
import { Role } from '../common/enums/role.enum';
import { UsersService } from '../users/users.service';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('AuthService', () => {
  let service: AuthService;
  let configService: ConfigService;
  let userService: UsersService;
  let jwtService: JwtService;

  const mockConfigService = {
    get: jest.fn(),
  };

  const mockUserService = {
    findByEmail: jest.fn(),
    create: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  const mockUser = {
    _id: '507f1f77bcf86cd799439011',
    name: 'John Doe',
    email: 'john.doe@example.com',
    role: Role.USER,
    picture: 'https://example.com/profile.jpg',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: UsersService,
          useValue: mockUserService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    configService = module.get<ConfigService>(ConfigService);
    userService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getGoogleAuthUrl', () => {
    it('should return Google OAuth URL with correct parameters', () => {
      const clientId = 'test-client-id';
      const port = '3000';
      const expectedUrl =
        'https://accounts.google.com/o/oauth2/v2/auth?client_id=test-client-id&redirect_uri=http://localhost:3000/api/auth/google/callback&response_type=code&scope=openid email profile';

      mockConfigService.get
        .mockReturnValueOnce(clientId) // GOOGLE_CLIENT_ID
        .mockReturnValueOnce(port); // PORT

      const result = service.getGoogleAuthUrl();

      expect(result).toBe(expectedUrl);
      expect(configService.get).toHaveBeenCalledWith('GOOGLE_CLIENT_ID');
      expect(configService.get).toHaveBeenCalledWith('PORT');
    });

    it('should handle missing configuration values', () => {
      mockConfigService.get
        .mockReturnValueOnce(undefined) // GOOGLE_CLIENT_ID
        .mockReturnValueOnce(undefined); // PORT

      const result = service.getGoogleAuthUrl();

      expect(result).toContain('client_id=undefined');
      expect(result).toContain('redirect_uri=http://localhost:undefined');
    });
  });

  describe('handleGoogleCallback', () => {
    const mockCode = 'test-auth-code';
    const mockAccessToken = 'test-access-token';
    const mockGoogleUser = {
      name: 'John Doe',
      email: 'john.doe@example.com',
      picture: 'https://example.com/profile.jpg',
    };

    const mockTokenResponse = {
      data: {
        access_token: mockAccessToken,
      },
    };

    const mockUserResponse = {
      data: mockGoogleUser,
    };

    const mockJwtToken = 'test-jwt-token';

    beforeEach(() => {
      // Setup default mock responses
      mockConfigService.get
        .mockReturnValueOnce('test-client-id') // GOOGLE_CLIENT_ID
        .mockReturnValueOnce('test-client-secret') // GOOGLE_CLIENT_SECRET
        .mockReturnValueOnce('3000'); // PORT

      mockedAxios.post.mockResolvedValue(mockTokenResponse);
      mockedAxios.get.mockResolvedValue(mockUserResponse);
      mockJwtService.sign.mockReturnValue(mockJwtToken);
    });

    it('should handle Google callback for existing user successfully', async () => {
      mockUserService.findByEmail.mockResolvedValue(mockUser);

      const result = await service.handleGoogleCallback(mockCode);

      expect(result).toEqual({
        user: mockUser,
        access_token: mockJwtToken,
      });

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://oauth2.googleapis.com/token',
        expect.any(URLSearchParams),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'https://www.googleapis.com/oauth2/v2/userinfo',
        {
          headers: {
            Authorization: `Bearer ${mockAccessToken}`,
          },
        },
      );

      expect(mockUserService.findByEmail).toHaveBeenCalledWith(
        mockGoogleUser.email,
      );
      expect(mockJwtService.sign).toHaveBeenCalledWith({
        sub: mockUser._id,
        email: mockUser.email,
      });
    });

    it('should create new user when user does not exist', async () => {
      const newUser = { ...mockUser, _id: 'new-user-id' };
      mockUserService.findByEmail.mockRejectedValue(
        new NotFoundException('User not found'),
      );
      mockUserService.create.mockResolvedValue(newUser);

      const result = await service.handleGoogleCallback(mockCode);

      expect(result).toEqual({
        user: newUser,
        access_token: mockJwtToken,
      });

      expect(mockUserService.findByEmail).toHaveBeenCalledWith(
        mockGoogleUser.email,
      );
      expect(mockUserService.create).toHaveBeenCalledWith({
        name: mockGoogleUser.name,
        email: mockGoogleUser.email,
        role: Role.USER,
      });
      expect(mockJwtService.sign).toHaveBeenCalledWith({
        sub: newUser._id,
        email: newUser.email,
      });
    });

    it('should handle token exchange error', async () => {
      const tokenError = new Error('Token exchange failed');
      mockedAxios.post.mockRejectedValue(tokenError);

      await expect(service.handleGoogleCallback(mockCode)).rejects.toThrow(
        'Token exchange failed',
      );

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://oauth2.googleapis.com/token',
        expect.any(URLSearchParams),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );
    });

    it('should handle user info fetch error', async () => {
      const userInfoError = new Error('User info fetch failed');
      mockedAxios.get.mockRejectedValue(userInfoError);

      await expect(service.handleGoogleCallback(mockCode)).rejects.toThrow(
        'User info fetch failed',
      );

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'https://www.googleapis.com/oauth2/v2/userinfo',
        {
          headers: {
            Authorization: `Bearer ${mockAccessToken}`,
          },
        },
      );
    });

    it('should handle user creation error', async () => {
      const createUserError = new Error('User creation failed');
      mockUserService.findByEmail.mockRejectedValue(
        new NotFoundException('User not found'),
      );
      mockUserService.create.mockRejectedValue(createUserError);

      await expect(service.handleGoogleCallback(mockCode)).rejects.toThrow(
        'User creation failed',
      );

      expect(mockUserService.create).toHaveBeenCalledWith({
        name: mockGoogleUser.name,
        email: mockGoogleUser.email,
        role: Role.USER,
      });
    });

    it('should use correct URLSearchParams for token exchange', async () => {
      mockUserService.findByEmail.mockResolvedValue(mockUser);

      await service.handleGoogleCallback(mockCode);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://oauth2.googleapis.com/token',
        expect.any(URLSearchParams),
        expect.any(Object),
      );

      const urlSearchParams = mockedAxios.post.mock
        .calls[0][1] as URLSearchParams;
      expect(urlSearchParams.get('client_id')).toBe('test-client-id');
      expect(urlSearchParams.get('client_secret')).toBe('test-client-secret');
      expect(urlSearchParams.get('code')).toBe(mockCode);
      expect(urlSearchParams.get('grant_type')).toBe('authorization_code');
      expect(urlSearchParams.get('redirect_uri')).toBe(
        'http://localhost:3000/api/auth/google/callback',
      );
    });

    it('should handle missing configuration values gracefully', async () => {
      // Clear previous mock calls and set up new ones
      mockConfigService.get.mockReset();
      mockConfigService.get
        .mockReturnValueOnce(undefined) // GOOGLE_CLIENT_ID
        .mockReturnValueOnce(undefined) // GOOGLE_CLIENT_SECRET
        .mockReturnValueOnce(undefined); // PORT

      mockUserService.findByEmail.mockResolvedValue(mockUser);

      await service.handleGoogleCallback(mockCode);

      const urlSearchParams = mockedAxios.post.mock
        .calls[0][1] as URLSearchParams;
      expect(urlSearchParams.get('client_id')).toBe('');
      expect(urlSearchParams.get('client_secret')).toBe('');
      expect(urlSearchParams.get('redirect_uri')).toBe(
        'http://localhost:undefined/api/auth/google/callback',
      );
    });
  });
});
