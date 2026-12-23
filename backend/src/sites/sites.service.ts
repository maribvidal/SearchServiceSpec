import axios from 'axios';
import * as cheerio from 'cheerio';

import { TestExtractorDto } from './dto/test-extractor.dto';
import { runDocumentExtractor, runPageResolver } from './sandbox.helper';
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Site } from './schemas/site.schema';
import { User } from '../users/schemas/user.schema';
import { UpdateSiteDto } from './dto/update-site.dto';
import { CreateSiteDto } from './dto/create-site.dto';
import { GenerateScriptsDto } from './dto/generate-scripts.dto';
import { SnapshotsService } from '../snapshots/snapshots.service';

@Injectable()
export class SitesService {
  constructor(
    @InjectModel(Site.name) private siteModel: Model<Site>,
    @InjectModel(User.name) private userModel: Model<User>,
    private readonly snapshotsService: SnapshotsService,
  ) {}

  private async getCurrentUser(auth0Id: string): Promise<User> {
    const user = await this.userModel.findOne({ auth0Id }).exec();
    if (!user) {
      throw new ForbiddenException('Usuario no registrado en la base de datos.');
    }
    return user;
  }

  private async verifyOwnership(siteId: string, auth0Id: string): Promise<Site> {
    if (!isValidObjectId(siteId)) {
      throw new BadRequestException(`El id "${siteId}" no es un ObjectId válido.`);
    }

    const user = await this.getCurrentUser(auth0Id);

    const site = await this.siteModel.findById(siteId).exec();
    if (!site) {
      throw new NotFoundException(`No se encontró el sitio con id ${siteId}`);
    }

    if (site.userId.toString() !== user._id.toString()) {
      throw new ForbiddenException('No tenés permiso para acceder o modificar este sitio.');
    }

    return site;
  }

  async create(createSiteDto: CreateSiteDto, auth0Id: string) {
    const user = await this.getCurrentUser(auth0Id);
    const createdSite = new this.siteModel({
      ...createSiteDto,
      userId: user._id.toString(),
    });
    return createdSite.save();
  }

  async findAllByAuth0Id(auth0Id: string) {
    const user = await this.getCurrentUser(auth0Id);
    return this.siteModel.find({ userId: user._id.toString() }).exec();
  }

  findOne(id: string, auth0Id: string) {
    return this.verifyOwnership(id, auth0Id);
  }

  findByUserId(userId: string) {
    return this.siteModel.find({ userId }).exec();
  }

  async update(id: string, updateSiteDto: UpdateSiteDto, auth0Id: string) {
    await this.verifyOwnership(id, auth0Id);
    return this.siteModel
      .findByIdAndUpdate(id, updateSiteDto, { returnDocument: 'after' })
      .exec();
  }

  async remove(id: string, auth0Id: string) {
    const site = await this.verifyOwnership(id, auth0Id);
    await this.snapshotsService.deleteBySiteId(site._id);
    return this.siteModel.findByIdAndDelete(site._id).exec();
  }

  async testExtractor(dto: TestExtractorDto) {
    const startedAt = Date.now();

    let res;
    try {
      res = await axios.get<string>(dto.url, {
        timeout: 15000,
        responseType: 'text',
        headers: {
          'User-Agent': 'SearchServiceSpec-Tester/1.0',
        },
      });
    } catch (error: any) {
      throw new BadRequestException(
        `No se pudo descargar la URL "${dto.url}": ${error?.message || 'Error de red'}`,
      );
    }

    const contentType = String(res.headers['content-type'] || '');
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      throw new BadRequestException(
        `La URL no devolvió HTML válido (Content-Type: ${contentType || 'desconocido'}).`,
      );
    }

    const request = { url: dto.url };
    const response = {
      body: typeof res.data === 'string' ? res.data : String(res.data),
      data: typeof res.data === 'string' ? res.data : String(res.data),
      status: res.status,
      headers: res.headers,
    };

    try {
      const documents = await runDocumentExtractor(dto.documentExtractor, request, response);
      const links = await runPageResolver(dto.pageResolver, request, response);

      return {
        url: dto.url,
        elapsedMs: Date.now() - startedAt,
        documentsCount: documents.length,
        documents,
        linksCount: links.length,
        links: links.slice(0, 20), // Mostrar hasta 20 enlaces de muestra
      };
    } catch (error: any) {
      throw new BadRequestException(
        `Error ejecutando el script: ${error?.message || 'Error desconocido'}`,
      );
    }
  }

  private simplifyHtmlForPrompt(rawHtml: string): string {
    const $ = cheerio.load(rawHtml);
    $('script, style, noscript, svg, iframe').remove();

    // Quitamos comentarios HTML y atributos pesados (style, data-* largos)
    $('*').each((_, el) => {
      if (el.type === 'comment') {
        $(el).remove();
        return;
      }
      const attribs = (el as any).attribs as Record<string, string> | undefined;
      if (!attribs) return;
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

  private buildFallbackScripts(url: string, target: string) {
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

  async generateScripts(dto: GenerateScriptsDto) {
    const target = dto.target || 'both';

    // Descargar URL
    let rawHtml = '';
    try {
      const res = await axios.get<string>(dto.url, {
        timeout: 15000,
        responseType: 'text',
        headers: { 'User-Agent': 'SearchServiceSpec-AI-Assistant/1.0' },
      });
      rawHtml = typeof res.data === 'string' ? res.data : String(res.data);
    } catch (error: any) {
      throw new BadRequestException(
        `No se pudo descargar la URL "${dto.url}": ${error?.message || 'Error de red'}`,
      );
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

    const properties: Record<string, any> = {};
    const required: string[] = [];

    if (target !== 'pageResolver') {
      properties.documentExtractor = { type: 'STRING' };
      required.push('documentExtractor');
    }
    if (target !== 'documentExtractor') {
      properties.pageResolver = { type: 'STRING' };
      required.push('pageResolver');
    }

    try {
      const geminiRes = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
        {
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
        },
        { timeout: 25000 },
      );

      const rawText: string =
        geminiRes.data?.candidates?.at(0)?.content?.parts?.at(0)?.text || '';
      const parsed = JSON.parse(rawText);

      return {
        source: 'gemini',
        ...(parsed.documentExtractor ? { documentExtractor: parsed.documentExtractor } : {}),
        ...(parsed.pageResolver ? { pageResolver: parsed.pageResolver } : {}),
      };
    } catch (error: any) {
      throw new BadRequestException(
        `La IA no pudo generar el script en este momento: ${error?.response?.data?.error?.message || error?.message}`,
      );
    }
  }

}
