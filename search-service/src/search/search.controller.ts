import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { SearchService } from './search.service';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @UseGuards(ApiKeyGuard)
  @Get()
  search(@Query('q') q: string, @Req() req: any) {
    return this.searchService.search(q, req.user._id);
  }
}