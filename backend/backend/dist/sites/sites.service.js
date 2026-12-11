"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SitesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const site_schema_1 = require("./schemas/site.schema");
const user_schema_1 = require("../users/schemas/user.schema");
let SitesService = class SitesService {
    siteModel;
    userModel;
    constructor(siteModel, userModel) {
        this.siteModel = siteModel;
        this.userModel = userModel;
    }
    async verifyOwnership(siteId, auth0Id) {
        const user = await this.userModel.findOne({ auth0Id }).exec();
        if (!user) {
            throw new common_1.ForbiddenException('Usuario no registrado en la base de datos.');
        }
        const site = await this.siteModel.findById(siteId).exec();
        if (!site) {
            throw new common_1.NotFoundException(`No se encontró el sitio con id ${siteId}`);
        }
        if (site.userId.toString() !== user._id.toString()) {
            throw new common_1.ForbiddenException('No tenés permiso para acceder o modificar este sitio.');
        }
        return site;
    }
    create(createSiteDto) {
        const createdSite = new this.siteModel(createSiteDto);
        return createdSite.save();
    }
    findAll() {
        return this.siteModel.find().exec();
    }
    findOne(id) {
        return this.siteModel.findById(id).exec();
    }
    findByUserId(userId) {
        return this.siteModel.find({ 'userId': userId }).exec();
    }
    async update(id, updateSiteDto, auth0Id) {
        await this.verifyOwnership(id, auth0Id);
        return this.siteModel
            .findByIdAndUpdate(id, updateSiteDto, { returnDocument: 'after' })
            .exec();
    }
    async remove(id, auth0Id) {
        await this.verifyOwnership(id, auth0Id);
        return this.siteModel.findByIdAndDelete(id).exec();
    }
};
exports.SitesService = SitesService;
exports.SitesService = SitesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(site_schema_1.Site.name)),
    __param(1, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], SitesService);
//# sourceMappingURL=sites.service.js.map