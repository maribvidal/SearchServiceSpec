import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Auth0Guard } from '../auth/auth0.guard';
import { SnapshotsService } from './snapshots.service';

@ApiBearerAuth()
@UseGuards(Auth0Guard)
@Controller('snapshots')
export class SnapshotsController {
  constructor(private readonly snapshotsService: SnapshotsService) {}

  @Get('site/:siteId')
  @ApiOperation({ summary: 'Obtener las capturas (snapshots) de un sitio.' })
  findSnapshotsBySite(@Param('siteId') siteId: string, @Req() req: any) {
    return this.snapshotsService.findSnapshotsBySite(siteId, req.user.sub);
  }

  @Get(':snapshotId/documents')
  @ApiOperation({ summary: 'Obtener los documentos extraídos de una captura.' })
  findDocumentsBySnapshot(@Param('snapshotId') snapshotId: string, @Req() req: any) {
    return this.snapshotsService.findDocumentsBySnapshot(snapshotId, req.user.sub);
  }
}