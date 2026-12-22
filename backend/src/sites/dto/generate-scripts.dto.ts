import { IsIn, IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class GenerateScriptsDto {
  @IsUrl({ require_protocol: true })
  url: string;

  @IsString()
  @IsNotEmpty()
  prompt: string;

  @IsOptional()
  @IsIn(['documentExtractor', 'pageResolver', 'both'])
  target?: 'documentExtractor' | 'pageResolver' | 'both';
}