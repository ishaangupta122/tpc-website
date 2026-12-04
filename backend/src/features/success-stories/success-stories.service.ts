import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SuccessStory } from './success-story.model';
import { CreateSuccessStoryDto } from './success-story.model';
import { UpdateSuccessStoryDto } from './success-story.model';
import { CrudService } from '../../core/base.services';
import { withFileUrls } from '../../core/uploads';
import { parseBlocks, withBlocksUrls } from '../../core/blocks';
import { Plain } from '../../core/request.dto';
import { publicBaseUrl } from '../../core/env';

@Injectable()
export class SuccessStoryService extends CrudService<SuccessStory> {
  protected readonly fileFields = ['image'];

  constructor(@InjectModel(SuccessStory.name) model: Model<SuccessStory>) {
    super(model, 'Success story');
  }

  protected serialize(story: Plain) {
    return withFileUrls(withBlocksUrls(story), 'image');
  }

  private toRecord(dto: UpdateSuccessStoryDto, image?: string) {
    return {
      title: dto.title,
      description: dto.description,
      blocks:
        dto.blocks !== undefined
          ? parseBlocks(dto.blocks, publicBaseUrl())
          : undefined,
      image,
    };
  }

  createStory(dto: CreateSuccessStoryDto, image: string) {
    return this.create(this.toRecord(dto, image));
  }

  updateStory(id: string, dto: UpdateSuccessStoryDto, image?: string) {
    return this.update(id, this.toRecord(dto, image));
  }
}
