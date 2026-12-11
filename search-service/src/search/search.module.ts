import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { User, UserSchema } from '../schemas/user.schema';
import { Snapshot, SnapshotSchema } from '../schemas/snapshot.schema';
import { CrawledDocument, CrawledDocumentSchema } from '../schemas/crawled-document.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Snapshot.name, schema: SnapshotSchema },
      { name: CrawledDocument.name, schema: CrawledDocumentSchema },
    ]),
  ],
  controllers: [SearchController],
  providers: [SearchService, ApiKeyGuard],
})

export class SearchModule {}