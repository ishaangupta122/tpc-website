import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User } from './auth.model';

@Injectable()
export class AdminSeedService implements OnModuleInit {
  private readonly logger = new Logger(AdminSeedService.name);

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit() {
    const email = this.config.get<string>('ADMIN_EMAIL')?.trim().toLowerCase();
    const password = this.config.get<string>('ADMIN_PASSWORD');
    const existing = await this.userModel.findOne().select('email').lean();

    if (existing) {
      if (email && email !== existing.email)
        this.logger.warn(
          `An admin account (${existing.email}) already exists, so ADMIN_EMAIL is ignored. ` +
            'To replace it, delete it from the users collection and restart.',
        );
      return;
    }

    if (!email || !password) {
      this.logger.warn(
        'No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD and restart to create one.',
      );
      return;
    }

    await this.userModel.create({
      name: this.config.get<string>('ADMIN_NAME', 'Admin'),
      email,
      password: await bcrypt.hash(password, 12),
    });
    this.logger.log(`Admin account created for ${email}`);
  }
}
