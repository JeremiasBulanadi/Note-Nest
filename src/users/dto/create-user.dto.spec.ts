import { validate } from 'class-validator';
import { CreateUserDto } from './create-user.dto';
import { Role } from '../../common/enums/role.enum';

describe('CreateUserDto', () => {
  describe('validation', () => {
    it('should pass validation with valid data', async () => {
      const dto = new CreateUserDto();
      dto.name = 'John Doe';
      dto.email = 'john.doe@example.com';
      dto.role = Role.USER;

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should fail validation when name is empty', async () => {
      const dto = new CreateUserDto();
      dto.name = '';
      dto.email = 'john.doe@example.com';
      dto.role = Role.USER;

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('name');
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation when name is missing', async () => {
      const dto = new CreateUserDto();
      dto.email = 'john.doe@example.com';
      dto.role = Role.USER;

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('name');
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation when email is invalid', async () => {
      const dto = new CreateUserDto();
      dto.name = 'John Doe';
      dto.email = 'invalid-email';
      dto.role = Role.USER;

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('email');
      expect(errors[0].constraints).toHaveProperty('isEmail');
    });

    it('should fail validation when email is empty', async () => {
      const dto = new CreateUserDto();
      dto.name = 'John Doe';
      dto.email = '';
      dto.role = Role.USER;

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('email');
      expect(errors[0].constraints).toHaveProperty('isEmail');
    });

    it('should fail validation when email is missing', async () => {
      const dto = new CreateUserDto();
      dto.name = 'John Doe';
      dto.role = Role.USER;

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('email');
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation when role is invalid', async () => {
      const dto = new CreateUserDto();
      dto.name = 'John Doe';
      dto.email = 'john.doe@example.com';
      dto.role = 'INVALID_ROLE' as Role;

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('role');
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should fail validation when role is missing', async () => {
      const dto = new CreateUserDto();
      dto.name = 'John Doe';
      dto.email = 'john.doe@example.com';

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('role');
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should pass validation with ADMIN role', async () => {
      const dto = new CreateUserDto();
      dto.name = 'Admin User';
      dto.email = 'admin@example.com';
      dto.role = Role.ADMIN;

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should pass validation with USER role', async () => {
      const dto = new CreateUserDto();
      dto.name = 'Regular User';
      dto.email = 'user@example.com';
      dto.role = Role.USER;

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should fail validation with multiple errors', async () => {
      const dto = new CreateUserDto();
      dto.name = '';
      dto.email = 'invalid-email';
      dto.role = 'INVALID_ROLE' as Role;

      const errors = await validate(dto);

      expect(errors).toHaveLength(3);
      expect(errors.some(e => e.property === 'name')).toBe(true);
      expect(errors.some(e => e.property === 'email')).toBe(true);
      expect(errors.some(e => e.property === 'role')).toBe(true);
    });

    it('should pass validation with valid email formats', async () => {
      const validEmails = [
        'test@example.com',
        'user.name@domain.co.uk',
        'user+tag@example.org',
        '123@example.com',
      ];

      for (const email of validEmails) {
        const dto = new CreateUserDto();
        dto.name = 'Test User';
        dto.email = email;
        dto.role = Role.USER;

        const errors = await validate(dto);

        expect(errors).toHaveLength(0);
      }
    });

    it('should fail validation with invalid email formats', async () => {
      const invalidEmails = [
        'test@',
        '@example.com',
        'test.example.com',
        'test@.com',
        'test@example.',
      ];

      for (const email of invalidEmails) {
        const dto = new CreateUserDto();
        dto.name = 'Test User';
        dto.email = email;
        dto.role = Role.USER;

        const errors = await validate(dto);

        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('email');
        expect(errors[0].constraints).toHaveProperty('isEmail');
      }
    });
  });
});


