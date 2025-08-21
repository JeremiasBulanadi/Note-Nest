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
import { CreateNoteDto } from './dto/create-note.dto';
import { NotesService } from './notes.service';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { UpdateNoteDto } from './dto/update-note.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { NoteOwnershipGuard } from 'src/notes/guards/note-ownership.guard';

@Controller('notes')
export class NotesController {
  constructor(private readonly noteService: NotesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(
    @Body(ValidationPipe) createNoteDto: CreateNoteDto,
    @Req() req: any,
  ) {
    return await this.noteService.create(req.user._id, createNoteDto);
  }

  @Get()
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
  async findById(@Param('id', ParseObjectIdPipe) id: string) {
    return await this.noteService.findAll();
  }

  @UseGuards(JwtAuthGuard, NoteOwnershipGuard)
  @Put(':id')
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body(ValidationPipe) updateNoteDto: UpdateNoteDto,
  ) {
    return await this.noteService.update(id, updateNoteDto);
  }

  @UseGuards(JwtAuthGuard, NoteOwnershipGuard)
  @Delete(':id')
  async remove(@Param('id', ParseObjectIdPipe) id: string) {
    return await this.noteService.remove(id);
  }
}
