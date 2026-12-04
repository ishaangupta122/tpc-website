import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Event } from './event.model';
import { CreateEventDto } from './event.model';
import { UpdateEventDto } from './event.model';
import { CrudService } from '../../core/base.services';
import { withFileUrls } from '../../core/uploads';
import { parseBlocks, withBlocksUrls } from '../../core/blocks';
import { parseDate, toDisplayDate, toIsoDate } from '../../core/dates';
import { Plain } from '../../core/request.dto';
import { publicBaseUrl } from '../../core/env';

@Injectable()
export class EventsService extends CrudService<Event> {
  protected readonly fileFields = ['image'];

  constructor(@InjectModel(Event.name) model: Model<Event>) {
    super(model, 'Event');
  }

  protected serialize(event: Plain) {
    return {
      ...withFileUrls(withBlocksUrls(event), 'image'),
      date: toDisplayDate(event.date),
      dateIso: toIsoDate(event.date),
    };
  }

  private toRecord(dto: UpdateEventDto, image?: string) {
    return {
      category: dto.category,
      title: dto.title,
      description: dto.description,
      date: dto.date !== undefined ? parseDate(dto.date) : undefined,
      blocks:
        dto.blocks !== undefined
          ? parseBlocks(dto.blocks, publicBaseUrl())
          : undefined,
      image,
    };
  }

  createEvent(dto: CreateEventDto, image?: string) {
    return this.create(this.toRecord(dto, image));
  }

  updateEvent(id: string, dto: UpdateEventDto, image?: string) {
    return this.update(id, this.toRecord(dto, image));
  }
}
