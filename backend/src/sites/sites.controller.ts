import { Controller, Req, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { SitesService } from './sites.service';
import { SnapshotsService } from '../snapshots/snapshots.service';
import { CreateSiteDto } from './dto/create-site.dto';
import { UpdateSiteDto } from './dto/update-site.dto';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Auth0Guard } from '../auth/auth0.guard';

@Controller('sites')
export class SitesController {
  constructor(
    private readonly sitesService: SitesService,
    private readonly snapshotsService: SnapshotsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo sitio.' })
  @UseGuards(Auth0Guard)
  @ApiBearerAuth()
  create(@Body() createSiteDto: CreateSiteDto) {
    return this.sitesService.create(createSiteDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los sitios creados.' })
  findAll() {
    return this.sitesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un sitio específico por su id.' })
  findOne(@Param('id') id: string) {
    return this.sitesService.findOne(id);
  }

  @Get(':siteId/snapshots')
  @ApiBearerAuth()
  @UseGuards(Auth0Guard)
  @ApiOperation({ summary: 'Obtener las capturas (snapshots) de un sitio.' })
  findSnapshotsBySite(@Param('siteId') siteId: string, @Req() req: any) {
    return this.snapshotsService.findSnapshotsBySite(siteId, req.user.sub);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modificar la información de un sitio específico por medio de su id. (No se pueden modificar los siguientes campos: name, url, userId)'})
  @UseGuards(Auth0Guard)
  @ApiBearerAuth()
  update(@Param('id') id: string, @Body() updateSiteDto: UpdateSiteDto, @Req() req: any) {
    return this.sitesService.update(id, updateSiteDto, req.user.sub);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un sitio específico por medio de su id.' })
  @UseGuards(Auth0Guard)
  @ApiBearerAuth()
  remove(@Param('id') id: string, @Req() req: any) {
    return this.sitesService.remove(id, req.user.sub);
  }
}
