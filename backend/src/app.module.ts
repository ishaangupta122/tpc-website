import { Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { APP_FILTER, APP_GUARD, APP_PIPE } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { validateEnv } from './core/env';
import { AppExceptionFilter } from './core/exception.filter';
import { AuthGuard } from './features/auth/auth.guard';
import { AuthModule } from './features/auth/auth.module';
import { AchievementsModule } from './features/achievements/achievements.module';
import { AicteCoursesModule } from './features/aicte-courses/aicte-courses.module';
import { CommitteeModule } from './features/committee/committee.module';
import { ContactModule } from './features/contact/contact.module';
import { DashboardModule } from './features/dashboard/dashboard.module';
import { DepartmentsModule } from './features/departments/departments.module';
import { DocumentsModule } from './features/documents/documents.module';
import { EventsModule } from './features/events/events.module';
import { FacultyModule } from './features/faculty/faculty.module';
import { GalleryModule } from './features/gallery/gallery.module';
import { MediaModule } from './features/media/media.module';
import { NoticesModule } from './features/notices/notices.module';
import { PlacementsModule } from './features/placements/placements.module';
import { PrincipalModule } from './features/principal/principal.module';
import { SuccessStoryModule } from './features/success-stories/success-stories.module';
import { SystemModule } from './features/system/system.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
      ignoreEnvFile: process.env.NODE_ENV === 'test',
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGO_URI'),
      }),
    }),
    AuthModule,
    AchievementsModule,
    AicteCoursesModule,
    CommitteeModule,
    ContactModule,
    DashboardModule,
    DepartmentsModule,
    DocumentsModule,
    EventsModule,
    FacultyModule,
    GalleryModule,
    MediaModule,
    NoticesModule,
    PlacementsModule,
    PrincipalModule,
    SuccessStoryModule,
    SystemModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: AuthGuard },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({ whitelist: true, transform: true }),
    },
    { provide: APP_FILTER, useClass: AppExceptionFilter },
  ],
})
export class AppModule {}
