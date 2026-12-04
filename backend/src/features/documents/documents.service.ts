import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SectionDocument } from './document.model';
import { CrudService } from '../../core/base.services';
import { toAbsoluteUrl } from '../../core/uploads';
import { Plain } from '../../core/request.dto';

@Injectable()
export class DocumentsService extends CrudService<SectionDocument> {
  protected readonly fileFields = ['file'];

  constructor(
    @InjectModel(SectionDocument.name) model: Model<SectionDocument>,
  ) {
    super(model, 'Document');
  }

  protected serialize({ file, ...rest }: Plain) {
    return { ...rest, fileUrl: toAbsoluteUrl(file as string) };
  }
}
