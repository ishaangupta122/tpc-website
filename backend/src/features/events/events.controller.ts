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
import { EventsService } from './events.service';
import { CreateEventDto } from './event.model';
import { UpdateEventDto } from './event.model';
import { PageQueryDto, ReorderDto } from '../../core/request.dto';
import { imageUploadOptions, uploadedPath } from '../../core/uploads';
import { IMAGE_FOLDERS } from '../../core/uploads';

const upload = FileInterceptor(
  'image',
  imageUploadOptions(IMAGE_FOLDERS.events),
);

@Controller('events')
export class EventsController {
  constructor(private readonly service: EventsService) {}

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
    @Body() dto: CreateEventDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.createEvent(
      dto,
      uploadedPath(IMAGE_FOLDERS.events, file),
    );
  }

  @Put(':id')
  @UseInterceptors(upload)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateEventDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.updateEvent(
      id,
      dto,
      uploadedPath(IMAGE_FOLDERS.events, file),
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
