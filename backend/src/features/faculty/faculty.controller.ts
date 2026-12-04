import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { FacultyService } from './faculty.service';
import { CreateFacultyDto } from './faculty.model';
import { UpdateFacultyDto } from './faculty.model';
import { ReorderDto } from '../../core/request.dto';
import { imageUploadOptions, uploadedPath } from '../../core/uploads';
import { IMAGE_FOLDERS } from '../../core/uploads';

const FOLDER = IMAGE_FOLDERS.faculty;
const upload = FileInterceptor('image', imageUploadOptions(FOLDER));

@Controller('faculty')
export class FacultyController {
  constructor(private readonly service: FacultyService) {}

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
  @UseInterceptors(upload)
  create(
    @Body() dto: CreateFacultyDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.createFaculty(dto, uploadedPath(FOLDER, file));
  }

  @Put(':id')
  @UseInterceptors(upload)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateFacultyDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.updateFaculty(id, dto, uploadedPath(FOLDER, file));
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
