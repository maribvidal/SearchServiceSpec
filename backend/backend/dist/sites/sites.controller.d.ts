import { SitesService } from './sites.service';
import { CreateSiteDto } from './dto/create-site.dto';
import { UpdateSiteDto } from './dto/update-site.dto';
import { SnapshotsService } from '../snapshots/snapshots.service';
import { TestExtractorDto } from './dto/test-extractor.dto';
import { GenerateScriptsDto } from './dto/generate-scripts.dto';
export declare class SitesController {
    private readonly sitesService;
    private readonly snapshotsService;
    constructor(sitesService: SitesService, snapshotsService: SnapshotsService);
    create(createSiteDto: CreateSiteDto, req: any): Promise<import("mongoose").Document<unknown, {}, import("./schemas/site.schema").Site, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/site.schema").Site & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(req: any): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/site.schema").Site, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/site.schema").Site & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string, req: any): Promise<import("./schemas/site.schema").Site>;
    findSnapshotsBySite(siteId: string, req: any): Promise<(import("mongoose").Document<unknown, {}, import("../snapshots/schemas/snapshot.schema").Snapshot, {}, import("mongoose").DefaultSchemaOptions> & import("../snapshots/schemas/snapshot.schema").Snapshot & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    update(id: string, updateSiteDto: UpdateSiteDto, req: any): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/site.schema").Site, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/site.schema").Site & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    remove(id: string, req: any): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/site.schema").Site, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/site.schema").Site & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    testExtractor(dto: TestExtractorDto): Promise<{
        url: string;
        elapsedMs: number;
        documentsCount: number;
        documents: Record<string, any>[];
        linksCount: number;
        links: string[];
    }>;
    generateScripts(dto: GenerateScriptsDto): Promise<{
        note: string;
        pageResolver?: string | undefined;
        documentExtractor?: string | undefined;
        source: string;
    } | {
        pageResolver?: any;
        documentExtractor?: any;
        source: string;
    }>;
}
