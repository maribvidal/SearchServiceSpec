import axios from 'axios';
import { TestExtractorDto } from './dto/test-extractor.dto';
import { runDocumentExtractor, runPageResolver } from './sandbox.helper';
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Site } from './schemas/site.schema';
import { User } from '../users/schemas/user.schema';
import { UpdateSiteDto } from './dto/update-site.dto';
import { CreateSiteDto } from './dto/create-site.dto';

@Injectable()
export class SitesService {
  constructor(
    @InjectModel(Site.name) private siteModel: Model<Site>,
    @InjectModel(User.name) private userModel: Model<User>,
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
    await this.verifyOwnership(id, auth0Id);
    return this.siteModel.findByIdAndDelete(id).exec();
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
        links: links.slice(0, 20), // Mostramos hasta 20 enlaces de muestra
      };
    } catch (error: any) {
      throw new BadRequestException(
        `Error ejecutando el script: ${error?.message || 'Error desconocido'}`,
      );
    }
  }
}
