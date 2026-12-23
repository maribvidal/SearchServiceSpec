import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CrawlerService } from './crawler.service';
import { PuppeteerService } from './puppeteer.service';
import { Site, SiteSchema } from '../schemas/site.schema';
import { Snapshot, SnapshotSchema } from '../schemas/snapshot.schema';
import { CrawledDocument, CrawledDocumentSchema } from '../schemas/crawled-document.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Site.name, schema: SiteSchema },
      { name: Snapshot.name, schema: SnapshotSchema },
      { name: CrawledDocument.name, schema: CrawledDocumentSchema },
    ]),
  ],
  providers: [CrawlerService, PuppeteerService],
})
export class CrawlerModule {}
