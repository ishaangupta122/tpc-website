import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { Plain } from '../../core/request.dto';

const COUNTED = {
  notices: 'notices',
  documents: 'sectiondocuments',
  events: 'events',
  achievements: 'updates',
  gallery: 'galleries',
  successStories: 'successstories',
  faculty: 'faculties',
  placementYears: 'placements',
  aicteCourses: 'aictecourses',
  committee: 'committees',
} as const;

const SOURCES: {
  section: string;
  collection: string;
  title: (doc: Plain) => string;
  detail?: (doc: Plain) => string;
}[] = [
  { section: 'notices', collection: 'notices', title: (d) => String(d.title) },
  {
    section: 'documents',
    collection: 'sectiondocuments',
    title: (d) => String(d.title),
    detail: (d) => String(d.section),
  },
  { section: 'events', collection: 'events', title: (d) => String(d.title) },
  {
    section: 'achievements',
    collection: 'updates',
    title: (d) => String(d.title),
  },
  {
    section: 'gallery',
    collection: 'galleries',
    title: (d) => String(d.description),
  },
  {
    section: 'successStories',
    collection: 'successstories',
    title: (d) => String(d.title),
  },
  { section: 'faculty', collection: 'faculties', title: (d) => String(d.name) },
  {
    section: 'placements',
    collection: 'placements',
    title: (d) => `Placements ${String(d.year)}`,
  },
  {
    section: 'departments',
    collection: 'departments',
    title: (d) => String(d.key),
    detail: (d) => String(d.key),
  },
  {
    section: 'aicteCourses',
    collection: 'aictecourses',
    title: (d) => String(d.department),
  },
  {
    section: 'committee',
    collection: 'committees',
    title: (d) => String(d.name),
  },
  {
    section: 'principal',
    collection: 'principals',
    title: () => "Principal's message",
  },
  {
    section: 'contact',
    collection: 'contacts',
    title: () => 'Contact details',
  },
];

const RECENT_LIMIT = 10;
const DAY_MS = 24 * 60 * 60 * 1000;
export const NOTICE_DAYS = 30;

export type Reminder =
  | { type: 'no-recent-notice'; days: number }
  | { type: 'old-highlights'; count: number; days: number };

@Injectable()
export class DashboardService {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  private collection(name: string) {
    return this.connection.collection(name);
  }

  async counts() {
    const entries = await Promise.all(
      Object.entries(COUNTED).map(async ([key, name]) => [
        key,
        await this.collection(name).estimatedDocumentCount(),
      ]),
    );
    return Object.fromEntries(entries) as Record<keyof typeof COUNTED, number>;
  }

  async summary(now = new Date()) {
    const [counts, reminders, recent] = await Promise.all([
      this.counts(),
      this.reminders(now),
      this.recent(),
    ]);
    return { counts, reminders, recent };
  }

  async reminders(now: Date): Promise<Reminder[]> {
    const items: Reminder[] = [];
    const daysAgo = (days: number) => new Date(now.getTime() - days * DAY_MS);

    const [latestNotice] = await this.collection('notices')
      .find({}, { projection: { createdAt: 1 } })
      .sort({ createdAt: -1 })
      .limit(1)
      .toArray();
    const lastNoticeAt = latestNotice?.createdAt as Date | undefined;
    if (!lastNoticeAt || lastNoticeAt < daysAgo(NOTICE_DAYS))
      items.push({ type: 'no-recent-notice', days: NOTICE_DAYS });

    const oldHighlights = await this.collection('notices').countDocuments({
      highlight: true,
      createdAt: { $lt: daysAgo(NOTICE_DAYS) },
    });
    if (oldHighlights)
      items.push({
        type: 'old-highlights',
        count: oldHighlights,
        days: NOTICE_DAYS,
      });

    return items;
  }

  async recent() {
    const lists = await Promise.all(
      SOURCES.map(async (source) => {
        const docs = await this.collection(source.collection)
          .find({ updatedAt: { $exists: true } })
          .sort({ updatedAt: -1 })
          .limit(RECENT_LIMIT)
          .toArray();
        return docs.map((doc) => {
          const updatedAt = doc.updatedAt as Date;
          const createdAt = doc.createdAt as Date | undefined;
          return {
            id: String(doc._id),
            section: source.section,
            detail: source.detail?.(doc) ?? null,
            title: source.title(doc),
            action:
              createdAt?.getTime() === updatedAt.getTime()
                ? 'created'
                : 'updated',
            updatedAt: updatedAt.toISOString(),
          };
        });
      }),
    );
    return lists
      .flat()
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, RECENT_LIMIT);
  }
}
