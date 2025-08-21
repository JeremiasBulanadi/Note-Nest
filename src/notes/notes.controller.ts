import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import {
  CreateNoteDto,
  NoteResponseDto,
  PaginatedNotesResponseDto,
} from './dto/create-note.dto';
import { NotesService } from './notes.service';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { UpdateNoteDto } from './dto/update-note.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { NoteOwnershipGuard } from 'src/notes/guards/note-ownership.guard';
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiParam,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('notes')
@Controller('notes')
export class NotesController {
  constructor(private readonly noteService: NotesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new note' })
  @ApiResponse({
    status: 201,
    description: 'Note created successfully.',
    type: NoteResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async create(
    @Body(ValidationPipe) createNoteDto: CreateNoteDto,
    @Req() req: any,
  ) {
    return await this.noteService.create(req.user._id, createNoteDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all notes with pagination and filtering' })
  @ApiQuery({
    name: 'page',
    description: 'Page number for pagination',
    example: 1,
    required: false,
  })
  @ApiQuery({
    name: 'limit',
    description: 'Number of notes per page',
    example: 10,
    required: false,
  })
  @ApiQuery({
    name: 'tags',
    description: 'Comma-separated list of tags to filter by',
    example: 'work,important',
    required: false,
  })
  @ApiResponse({
    status: 200,
    description: 'Notes retrieved successfully.',
    type: PaginatedNotesResponseDto,
  })
  async findAll(
    @Query('page', ParseIntPipe) page = 1,
    @Query('limit', ParseIntPipe) limit = 10,
    @Query('tags') tags: string,
    @Req() req,
  ) {
    return await this.noteService.findAll(
      page,
      limit,
      tags ? tags.split(',') : [],
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get note by ID' })
  @ApiParam({
    name: 'id',
    description: 'The ID of the note to retrieve',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Note found successfully.',
    type: NoteResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Note not found.' })
  async findById(@Param('id', ParseObjectIdPipe) id: string) {
    return await this.noteService.findAll();
  }

  @UseGuards(JwtAuthGuard, NoteOwnershipGuard)
  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update note by ID' })
  @ApiParam({
    name: 'id',
    description: 'The ID of the note to update',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Note updated successfully.',
    type: NoteResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Note ownership required.',
  })
  @ApiResponse({ status: 404, description: 'Note not found.' })
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body(ValidationPipe) updateNoteDto: UpdateNoteDto,
  ) {
    return await this.noteService.update(id, updateNoteDto);
  }

  @UseGuards(JwtAuthGuard, NoteOwnershipGuard)
  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete note by ID' })
  @ApiParam({
    name: 'id',
    description: 'The ID of the note to delete',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Note deleted successfully.',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Note deleted successfully',
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Note ownership required.',
  })
  @ApiResponse({ status: 404, description: 'Note not found.' })
  async remove(@Param('id', ParseObjectIdPipe) id: string) {
    return await this.noteService.remove(id);
  }
}
