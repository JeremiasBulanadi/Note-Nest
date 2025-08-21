import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { Role } from '../../common/enums/role.enum';
import { UserOwnershipGuard } from './user-ownership.guard';
import { UsersService } from '../users.service';

describe('UserOwnershipGuard', () => {
  let guard: UserOwnershipGuard;
  let userService: UsersService;

  const mockUserService = {
    findById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserOwnershipGuard,
        {
          provide: UsersService,
          useValue: mockUserService,
        },
      ],
    }).compile();

    guard = module.get<UserOwnershipGuard>(UserOwnershipGuard);
    userService = module.get<UsersService>(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  describe('canActivate', () => {
    const mockUserId = '507f1f77bcf86cd799439011';
    const mockCurrentUserId = '507f1f77bcf86cd799439012';

    const createMockExecutionContext = (
      currentUser: any,
      userId: string = mockUserId,
    ) =>
      ({
        switchToHttp: () => ({
          getRequest: () => ({
            user: currentUser,
            params: { id: userId },
          }),
        }),
      }) as ExecutionContext;

    it('should return true for admin user', async () => {
      const adminUser = {
        _id: mockCurrentUserId,
        name: 'Admin User',
        email: 'admin@example.com',
        role: Role.ADMIN,
      };

      const mockExecutionContext = createMockExecutionContext(adminUser);

      const result = await guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(userService.findById).not.toHaveBeenCalled();
    });

    it('should return true when user is updating their own profile', async () => {
      const regularUser = {
        _id: mockUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
      };

      const mockUser = {
        _id: mockUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
        picture: 'https://example.com/profile.jpg',
      };

      mockUserService.findById.mockResolvedValue(mockUser);

      const mockExecutionContext = createMockExecutionContext(
        regularUser,
        mockUserId,
      );

      const result = await guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(userService.findById).toHaveBeenCalledWith(mockUserId);
    });

    it('should throw ForbiddenException when user is not found', async () => {
      const regularUser = {
        _id: mockCurrentUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
      };

      mockUserService.findById.mockResolvedValue(null);

      const mockExecutionContext = createMockExecutionContext(regularUser);

      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
        new ForbiddenException('User not found'),
      );

      expect(userService.findById).toHaveBeenCalledWith(mockUserId);
    });

    it('should throw ForbiddenException when user tries to update another user', async () => {
      const regularUser = {
        _id: mockCurrentUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
      };

      const mockUser = {
        _id: mockUserId,
        name: 'Jane Doe',
        email: 'jane.doe@example.com',
        role: Role.USER,
        picture: 'https://example.com/profile.jpg',
      };

      mockUserService.findById.mockResolvedValue(mockUser);

      const mockExecutionContext = createMockExecutionContext(regularUser);

      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
        new ForbiddenException('You cannot update this user'),
      );

      expect(userService.findById).toHaveBeenCalledWith(mockUserId);
    });

    it('should handle string ID comparison correctly', async () => {
      const regularUser = {
        _id: mockUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
      };

      const mockUser = {
        _id: mockUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
        picture: 'https://example.com/profile.jpg',
      };

      mockUserService.findById.mockResolvedValue(mockUser);

      const mockExecutionContext = createMockExecutionContext(
        regularUser,
        mockUserId,
      );

      const result = await guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(userService.findById).toHaveBeenCalledWith(mockUserId);
    });

    it('should handle ObjectId comparison correctly', async () => {
      const regularUser = {
        _id: mockUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
      };

      const mockUser = {
        _id: { toString: () => mockUserId }, // ObjectId-like object
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
        picture: 'https://example.com/profile.jpg',
      };

      mockUserService.findById.mockResolvedValue(mockUser);

      const mockExecutionContext = createMockExecutionContext(
        regularUser,
        mockUserId,
      );

      const result = await guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(userService.findById).toHaveBeenCalledWith(mockUserId);
    });

    it('should handle different user IDs', async () => {
      const regularUser = {
        _id: mockCurrentUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
      };

      const differentUserId = '507f1f77bcf86cd799439013';
      const mockUser = {
        _id: differentUserId,
        name: 'Jane Doe',
        email: 'jane.doe@example.com',
        role: Role.USER,
        picture: 'https://example.com/profile.jpg',
      };

      mockUserService.findById.mockResolvedValue(mockUser);

      const mockExecutionContext = createMockExecutionContext(
        regularUser,
        differentUserId,
      );

      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
        new ForbiddenException('You cannot update this user'),
      );

      expect(userService.findById).toHaveBeenCalledWith(differentUserId);
    });

    it('should handle service errors', async () => {
      const regularUser = {
        _id: mockCurrentUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
      };

      const serviceError = new Error('Database error');
      mockUserService.findById.mockRejectedValue(serviceError);

      const mockExecutionContext = createMockExecutionContext(regularUser);

      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
        'Database error',
      );

      expect(userService.findById).toHaveBeenCalledWith(mockUserId);
    });

    it('should handle user without role property', async () => {
      const userWithoutRole = {
        _id: mockCurrentUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
      };

      const mockUser = {
        _id: mockUserId,
        name: 'Jane Doe',
        email: 'jane.doe@example.com',
        role: Role.USER,
        picture: 'https://example.com/profile.jpg',
      };

      mockUserService.findById.mockResolvedValue(mockUser);

      const mockExecutionContext = createMockExecutionContext(userWithoutRole);

      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
        new ForbiddenException('You cannot update this user'),
      );

      expect(userService.findById).toHaveBeenCalledWith(mockUserId);
    });

    it('should handle current user without _id property', async () => {
      const userWithoutId = {
        _id: '507f1f77bcf86cd799439011',
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
      };
      const currentUserWithoutId = {
        _id: '507f1f77bcf86cd799439012', // Different ID to trigger the exception
        name: 'Jane Doe',
        email: 'jane.doe@example.com',
        role: Role.USER,
      };

      mockUserService.findById.mockResolvedValue(userWithoutId);
      const mockExecutionContext =
        createMockExecutionContext(currentUserWithoutId);

      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
        new ForbiddenException('You cannot update this user'),
      );
    });
  });
});
