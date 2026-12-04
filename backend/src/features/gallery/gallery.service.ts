import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Gallery } from './gallery.model';
import { CrudService } from '../../core/base.services';
import { withFileUrls } from '../../core/uploads';
import { Plain } from '../../core/request.dto';

@Injectable()
export class GalleryService extends CrudService<Gallery> {
  protected readonly fileFields = ['imageUrl'];

  constructor(@InjectModel(Gallery.name) model: Model<Gallery>) {
    super(model, 'Gallery image');
  }

  protected serialize(image: Plain) {
    return withFileUrls(image, 'imageUrl');
  }
}
