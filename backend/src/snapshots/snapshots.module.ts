import { Module } from '@nestjs/common';
import { SnapshotsController } from './snapshots.controller';
import { SnapshotsService } from './snapshots.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Site, SiteSchema } from '../sites/schemas/site.schema';
import { CrawledDocument, CrawledDocumentSchema } from './schemas/crawled-document.schema';
import { Snapshot, SnapshotSchema } from './schemas/snapshot.schema';

@Module({
  imports: [MongooseModule.forFeature(
      [
        { name: Snapshot.name, schema: SnapshotSchema },
        { name: CrawledDocument.name, schema: CrawledDocumentSchema },
        { name: Site.name, schema: SiteSchema },
    ])],
  controllers: [SnapshotsController],
  providers: [SnapshotsService]
})
export class SnapshotsModule {}
