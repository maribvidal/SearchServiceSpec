import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
import { CrawledDocument } from '../schemas/crawled-document.schema';
import { Snapshot } from '../schemas/snapshot.schema';

@Injectable()
export class SearchService {
  constructor(
    @InjectModel(CrawledDocument.name) private docModel: Model<CrawledDocument>,
    @InjectModel(Snapshot.name) private snapshotModel: Model<Snapshot>,
  ) {}

  async search(query: string, userId: mongoose.Types.ObjectId): Promise<CrawledDocument[]> {
    const trimmed = query?.trim();
    if (!trimmed) {
      throw new BadRequestException('El parámetro de búsqueda "q" es obligatorio.');
    }

    // 1. Obtener el último snapshot 'completed' de cada sitio de este usuario
    const latestSnapshots = await this.snapshotModel.aggregate([
      { $match: { userId, status: 'completed' } },
      { $sort: { startedAt: -1 } },
      { $group: { _id: '$siteId', latestSnapshotId: { $first: '$_id' } } },
    ]);

    const snapshotIds = latestSnapshots.map((s) => s.latestSnapshotId);
    if (snapshotIds.length === 0) {
      return [];
    }

    // 2. Búsqueda full-text en MongoDB ordenada por relevancia
    return this.docModel
      .find(
        {
          userId,
          snapshotId: { $in: snapshotIds },
          $text: { $search: trimmed },
        },
        { score: { $meta: 'textScore' } },
      )
      .sort({ score: { $meta: 'textScore' } })
      .limit(50)
      .select('name url description data siteId snapshotId')
      .exec();
  }
}
