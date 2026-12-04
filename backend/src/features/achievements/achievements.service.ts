import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Achievement } from './achievement.model';
import { CreateAchievementDto } from './achievement.model';
import { UpdateAchievementDto } from './achievement.model';
import { CrudService } from '../../core/base.services';
import { withFileUrls } from '../../core/uploads';
import { parseBlocks, withBlocksUrls } from '../../core/blocks';
import { parseDate, toDisplayDate, toIsoDate } from '../../core/dates';
import { Plain } from '../../core/request.dto';
import { publicBaseUrl } from '../../core/env';

@Injectable()
export class AchievementsService extends CrudService<Achievement> {
  protected readonly fileFields = ['image'];

  constructor(@InjectModel(Achievement.name) model: Model<Achievement>) {
    super(model, 'Achievement');
  }

  protected serialize(achievement: Plain) {
    return {
      ...withFileUrls(withBlocksUrls(achievement), 'image'),
      date: toDisplayDate(achievement.date),
      dateIso: toIsoDate(achievement.date),
    };
  }

  private toRecord(dto: UpdateAchievementDto, image?: string) {
    return {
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

  createAchievement(dto: CreateAchievementDto, image: string) {
    return this.create(this.toRecord(dto, image));
  }

  updateAchievement(id: string, dto: UpdateAchievementDto, image?: string) {
    return this.update(id, this.toRecord(dto, image));
  }
}
