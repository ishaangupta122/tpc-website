import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreatePlacementDto, PlacementRowDto } from './placement.model';
import { Placement, PlacementDocument } from './placement.model';

const toRow = (row: PlacementRowDto) => ({
  department: row.department,
  approvedIntake: row.approvedIntake,
  avgPackage: row.avgPackage,
});

@Injectable()
export class PlacementsService {
  constructor(
    @InjectModel(Placement.name)
    private readonly model: Model<PlacementDocument>,
  ) {}

  private orFail<T>(doc: T | null): T {
    if (!doc) throw new NotFoundException('Placement not found');
    return doc;
  }

  async create({ year, departments }: CreatePlacementDto) {
    const existing = await this.model.findOne({ year }).exec();
    if (!existing)
      return this.model.create({ year, departments: departments.map(toRow) });

    departments.forEach((row) => {
      const current = existing.departments.find(
        (dept) => dept.department === row.department,
      );
      if (current) Object.assign(current, toRow(row));
      else existing.departments.unshift(toRow(row));
    });
    return existing.save();
  }

  findAll() {
    return this.model.find().sort({ year: -1 }).exec();
  }

  async remove(id: string) {
    this.orFail(await this.model.findByIdAndDelete(id).exec());
    return { message: 'Placement deleted' };
  }

  async updateDepartment(
    id: string,
    departmentId: string,
    row: PlacementRowDto,
  ) {
    return this.orFail(
      await this.model
        .findOneAndUpdate(
          { _id: id, 'departments._id': departmentId },
          {
            $set: {
              'departments.$.department': row.department,
              'departments.$.approvedIntake': row.approvedIntake,
              'departments.$.avgPackage': row.avgPackage,
            },
          },
          { new: true },
        )
        .exec(),
    );
  }

  async removeDepartment(id: string, departmentId: string) {
    return this.orFail(
      await this.model
        .findByIdAndUpdate(
          id,
          { $pull: { departments: { _id: departmentId } } },
          { new: true },
        )
        .exec(),
    );
  }

  count() {
    return this.model.countDocuments().exec();
  }
}
