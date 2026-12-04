import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notice } from './notice.model';
import { CrudService } from '../../core/base.services';
import { toAbsoluteUrl } from '../../core/uploads';
import { Plain } from '../../core/request.dto';

@Injectable()
export class NoticesService extends CrudService<Notice> {
  protected readonly fileFields = ['file'];

  constructor(@InjectModel(Notice.name) model: Model<Notice>) {
    super(model, 'Notice');
  }

  protected serialize({ file, ...rest }: Plain) {
    return { ...rest, fileUrl: toAbsoluteUrl(file as string) };
  }
}
