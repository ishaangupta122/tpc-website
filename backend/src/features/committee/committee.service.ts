import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Committee } from './committee.model';
import { CrudService } from '../../core/base.services';

@Injectable()
export class CommitteeService extends CrudService<Committee> {
  constructor(@InjectModel(Committee.name) model: Model<Committee>) {
    super(model, 'Committee member');
  }
}
