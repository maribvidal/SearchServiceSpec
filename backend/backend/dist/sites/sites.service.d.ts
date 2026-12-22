import { TestExtractorDto } from './dto/test-extractor.dto';
import { Model } from 'mongoose';
import { Site } from './schemas/site.schema';
import { User } from '../users/schemas/user.schema';
import { UpdateSiteDto } from './dto/update-site.dto';
import { CreateSiteDto } from './dto/create-site.dto';
import { GenerateScriptsDto } from './dto/generate-scripts.dto';
export declare class SitesService {
    private siteModel;
    private userModel;
    constructor(siteModel: Model<Site>, userModel: Model<User>);
    private getCurrentUser;
    private verifyOwnership;
    create(createSiteDto: CreateSiteDto, auth0Id: string): Promise<import("mongoose").Document<unknown, {}, Site, {}, import("mongoose").DefaultSchemaOptions> & Site & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findAllByAuth0Id(auth0Id: string): Promise<(import("mongoose").Document<unknown, {}, Site, {}, import("mongoose").DefaultSchemaOptions> & Site & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string, auth0Id: string): Promise<Site>;
    findByUserId(userId: string): Promise<(import("mongoose").Document<unknown, {}, Site, {}, import("mongoose").DefaultSchemaOptions> & Site & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    update(id: string, updateSiteDto: UpdateSiteDto, auth0Id: string): Promise<(import("mongoose").Document<unknown, {}, Site, {}, import("mongoose").DefaultSchemaOptions> & Site & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    remove(id: string, auth0Id: string): Promise<(import("mongoose").Document<unknown, {}, Site, {}, import("mongoose").DefaultSchemaOptions> & Site & Required<{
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
    private simplifyHtmlForPrompt;
    private buildFallbackScripts;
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
