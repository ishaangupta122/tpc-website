import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Principal } from './principal.model';
import { SavePrincipalDto } from './principal.model';
import { SingleRecordService } from '../../core/base.services';
import { withFileUrls } from '../../core/uploads';
import { Plain } from '../../core/request.dto';

@Injectable()
export class PrincipalService extends SingleRecordService<Principal> {
  protected readonly fileFields = ['image'];

  constructor(@InjectModel(Principal.name) model: Model<Principal>) {
    super(model);
  }

  protected serialize(doc: Plain) {
    return withFileUrls(doc, 'image');
  }

  save(dto: SavePrincipalDto, image?: string) {
    return this.saveChanges({
      name: dto.name?.trim(),
      message: dto.message?.trim(),
      image,
    });
  }
}
