import { NotFoundException } from '@nestjs/common';
import { FilterQuery, Model, UpdateQuery } from 'mongoose';
import { deleteReplacedFiles, deleteUploadedFile } from './uploads';
import { Page, PageQueryDto, Plain } from './request.dto';

export const LIST_SORT = { order: 1, _id: -1 } as const;
const DEFAULT_PAGE_SIZE = 20;

export abstract class CrudService<T> {
  protected readonly fileFields: string[] = [];

  constructor(
    protected readonly model: Model<T>,
    private readonly label: string,
  ) {}

  protected serialize(doc: Plain): Plain {
    return doc;
  }

  private notFound() {
    return new NotFoundException(`${this.label} not found`);
  }

  async list(
    query: PageQueryDto = {},
    scope: FilterQuery<T> = {},
  ): Promise<Plain[] | Page<Plain>> {
    const find = () => this.model.find(scope).sort(LIST_SORT).lean<Plain[]>();
    if (!query.page) {
      const docs = await find().exec();
      return docs.map((doc) => this.serialize(doc));
    }
    const limit = query.limit ?? DEFAULT_PAGE_SIZE;
    const [docs, total] = await Promise.all([
      find()
        .skip((query.page - 1) * limit)
        .limit(limit)
        .exec(),
      this.model.countDocuments(scope).exec(),
    ]);
    return {
      items: docs.map((doc) => this.serialize(doc)),
      total,
      page: query.page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  protected async getDocOrFail(id: string, scope: FilterQuery<T> = {}) {
    const doc = await this.model.findOne({ ...scope, _id: id }).exec();
    if (!doc) throw this.notFound();
    return doc;
  }

  async findOne(id: string, scope: FilterQuery<T> = {}) {
    const doc = await this.model
      .findOne({ ...scope, _id: id })
      .lean<Plain>()
      .exec();
    if (!doc) throw this.notFound();
    return this.serialize(doc);
  }

  async create(data: Plain, scope: FilterQuery<T> = {}) {
    const first = await this.model
      .findOne({ ...scope, order: { $ne: null } })
      .sort({ order: 1 })
      .select('order')
      .lean<{ order?: number }>()
      .exec();
    const order = typeof first?.order === 'number' ? first.order - 1 : 0;
    const doc = await new this.model({ ...data, ...scope, order }).save();
    return this.serialize(doc.toObject());
  }

  async update(id: string, changes: Plain, scope: FilterQuery<T> = {}) {
    const doc = await this.getDocOrFail(id, scope);
    const before = doc.toObject();
    Object.entries(changes).forEach(([key, value]) => {
      if (value !== undefined) doc.set(key, value);
    });
    await doc.save();
    const after = doc.toObject();
    deleteReplacedFiles(before, after, this.fileFields);
    return this.serialize(after);
  }

  async remove(id: string, scope: FilterQuery<T> = {}) {
    const doc = await this.model
      .findOneAndDelete({ ...scope, _id: id })
      .lean<Plain>()
      .exec();
    if (!doc) throw this.notFound();
    this.fileFields.forEach((field) =>
      deleteUploadedFile(doc[field] as string),
    );
    return { message: `${this.label} deleted` };
  }

  async reorder(ids: string[], scope: FilterQuery<T> = {}) {
    if (ids.length > 0)
      await this.model.bulkWrite(
        ids.map((id, index) => ({
          updateOne: {
            filter: { ...scope, _id: id },
            update: { $set: { order: index } },
          },
        })) as Parameters<Model<T>['bulkWrite']>[0],
      );
    return this.list({}, scope);
  }

  count(scope: FilterQuery<T> = {}) {
    return this.model.countDocuments(scope).exec();
  }
}

export abstract class SingleRecordService<T> {
  protected readonly fileFields: string[] = [];

  constructor(protected readonly model: Model<T>) {}

  protected serialize(doc: Plain): Plain {
    return doc;
  }

  async get() {
    const doc = await this.model.findOne().lean<Plain>().exec();
    return doc ? this.serialize(doc) : {};
  }

  protected async saveChanges(changes: Plain) {
    const set = Object.fromEntries(
      Object.entries(changes).filter(([, value]) => value !== undefined),
    );
    const before = await this.model.findOne().lean<Plain>().exec();
    const saved = await this.model
      .findOneAndUpdate({}, { $set: set } as UpdateQuery<T>, {
        new: true,
        upsert: true,
        runValidators: true,
      })
      .lean<Plain>()
      .exec();
    deleteReplacedFiles(before, saved, this.fileFields);
    return this.serialize(saved);
  }
}
