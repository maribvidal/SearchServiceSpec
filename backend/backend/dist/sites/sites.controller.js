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
exports.SitesController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const sites_service_1 = require("./sites.service");
const create_site_dto_1 = require("./dto/create-site.dto");
const update_site_dto_1 = require("./dto/update-site.dto");
const auth0_guard_1 = require("../auth/auth0.guard");
const snapshots_service_1 = require("../snapshots/snapshots.service");
const test_extractor_dto_1 = require("./dto/test-extractor.dto");
const generate_scripts_dto_1 = require("./dto/generate-scripts.dto");
let SitesController = class SitesController {
    sitesService;
    snapshotsService;
    constructor(sitesService, snapshotsService) {
        this.sitesService = sitesService;
        this.snapshotsService = snapshotsService;
    }
    create(createSiteDto, req) {
        return this.sitesService.create(createSiteDto, req.user.sub);
    }
    findAll(req) {
        return this.sitesService.findAllByAuth0Id(req.user.sub);
    }
    findOne(id, req) {
        return this.sitesService.findOne(id, req.user.sub);
    }
    findSnapshotsBySite(siteId, req) {
        return this.snapshotsService.findSnapshotsBySite(siteId, req.user.sub);
    }
    update(id, updateSiteDto, req) {
        return this.sitesService.update(id, updateSiteDto, req.user.sub);
    }
    remove(id, req) {
        return this.sitesService.remove(id, req.user.sub);
    }
    testExtractor(dto) {
        return this.sitesService.testExtractor(dto);
    }
    generateScripts(dto) {
        return this.sitesService.generateScripts(dto);
    }
};
exports.SitesController = SitesController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(auth0_guard_1.Auth0Guard),
    (0, swagger_1.ApiOperation)({ summary: 'Crear un nuevo sitio.' }),
    openapi.ApiResponse({ status: 201, type: Object }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_site_dto_1.CreateSiteDto, Object]),
    __metadata("design:returntype", void 0)
], SitesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(auth0_guard_1.Auth0Guard),
    (0, swagger_1.ApiOperation)({ summary: 'Obtener todos los sitios del usuario autenticado.' }),
    openapi.ApiResponse({ status: 200, type: [Object] }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SitesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(auth0_guard_1.Auth0Guard),
    (0, swagger_1.ApiOperation)({ summary: 'Obtener un sitio específico por su id.' }),
    openapi.ApiResponse({ status: 200, type: require("./schemas/site.schema").Site }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], SitesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)(':siteId/snapshots'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(auth0_guard_1.Auth0Guard),
    (0, swagger_1.ApiOperation)({ summary: 'Obtener las capturas (snapshots) de un sitio.' }),
    openapi.ApiResponse({ status: 200, type: [Object] }),
    __param(0, (0, common_1.Param)('siteId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], SitesController.prototype, "findSnapshotsBySite", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(auth0_guard_1.Auth0Guard),
    (0, swagger_1.ApiOperation)({ summary: 'Modificar la información de un sitio específico por medio de su id. (No se pueden modificar los siguientes campos: name, url, userId)' }),
    openapi.ApiResponse({ status: 200, type: Object }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_site_dto_1.UpdateSiteDto, Object]),
    __metadata("design:returntype", void 0)
], SitesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(auth0_guard_1.Auth0Guard),
    (0, swagger_1.ApiOperation)({ summary: 'Eliminar un sitio específico por medio de su id.' }),
    openapi.ApiResponse({ status: 200, type: Object }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], SitesController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)('test-extractor'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(auth0_guard_1.Auth0Guard),
    (0, swagger_1.ApiOperation)({ summary: 'Probar documentExtractor y pageResolver en vivo sobre una URL.' }),
    openapi.ApiResponse({ status: common_1.HttpStatus.OK }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [test_extractor_dto_1.TestExtractorDto]),
    __metadata("design:returntype", void 0)
], SitesController.prototype, "testExtractor", null);
__decorate([
    (0, common_1.Post)('generate-scripts'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(auth0_guard_1.Auth0Guard),
    (0, swagger_1.ApiOperation)({ summary: 'Generar documentExtractor y/o pageResolver con IA a partir de una URL.' }),
    openapi.ApiResponse({ status: common_1.HttpStatus.OK, type: Object }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [generate_scripts_dto_1.GenerateScriptsDto]),
    __metadata("design:returntype", void 0)
], SitesController.prototype, "generateScripts", null);
exports.SitesController = SitesController = __decorate([
    (0, common_1.Controller)('sites'),
    __metadata("design:paramtypes", [sites_service_1.SitesService,
        snapshots_service_1.SnapshotsService])
], SitesController);
//# sourceMappingURL=sites.controller.js.map