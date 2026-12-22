import { Controller, Req, Get, Post, Body, Patch, Param, Delete, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { SitesService } from './sites.service';
import { CreateSiteDto } from './dto/create-site.dto';
import { UpdateSiteDto } from './dto/update-site.dto';
import { Auth0Guard } from '../auth/auth0.guard';
import { SnapshotsService } from '../snapshots/snapshots.service';
import { TestExtractorDto } from './dto/test-extractor.dto';
import { GenerateScriptsDto } from './dto/generate-scripts.dto';

@Controller('sites')
export class SitesController {
  constructor(
    private readonly sitesService: SitesService,
    private readonly snapshotsService: SnapshotsService,
  ) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(Auth0Guard)
  @ApiOperation({ summary: 'Crear un nuevo sitio.' })
  create(@Body() createSiteDto: CreateSiteDto, @Req() req: any) {
    return this.sitesService.create(createSiteDto, req.user.sub);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(Auth0Guard)
  @ApiOperation({ summary: 'Obtener todos los sitios del usuario autenticado.' })
  findAll(@Req() req: any) {
    return this.sitesService.findAllByAuth0Id(req.user.sub);
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(Auth0Guard)
  @ApiOperation({ summary: 'Obtener un sitio específico por su id.' })
  findOne(@Param('id') id: string, @Req() req: any) {
    return this.sitesService.findOne(id, req.user.sub);
  }

  @Get(':siteId/snapshots')
  @ApiBearerAuth()
  @UseGuards(Auth0Guard)
  @ApiOperation({ summary: 'Obtener las capturas (snapshots) de un sitio.' })
  findSnapshotsBySite(@Param('siteId') siteId: string, @Req() req: any) {
    return this.snapshotsService.findSnapshotsBySite(siteId, req.user.sub);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(Auth0Guard)
  @ApiOperation({ summary: 'Modificar la información de un sitio específico por medio de su id. (No se pueden modificar los siguientes campos: name, url, userId)' })
  update(@Param('id') id: string, @Body() updateSiteDto: UpdateSiteDto, @Req() req: any) {
    return this.sitesService.update(id, updateSiteDto, req.user.sub);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(Auth0Guard)
  @ApiOperation({ summary: 'Eliminar un sitio específico por medio de su id.' })
  remove(@Param('id') id: string, @Req() req: any) {
    return this.sitesService.remove(id, req.user.sub);
  }

  @Post('test-extractor')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @UseGuards(Auth0Guard)
  @ApiOperation({ summary: 'Probar documentExtractor y pageResolver en vivo sobre una URL.' })
  testExtractor(@Body() dto: TestExtractorDto) {
    return this.sitesService.testExtractor(dto);
  }

  @Post('generate-scripts')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @UseGuards(Auth0Guard)
  @ApiOperation({ summary: 'Generar documentExtractor y/o pageResolver con IA a partir de una URL.' })
  generateScripts(@Body() dto: GenerateScriptsDto) {
    return this.sitesService.generateScripts(dto);
  }
}