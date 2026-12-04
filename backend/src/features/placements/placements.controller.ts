import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { PlacementsService } from './placements.service';
import { CreatePlacementDto, PlacementRowDto } from './placement.model';

@Controller('placements')
export class PlacementsController {
  constructor(private readonly service: PlacementsService) {}

  @Post()
  create(@Body() dto: CreatePlacementDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  @Put(':id/departments/:departmentId')
  updateDepartment(
    @Param('id') id: string,
    @Param('departmentId') departmentId: string,
    @Body() row: PlacementRowDto,
  ) {
    return this.service.updateDepartment(id, departmentId, row);
  }

  @Delete(':id/departments/:departmentId')
  removeDepartment(
    @Param('id') id: string,
    @Param('departmentId') departmentId: string,
  ) {
    return this.service.removeDepartment(id, departmentId);
  }
}
