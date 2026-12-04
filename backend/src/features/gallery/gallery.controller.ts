import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { GalleryService } from './gallery.service';
import { CreateGalleryDto, UpdateGalleryDto } from './gallery.model';
import { PageQueryDto, ReorderDto } from '../../core/request.dto';
import {
  imageUploadOptions,
  requiredUploadPath,
  uploadedPath,
} from '../../core/uploads';
import { IMAGE_FOLDERS } from '../../core/uploads';

const FOLDER = IMAGE_FOLDERS.gallery;
const upload = FileInterceptor('image', imageUploadOptions(FOLDER));

@Controller('gallery')
export class GalleryController {
  constructor(private readonly service: GalleryService) {}

  @Get()
  findAll(@Query() query: PageQueryDto) {
    return this.service.list(query);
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
    @Body() dto: CreateGalleryDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.create({
      description: dto.description,
      imageUrl: requiredUploadPath(FOLDER, file),
    });
  }

  @Put(':id')
  @UseInterceptors(upload)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateGalleryDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.update(id, {
      description: dto.description,
      imageUrl: uploadedPath(FOLDER, file),
    });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
