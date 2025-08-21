import { Test, TestingModule } from '@nestjs/testing';

import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../enums/role.enum';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  const mockReflector = {
    getAllAndOverride: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesGuard,
        {
          provide: Reflector,
          useValue: mockReflector,
        },
      ],
    }).compile();

    guard = module.get<RolesGuard>(RolesGuard);
    reflector = module.get<Reflector>(Reflector);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  describe('canActivate', () => {
    const mockExecutionContext = {
      switchToHttp: () => ({
        getRequest: () => ({
          user: {
            _id: '507f1f77bcf86cd799439011',
            name: 'John Doe',
            email: 'john.doe@example.com',
            role: Role.USER,
          },
        }),
      }),
      getHandler: () => ({}),
      getClass: () => ({}),
    } as ExecutionContext;

    it('should return true when no roles are required', () => {
      mockReflector.getAllAndOverride.mockReturnValue(null);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(reflector.getAllAndOverride).toHaveBeenCalledWith(
        expect.any(String),
        [mockExecutionContext.getHandler(), mockExecutionContext.getClass()],
      );
    });

    it('should return true when user has required role', () => {
      mockReflector.getAllAndOverride.mockReturnValue([Role.USER]);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
    });

    it('should return true when user has admin role and admin is required', () => {
      mockReflector.getAllAndOverride.mockReturnValue([Role.ADMIN]);
      const adminExecutionContext = {
        switchToHttp: () => ({
          getRequest: () => ({
            user: {
              _id: '507f1f77bcf86cd799439011',
              name: 'Admin User',
              email: 'admin@example.com',
              role: Role.ADMIN,
            },
          }),
        }),
        getHandler: () => ({}),
        getClass: () => ({}),
      } as ExecutionContext;

      const result = guard.canActivate(adminExecutionContext);

      expect(result).toBe(true);
    });

    it('should return false when user does not have required role', () => {
      mockReflector.getAllAndOverride.mockReturnValue([Role.ADMIN]);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(false);
    });

    it('should return true when user has one of multiple required roles', () => {
      mockReflector.getAllAndOverride.mockReturnValue([Role.ADMIN, Role.USER]);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
    });

    it('should return false when user has none of the required roles', () => {
      mockReflector.getAllAndOverride.mockReturnValue([Role.ADMIN]);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(false);
    });

    it('should handle empty roles array', () => {
      mockReflector.getAllAndOverride.mockReturnValue([]);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(false);
    });

    it('should handle user without role property', () => {
      mockReflector.getAllAndOverride.mockReturnValue([Role.USER]);
      const userWithoutRoleExecutionContext = {
        switchToHttp: () => ({
          getRequest: () => ({
            user: {
              _id: '507f1f77bcf86cd799439011',
              name: 'John Doe',
              email: 'john.doe@example.com',
            },
          }),
        }),
        getHandler: () => ({}),
        getClass: () => ({}),
      } as ExecutionContext;

      const result = guard.canActivate(userWithoutRoleExecutionContext);

      expect(result).toBe(false);
    });

    it('should handle request without user', () => {
      const context = {
        switchToHttp: () => ({
          getRequest: () => ({ user: undefined }),
        }),
        getHandler: () => ({}),
        getClass: () => ({}),
      } as any;

      const result = guard.canActivate(context);

      expect(result).toBe(false);
    });
  });
});
