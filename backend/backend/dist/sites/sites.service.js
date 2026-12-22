"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SitesService = void 0;
const axios_1 = __importDefault(require("axios"));
const cheerio = __importStar(require("cheerio"));
const sandbox_helper_1 = require("./sandbox.helper");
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
    async getCurrentUser(auth0Id) {
        const user = await this.userModel.findOne({ auth0Id }).exec();
        if (!user) {
            throw new common_1.ForbiddenException('Usuario no registrado en la base de datos.');
        }
        return user;
    }
    async verifyOwnership(siteId, auth0Id) {
        if (!(0, mongoose_2.isValidObjectId)(siteId)) {
            throw new common_1.BadRequestException(`El id "${siteId}" no es un ObjectId válido.`);
        }
        const user = await this.getCurrentUser(auth0Id);
        const site = await this.siteModel.findById(siteId).exec();
        if (!site) {
            throw new common_1.NotFoundException(`No se encontró el sitio con id ${siteId}`);
        }
        if (site.userId.toString() !== user._id.toString()) {
            throw new common_1.ForbiddenException('No tenés permiso para acceder o modificar este sitio.');
        }
        return site;
    }
    async create(createSiteDto, auth0Id) {
        const user = await this.getCurrentUser(auth0Id);
        const createdSite = new this.siteModel({
            ...createSiteDto,
            userId: user._id.toString(),
        });
        return createdSite.save();
    }
    async findAllByAuth0Id(auth0Id) {
        const user = await this.getCurrentUser(auth0Id);
        return this.siteModel.find({ userId: user._id.toString() }).exec();
    }
    findOne(id, auth0Id) {
        return this.verifyOwnership(id, auth0Id);
    }
    findByUserId(userId) {
        return this.siteModel.find({ userId }).exec();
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
    async testExtractor(dto) {
        const startedAt = Date.now();
        let res;
        try {
            res = await axios_1.default.get(dto.url, {
                timeout: 15000,
                responseType: 'text',
                headers: {
                    'User-Agent': 'SearchServiceSpec-Tester/1.0',
                },
            });
        }
        catch (error) {
            throw new common_1.BadRequestException(`No se pudo descargar la URL "${dto.url}": ${error?.message || 'Error de red'}`);
        }
        const contentType = String(res.headers['content-type'] || '');
        if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
            throw new common_1.BadRequestException(`La URL no devolvió HTML válido (Content-Type: ${contentType || 'desconocido'}).`);
        }
        const request = { url: dto.url };
        const response = {
            body: typeof res.data === 'string' ? res.data : String(res.data),
            data: typeof res.data === 'string' ? res.data : String(res.data),
            status: res.status,
            headers: res.headers,
        };
        try {
            const documents = await (0, sandbox_helper_1.runDocumentExtractor)(dto.documentExtractor, request, response);
            const links = await (0, sandbox_helper_1.runPageResolver)(dto.pageResolver, request, response);
            return {
                url: dto.url,
                elapsedMs: Date.now() - startedAt,
                documentsCount: documents.length,
                documents,
                linksCount: links.length,
                links: links.slice(0, 20),
            };
        }
        catch (error) {
            throw new common_1.BadRequestException(`Error ejecutando el script: ${error?.message || 'Error desconocido'}`);
        }
    }
    simplifyHtmlForPrompt(rawHtml) {
        const $ = cheerio.load(rawHtml);
        $('script, style, noscript, svg, iframe').remove();
        $('*').each((_, el) => {
            if (el.type === 'comment') {
                $(el).remove();
                return;
            }
            const attribs = el.attribs;
            if (!attribs)
                return;
            for (const attr of Object.keys(attribs)) {
                if (attr === 'style' || (attr.startsWith('data-') && attribs[attr].length > 40)) {
                    $(el).removeAttr(attr);
                }
            }
        });
        const bodyHtml = ($('body').html() || $.html())
            .replace(/<!--[\s\S]*?-->/g, '')
            .replace(/\s+/g, ' ')
            .trim();
        return bodyHtml.slice(0, 25000);
    }
    buildFallbackScripts(url, target) {
        const documentExtractor = `function extract(request, response) {
  const $ = cheerio.load(response.body);
  return [{
    name: $('h1').first().text().trim() || $('title').text().trim(),
    url: request.url,
    description: $('meta[name="description"]').attr('content') || $('p').first().text().trim()
  }];
}`;
        const pageResolver = `function resolvePages(request, response) {
  const $ = cheerio.load(response.body);
  const baseHost = new URL(request.url).hostname;
  return $('a')
    .map((_, el) => $(el).attr('href'))
    .get()
    .filter((href) => href && (href.startsWith('/') || href.includes(baseHost)));
}`;
        return {
            source: 'fallback',
            ...(target !== 'pageResolver' ? { documentExtractor } : {}),
            ...(target !== 'documentExtractor' ? { pageResolver } : {}),
            note: 'Configurá GEMINI_API_KEY en backend/.env para generar selectores personalizados con IA.',
        };
    }
    async generateScripts(dto) {
        const target = dto.target || 'both';
        let rawHtml = '';
        try {
            const res = await axios_1.default.get(dto.url, {
                timeout: 15000,
                responseType: 'text',
                headers: { 'User-Agent': 'SearchServiceSpec-AI-Assistant/1.0' },
            });
            rawHtml = typeof res.data === 'string' ? res.data : String(res.data);
        }
        catch (error) {
            throw new common_1.BadRequestException(`No se pudo descargar la URL "${dto.url}": ${error?.message || 'Error de red'}`);
        }
        const apiKey = process.env.GEMINI_API_KEY?.trim();
        if (!apiKey) {
            return this.buildFallbackScripts(dto.url, target);
        }
        const htmlSnippet = this.simplifyHtmlForPrompt(rawHtml);
        const systemPrompt = `Sos un experto en web scraping con Node.js y Cheerio.
Debés generar scripts JavaScript compatibles con este sandbox:
- El código DEBE empezar con "function extract(request, response) {" (para documentExtractor) o "function resolvePages(request, response) {" (para pageResolver).
- Ya existe la variable global "cheerio". Usá: const $ = cheerio.load(response.body);
- "request.url" tiene la URL actual.
- documentExtractor debe devolver un array de objetos donde cada objeto tenga idealmente "name", "url" (absoluta o usando new URL(href, request.url).href) y "description" (más otros campos útiles que pida el usuario).
- pageResolver debe devolver un array de strings (URLs o rutas href).
- NO uses require(), import, fetch, ni comentarios fuera de las funciones.
Respondé ÚNICAMENTE con un JSON válido (sin bloques markdown) con las claves solicitadas.`;
        const userPrompt = `URL analizada: ${dto.url}
Qué quiere el usuario: "${dto.prompt}"
Qué scripts generar: ${target} (si es "both", incluí "documentExtractor" y "pageResolver" en el JSON; si es uno solo, incluí solo esa clave).

Muestra del HTML real de la página:
${htmlSnippet}`;
        const properties = {};
        const required = [];
        if (target !== 'pageResolver') {
            properties.documentExtractor = { type: 'STRING' };
            required.push('documentExtractor');
        }
        if (target !== 'documentExtractor') {
            properties.pageResolver = { type: 'STRING' };
            required.push('pageResolver');
        }
        try {
            const geminiRes = await axios_1.default.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`, {
                contents: [
                    {
                        role: 'user',
                        parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
                    },
                ],
                generationConfig: {
                    temperature: 0.2,
                    responseMimeType: 'application/json',
                    responseSchema: {
                        type: 'OBJECT',
                        properties,
                        required,
                    },
                },
            }, { timeout: 25000 });
            const rawText = geminiRes.data?.candidates?.at(0)?.content?.parts?.at(0)?.text || '';
            const parsed = JSON.parse(rawText);
            return {
                source: 'gemini',
                ...(parsed.documentExtractor ? { documentExtractor: parsed.documentExtractor } : {}),
                ...(parsed.pageResolver ? { pageResolver: parsed.pageResolver } : {}),
            };
        }
        catch (error) {
            throw new common_1.BadRequestException(`La IA no pudo generar el script en este momento: ${error?.response?.data?.error?.message || error?.message}`);
        }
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