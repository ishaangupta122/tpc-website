import {
  BadRequestException,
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
import { Request } from 'express';
import { DocumentsService } from './documents.service';
import { SectionPipe } from './section.pipe';
import { CreateDocumentDto, UpdateDocumentDto } from './document.model';
import { pdfUploadOptions, requiredUploadPath } from '../../core/uploads';
import { PageQueryDto, ReorderDto } from '../../core/request.dto';
import {
  DOCUMENT_SECTIONS,
  DocumentSection,
  documentFolder,
} from '../../core/uploads';

const sectionFolder = (req: Request) => {
  const section = req.params.section as DocumentSection;
  if (!DOCUMENT_SECTIONS.includes(section)) {
    throw new BadRequestException(
      `Unknown section "${section}". Allowed: ${DOCUMENT_SECTIONS.join(', ')}`,
    );
  }
  return documentFolder(section);
};

const upload = FileInterceptor('file', pdfUploadOptions(sectionFolder));

@Controller('documents')
export class DocumentsController {
  constructor(private readonly service: DocumentsService) {}

  @Get('sections')
  sections() {
    return DOCUMENT_SECTIONS;
  }

  @Get(':section')
  findAll(
    @Param('section', SectionPipe) section: DocumentSection,
    @Query() query: PageQueryDto,
  ) {
    return this.service.list(query, { section });
  }

  @Get(':section/:id')
  findOne(
    @Param('section', SectionPipe) section: DocumentSection,
    @Param('id') id: string,
  ) {
    return this.service.findOne(id, { section });
  }

  @Post(':section')
  @UseInterceptors(upload)
  create(
    @Param('section', SectionPipe) section: DocumentSection,
    @Body() dto: CreateDocumentDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.create(
      {
        title: dto.title,
        file: requiredUploadPath(documentFolder(section), file, 'PDF file'),
        originalName: file.originalname,
      },
      { section },
    );
  }

  @Put(':section/reorder')
  reorder(
    @Param('section', SectionPipe) section: DocumentSection,
    @Body() { ids }: ReorderDto,
  ) {
    return this.service.reorder(ids, { section });
  }

  @Put(':section/:id')
  @UseInterceptors(upload)
  update(
    @Param('section', SectionPipe) section: DocumentSection,
    @Param('id') id: string,
    @Body() dto: UpdateDocumentDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.update(
      id,
      {
        title: dto.title,
        ...(file && {
          file: requiredUploadPath(documentFolder(section), file),
          originalName: file.originalname,
        }),
      },
      { section },
    );
  }

  @Delete(':section/:id')
  remove(
    @Param('section', SectionPipe) section: DocumentSection,
    @Param('id') id: string,
  ) {
    return this.service.remove(id, { section });
  }
}
