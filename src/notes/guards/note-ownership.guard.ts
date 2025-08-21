import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Role } from 'src/common/enums/role.enum';
import { NotesService } from 'src/notes/notes.service';

@Injectable()
export class NoteOwnershipGuard implements CanActivate {
  constructor(private readonly notesService: NotesService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const noteId = request.params.id;

    if (user.role === Role.ADMIN) return true;

    const note = await this.notesService.findById(noteId);

    if (!note) {
      throw new ForbiddenException('Note not found');
    }

    if (note.owner.toString() !== user._id.toString()) {
      throw new ForbiddenException('You do not own this note');
    }

    return true;
  }
}
