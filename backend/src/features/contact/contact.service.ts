import { BadRequestException, Injectable } from '@nestjs/common';
import { SingleRecordService } from '../../core/base.services';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Contact, SaveContactDto, SOCIAL_PLATFORMS } from './contact.model';

const text = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

const PHONE = /^\+?[\d\s-]{7,15}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL = /^https?:\/\/[^\s/]+\.[^\s]+$/i;

const clean = (body: SaveContactDto) => {
  const name = text(body?.name, 200);
  const address = (typeof body?.address === 'string' ? body.address : '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 6)
    .join('\n');
  const phones = (Array.isArray(body?.phones) ? body.phones : [])
    .map((phone: unknown) => text(phone, 20))
    .filter(Boolean)
    .slice(0, 6);
  const email = text(body?.email, 200);

  if (!name) throw new BadRequestException('College name is required');
  if (!address) throw new BadRequestException('Address is required');
  if (phones.length === 0)
    throw new BadRequestException('At least one phone number is required');
  if (phones.some((phone: string) => !PHONE.test(phone)))
    throw new BadRequestException('Phone numbers must be 7 to 15 digits');
  if (!EMAIL.test(email))
    throw new BadRequestException('A valid email is required');

  const socials = Object.fromEntries(
    SOCIAL_PLATFORMS.map((platform) => [
      platform,
      text(body?.socials?.[platform], 500),
    ]),
  );
  const invalid = SOCIAL_PLATFORMS.filter(
    (platform) => socials[platform] && !URL.test(socials[platform]),
  );
  if (invalid.length)
    throw new BadRequestException(
      `Social links must be full web addresses starting with https:// (${invalid.join(', ')})`,
    );

  return {
    name,
    address,
    phones,
    email,
    hours: text(body?.hours, 200),
    socials,
  };
};

@Injectable()
export class ContactService extends SingleRecordService<Contact> {
  constructor(@InjectModel(Contact.name) model: Model<Contact>) {
    super(model);
  }

  save(body: SaveContactDto) {
    return this.saveChanges(clean(body));
  }
}
