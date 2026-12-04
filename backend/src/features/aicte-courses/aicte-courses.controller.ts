import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { AicteCoursesService } from './aicte-courses.service';
import {
  CreateAicteCourseDto,
  UpdateAicteCourseDto,
} from './aicte-course.model';
import { ReorderDto } from '../../core/request.dto';

@Controller('aicte-courses')
export class AicteCoursesController {
  constructor(private readonly service: AicteCoursesService) {}

  @Get()
  findAll() {
    return this.service.list();
  }

  @Put('reorder')
  reorder(@Body() { ids }: ReorderDto) {
    return this.service.reorder(ids);
  }

  @Post()
  create(@Body() dto: CreateAicteCourseDto) {
    return this.service.create({ ...dto });
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateAicteCourseDto) {
    return this.service.update(id, { ...dto });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
