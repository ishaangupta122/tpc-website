import { Body, Controller, Get, Put } from '@nestjs/common';
import { ContactService } from './contact.service';
import { SaveContactDto } from './contact.model';

@Controller('contact')
export class ContactController {
  constructor(private readonly service: ContactService) {}

  @Get()
  get() {
    return this.service.get();
  }

  @Put()
  save(@Body() body: SaveContactDto) {
    return this.service.save(body);
  }
}
