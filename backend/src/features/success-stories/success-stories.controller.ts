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
import { SuccessStoryService } from './success-stories.service';
import { CreateSuccessStoryDto } from './success-story.model';
import { UpdateSuccessStoryDto } from './success-story.model';
import { ReorderDto } from '../../core/request.dto';
import {
  imageUploadOptions,
  requiredUploadPath,
  uploadedPath,
} from '../../core/uploads';
import { IMAGE_FOLDERS } from '../../core/uploads';

const FOLDER = IMAGE_FOLDERS.successStories;
const upload = FileInterceptor('image', imageUploadOptions(FOLDER));

@Controller('success-stories')
export class SuccessStoryController {
  constructor(private readonly service: SuccessStoryService) {}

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
    @Body() dto: CreateSuccessStoryDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.createStory(dto, requiredUploadPath(FOLDER, file));
  }

  @Put(':id')
  @UseInterceptors(upload)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateSuccessStoryDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.updateStory(id, dto, uploadedPath(FOLDER, file));
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
