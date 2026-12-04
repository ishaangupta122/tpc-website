import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AicteCourse } from './aicte-course.model';
import { CrudService } from '../../core/base.services';

@Injectable()
export class AicteCoursesService extends CrudService<AicteCourse> {
  constructor(@InjectModel(AicteCourse.name) model: Model<AicteCourse>) {
    super(model, 'Course');
  }
}
