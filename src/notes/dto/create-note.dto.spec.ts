import { CreateNoteDto } from './create-note.dto';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

describe('CreateNoteDto', () => {
  describe('validation', () => {
    it('should pass validation with valid data', async () => {
      const dto = new CreateNoteDto();
      dto.title = 'Test Note';
      dto.content = 'This is a test note content';
      dto.tags = ['test', 'example'];

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should pass validation without tags', async () => {
      const dto = new CreateNoteDto();
      dto.title = 'Test Note';
      dto.content = 'This is a test note content';

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should fail validation when title is empty', async () => {
      const dto = new CreateNoteDto();
      dto.title = '';
      dto.content = 'This is a test note content';

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('title');
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation when title is missing', async () => {
      const dto = new CreateNoteDto();
      dto.content = 'This is a test note content';

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('title');
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation when content is empty', async () => {
      const dto = new CreateNoteDto();
      dto.title = 'Test Note';
      dto.content = '';

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('content');
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation when content is missing', async () => {
      const dto = new CreateNoteDto();
      dto.title = 'Test Note';

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('content');
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation when tags is not an array', async () => {
      const dto = new CreateNoteDto();
      dto.title = 'Test Note';
      dto.content = 'This is a test note content';
      (dto as any).tags = 'not-an-array';

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('tags');
      expect(errors[0].constraints).toHaveProperty('isArray');
    });

    it('should pass validation with empty tags array', async () => {
      const dto = new CreateNoteDto();
      dto.title = 'Test Note';
      dto.content = 'This is a test note content';
      dto.tags = [];

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should pass validation with single tag', async () => {
      const dto = new CreateNoteDto();
      dto.title = 'Test Note';
      dto.content = 'This is a test note content';
      dto.tags = ['test'];

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should pass validation with multiple tags', async () => {
      const dto = new CreateNoteDto();
      dto.title = 'Test Note';
      dto.content = 'This is a test note content';
      dto.tags = ['test', 'important', 'todo', 'work'];

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should fail validation with multiple errors', async () => {
      const dto = new CreateNoteDto();
      dto.title = '';
      dto.content = '';
      (dto as any).tags = 'not-an-array';

      const errors = await validate(dto);

      expect(errors).toHaveLength(3);
      expect(errors.some((e) => e.property === 'title')).toBe(true);
      expect(errors.some((e) => e.property === 'content')).toBe(true);
      expect(errors.some((e) => e.property === 'tags')).toBe(true);
    });

    it('should pass validation with long title and content', async () => {
      const dto = new CreateNoteDto();
      dto.title = 'A'.repeat(100);
      dto.content = 'B'.repeat(1000);

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should pass validation with special characters in title and content', async () => {
      const dto = new CreateNoteDto();
      dto.title = 'Test Note with Special Characters: !@#$%^&*()';
      dto.content = 'Content with special characters: áéíóú ñ ü ß';

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should pass validation with tags containing special characters', async () => {
      const dto = new CreateNoteDto();
      dto.title = 'Test Note';
      dto.content = 'This is a test note content';
      dto.tags = ['test-tag', 'important_tag', 'todo-item'];

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });
  });

  describe('transformation', () => {
    it('should transform title and content with whitespace trimming', () => {
      const plainObject = {
        title: '  Test Note  ',
        content: '  This is a test note content  ',
        tags: ['test', 'example'],
      };

      const dto = plainToClass(CreateNoteDto, plainObject);

      expect(dto.title).toBe('Test Note');
      expect(dto.content).toBe('This is a test note content');
      expect(dto.tags).toEqual(['test', 'example']);
    });

    it('should transform title and content without tags', () => {
      const plainObject = {
        title: '  Test Note  ',
        content: '  This is a test note content  ',
      };

      const dto = plainToClass(CreateNoteDto, plainObject);

      expect(dto.title).toBe('Test Note');
      expect(dto.content).toBe('This is a test note content');
      expect(dto.tags).toBeUndefined();
    });

    it('should handle empty strings in transformation', () => {
      const plainObject = {
        title: '   ',
        content: '   ',
      };

      const dto = plainToClass(CreateNoteDto, plainObject);

      expect(dto.title).toBe('');
      expect(dto.content).toBe('');
    });

    it('should handle null values in transformation', () => {
      const plainObject = {
        title: null,
        content: null,
        tags: null,
      };

      const dto = plainToClass(CreateNoteDto, plainObject);

      expect(dto.title).toBe('');
      expect(dto.content).toBe('');
      expect(dto.tags).toBeNull();
    });

    it('should handle undefined values in transformation', () => {
      const plainObject = {
        title: undefined,
        content: undefined,
        tags: undefined,
      };

      const dto = plainToClass(CreateNoteDto, plainObject);

      expect(dto.title).toBe('');
      expect(dto.content).toBe('');
      expect(dto.tags).toBeUndefined();
    });
  });
});
