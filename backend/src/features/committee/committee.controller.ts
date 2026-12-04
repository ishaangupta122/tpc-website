import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { CommitteeService } from './committee.service';
import { CreateCommitteeDto, UpdateCommitteeDto } from './committee.model';
import { ReorderDto } from '../../core/request.dto';

@Controller('committee')
export class CommitteeController {
  constructor(private readonly service: CommitteeService) {}

  @Get()
  findAll() {
    return this.service.list();
  }

  @Put('reorder')
  reorder(@Body() { ids }: ReorderDto) {
    return this.service.reorder(ids);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateCommitteeDto) {
    return this.service.create({ ...dto });
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCommitteeDto) {
    return this.service.update(id, { ...dto });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
