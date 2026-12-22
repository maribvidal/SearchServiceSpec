import { IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class TestExtractorDto {
  @IsUrl({ require_protocol: true })
  url: string;

  @IsString()
  @IsNotEmpty()
  documentExtractor: string;

  @IsOptional()
  @IsString()
  pageResolver?: string;
}