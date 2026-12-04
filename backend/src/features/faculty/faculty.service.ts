import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Faculty } from './faculty.model';
import { CreateFacultyDto } from './faculty.model';
import { UpdateFacultyDto } from './faculty.model';
import { CrudService } from '../../core/base.services';
import { withFileUrls } from '../../core/uploads';
import { applySections } from './faculty-sections';
import { parseDate, toDisplayDate, toIsoDate } from '../../core/dates';
import { Plain } from '../../core/request.dto';

const NO_PHONE = 'N/A';

export const yearsSince = (joined: Date | null, now = new Date()) => {
  if (!joined || joined > now) return null;
  let years = now.getUTCFullYear() - joined.getUTCFullYear();
  const anniversaryPassed =
    now.getUTCMonth() > joined.getUTCMonth() ||
    (now.getUTCMonth() === joined.getUTCMonth() &&
      now.getUTCDate() >= joined.getUTCDate());
  if (!anniversaryPassed) years--;
  return Math.max(years, 0);
};

@Injectable()
export class FacultyService extends CrudService<Faculty> {
  protected readonly fileFields = ['image'];

  constructor(@InjectModel(Faculty.name) model: Model<Faculty>) {
    super(model, 'Faculty');
  }

  protected serialize(faculty: Plain) {
    return {
      ...withFileUrls(faculty, 'image'),
      joinedDate: toDisplayDate(faculty.joinedDate),
      joinedDateIso: toIsoDate(faculty.joinedDate),
      experience: yearsSince(parseDate(faculty.joinedDate)),
    };
  }

  private toRecord(dto: UpdateFacultyDto, image?: string) {
    const record: Plain = { ...dto, image };
    applySections(record);
    if (dto.joinedDate !== undefined)
      record.joinedDate = parseDate(dto.joinedDate);
    if (dto.phone !== undefined) record.phone = dto.phone.trim() || NO_PHONE;
    return record;
  }

  createFaculty(dto: CreateFacultyDto, image?: string) {
    return this.create({ phone: NO_PHONE, ...this.toRecord(dto, image) });
  }

  updateFaculty(id: string, dto: UpdateFacultyDto, image?: string) {
    return this.update(id, this.toRecord(dto, image));
  }
}
