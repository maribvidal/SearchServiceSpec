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

  private async verifyOwnership(siteId: string, auth0Id: string): Promise<Site> {
    if (!isValidObjectId(siteId)) {
      throw new BadRequestException(`El id "${siteId}" no es un ObjectId válido.`);
    }

    const user = await this.userModel.findOne({ auth0Id }).exec();
    if (!user) {
      throw new ForbiddenException('Usuario no registrado en la base de datos.');
    }

    const site = await this.siteModel.findById(siteId).exec();
    if (!site) {
      throw new NotFoundException(`No se encontró el sitio con id ${siteId}`);
    }

    // Corroborar que el userId del Site coincida con el del usuario actual
    if (site.userId.toString() !== user._id.toString()) {
      throw new ForbiddenException('No tenés permiso para acceder o modificar este sitio.');
    }

    return site;
  }

  create(createSiteDto: CreateSiteDto) {
    const createdSite = new this.siteModel(createSiteDto);
    return createdSite.save()
  }

  findAll() {
    return this.siteModel.find().exec();
  }

  async findOne(id: string) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`El id "${id}" no es un ObjectId válido.`);
    }

    const site = await this.siteModel.findById(id).exec();
    if (!site) {
      throw new NotFoundException(`No se encontró el sitio con id ${id}`);
    }

    return site;
  }

  findByUserId(userId: string) {
    return this.siteModel.find({'userId': userId }).exec();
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
}