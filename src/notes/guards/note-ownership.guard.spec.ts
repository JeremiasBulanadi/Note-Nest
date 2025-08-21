import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { NoteOwnershipGuard } from './note-ownership.guard';
import { NotesService } from '../notes.service';
import { Role } from '../../common/enums/role.enum';

describe('NoteOwnershipGuard', () => {
  let guard: NoteOwnershipGuard;
  let notesService: NotesService;

  const mockNotesService = {
    findById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NoteOwnershipGuard,
        {
          provide: NotesService,
          useValue: mockNotesService,
        },
      ],
    }).compile();

    guard = module.get<NoteOwnershipGuard>(NoteOwnershipGuard);
    notesService = module.get<NotesService>(NotesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  describe('canActivate', () => {
    const mockNoteId = '507f1f77bcf86cd799439011';
    const mockUserId = '507f1f77bcf86cd799439012';

    const createMockExecutionContext = (user: any, noteId: string = mockNoteId) => ({
      switchToHttp: () => ({
        getRequest: () => ({
          user,
          params: { id: noteId },
        }),
      }),
    } as ExecutionContext);

    it('should return true for admin user', async () => {
      const adminUser = {
        _id: mockUserId,
        name: 'Admin User',
        email: 'admin@example.com',
        role: Role.ADMIN,
      };

      const mockExecutionContext = createMockExecutionContext(adminUser);

      const result = await guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(notesService.findById).not.toHaveBeenCalled();
    });

    it('should return true when user owns the note', async () => {
      const regularUser = {
        _id: mockUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
      };

      const mockNote = {
        _id: mockNoteId,
        title: 'Test Note',
        content: 'Test content',
        owner: mockUserId,
        tags: ['test'],
      };

      mockNotesService.findById.mockResolvedValue(mockNote);

      const mockExecutionContext = createMockExecutionContext(regularUser);

      const result = await guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(notesService.findById).toHaveBeenCalledWith(mockNoteId);
    });

    it('should throw ForbiddenException when note is not found', async () => {
      const regularUser = {
        _id: mockUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
      };

      mockNotesService.findById.mockResolvedValue(null);

      const mockExecutionContext = createMockExecutionContext(regularUser);

      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
        new ForbiddenException('Note not found'),
      );

      expect(notesService.findById).toHaveBeenCalledWith(mockNoteId);
    });

    it('should throw ForbiddenException when user does not own the note', async () => {
      const regularUser = {
        _id: mockUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
      };

      const mockNote = {
        _id: mockNoteId,
        title: 'Test Note',
        content: 'Test content',
        owner: 'different-user-id',
        tags: ['test'],
      };

      mockNotesService.findById.mockResolvedValue(mockNote);

      const mockExecutionContext = createMockExecutionContext(regularUser);

      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
        new ForbiddenException('You do not own this note'),
      );

      expect(notesService.findById).toHaveBeenCalledWith(mockNoteId);
    });

    it('should handle string ID comparison correctly', async () => {
      const regularUser = {
        _id: mockUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
      };

      const mockNote = {
        _id: mockNoteId,
        title: 'Test Note',
        content: 'Test content',
        owner: mockUserId, // Same ID as user
        tags: ['test'],
      };

      mockNotesService.findById.mockResolvedValue(mockNote);

      const mockExecutionContext = createMockExecutionContext(regularUser);

      const result = await guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(notesService.findById).toHaveBeenCalledWith(mockNoteId);
    });

    it('should handle ObjectId comparison correctly', async () => {
      const regularUser = {
        _id: mockUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
      };

      const mockNote = {
        _id: mockNoteId,
        title: 'Test Note',
        content: 'Test content',
        owner: { toString: () => mockUserId }, // ObjectId-like object
        tags: ['test'],
      };

      mockNotesService.findById.mockResolvedValue(mockNote);

      const mockExecutionContext = createMockExecutionContext(regularUser);

      const result = await guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(notesService.findById).toHaveBeenCalledWith(mockNoteId);
    });

    it('should handle different note IDs', async () => {
      const regularUser = {
        _id: mockUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
      };

      const differentNoteId = '507f1f77bcf86cd799439013';
      const mockNote = {
        _id: differentNoteId,
        title: 'Test Note',
        content: 'Test content',
        owner: mockUserId,
        tags: ['test'],
      };

      mockNotesService.findById.mockResolvedValue(mockNote);

      const mockExecutionContext = createMockExecutionContext(regularUser, differentNoteId);

      const result = await guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(notesService.findById).toHaveBeenCalledWith(differentNoteId);
    });

    it('should handle service errors', async () => {
      const regularUser = {
        _id: mockUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: Role.USER,
      };

      const serviceError = new Error('Database error');
      mockNotesService.findById.mockRejectedValue(serviceError);

      const mockExecutionContext = createMockExecutionContext(regularUser);

      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow('Database error');

      expect(notesService.findById).toHaveBeenCalledWith(mockNoteId);
    });

    it('should handle user without role property', async () => {
      const userWithoutRole = {
        _id: mockUserId,
        name: 'John Doe',
        email: 'john.doe@example.com',
      };

      const mockNote = {
        _id: mockNoteId,
        title: 'Test Note',
        content: 'Test content',
        owner: mockUserId,
        tags: ['test'],
      };

      mockNotesService.findById.mockResolvedValue(mockNote);

      const mockExecutionContext = createMockExecutionContext(userWithoutRole);

      const result = await guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(notesService.findById).toHaveBeenCalledWith(mockNoteId);
    });
  });
});


