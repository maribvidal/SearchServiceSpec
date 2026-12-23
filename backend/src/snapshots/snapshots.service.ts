import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { isValidObjectId, Model } from 'mongoose';
import { Snapshot } from './schemas/snapshot.schema';
import { CrawledDocument } from './schemas/crawled-document.schema';
import { Site } from '../sites/schemas/site.schema';
import { User } from '../users/schemas/user.schema';

@Injectable()
export class SnapshotsService {
  constructor(
    @InjectModel(Snapshot.name) private snapshotModel: Model<Snapshot>,
    @InjectModel(CrawledDocument.name) private docModel: Model<CrawledDocument>,
    @InjectModel(Site.name) private siteModel: Model<Site>,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  private async getCurrentUser(auth0Id: string): Promise<User> {
    const user = await this.userModel.findOne({ auth0Id }).exec();
    if (!user) {
      throw new ForbiddenException('Usuario no registrado.');
    }
    return user;
  }

  async findSnapshotsBySite(siteId: string, auth0Id: string) {
    if (!isValidObjectId(siteId)) {
      throw new BadRequestException(`El id "${siteId}" no es un ObjectId válido.`);
    }
    
    const site = await this.siteModel.findById(siteId).exec();
    if (!site) {
      throw new NotFoundException(`No se encontró el sitio con id ${siteId}`);
    }

    const user = await this.getCurrentUser(auth0Id);

    if (site.userId.toString() !== user._id.toString()) {
      throw new ForbiddenException('No tenés permiso para ver las capturas de este sitio.');
    }

    return this.snapshotModel
      .find({ siteId: site._id })
      .sort({ startedAt: -1 })
      .exec();
  }

  async findDocumentsBySnapshot(snapshotId: string, auth0Id: string) {
   if (!isValidObjectId(snapshotId)) {
      throw new BadRequestException(`El id "${snapshotId}" no es un ObjectId válido.`);
    }

    const snapshot = await this.snapshotModel.findById(snapshotId).exec();
    if (!snapshot) {
      throw new NotFoundException(`No se encontró la captura con id ${snapshotId}`);
    }

    const user = await this.getCurrentUser(auth0Id);

    if (snapshot.userId.toString() !== user._id.toString()) {
      throw new ForbiddenException('No tenés permiso para ver los documentos de esta captura.');
    }

    return this.docModel.find({ snapshotId: snapshot._id }).exec();
  }

  async deleteBySiteId(siteId: string | mongoose.Types.ObjectId) {
    await Promise.all([
      this.docModel.deleteMany({ siteId }).exec(),
      this.snapshotModel.deleteMany({ siteId }).exec(),
    ]);
  }
}
