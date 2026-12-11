import { Model } from 'mongoose';
import { Site } from './schemas/site.schema';
import { User } from '../users/schemas/user.schema';
import { UpdateSiteDto } from './dto/update-site.dto';
import { CreateSiteDto } from './dto/create-site.dto';
export declare class SitesService {
    private siteModel;
    private userModel;
    constructor(siteModel: Model<Site>, userModel: Model<User>);
    private verifyOwnership;
    create(createSiteDto: CreateSiteDto): Promise<import("mongoose").Document<unknown, {}, Site, {}, import("mongoose").DefaultSchemaOptions> & Site & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(): Promise<(import("mongoose").Document<unknown, {}, Site, {}, import("mongoose").DefaultSchemaOptions> & Site & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string): Promise<(import("mongoose").Document<unknown, {}, Site, {}, import("mongoose").DefaultSchemaOptions> & Site & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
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
}
