import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Put,
} from '@nestjs/common';
import { DepartmentsService } from './departments.service';
import { SaveDepartmentDto } from './department.model';
import { DEPARTMENT_KEYS, DepartmentKey } from './department.model';

@Controller('departments')
export class DepartmentsController {
  constructor(private readonly service: DepartmentsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Put(':key')
  save(@Param('key') key: string, @Body() body: SaveDepartmentDto) {
    if (!DEPARTMENT_KEYS.includes(key as DepartmentKey))
      throw new BadRequestException(`Unknown department "${key}"`);
    return this.service.save(key as DepartmentKey, body);
  }
}
