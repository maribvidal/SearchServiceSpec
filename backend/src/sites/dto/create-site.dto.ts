import { IsInt, IsNotEmpty, IsOptional, IsString, IsUrl, Max, Min } from 'class-validator';

export class CreateSiteDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsUrl({ require_protocol: true })
  url: string;

  @IsInt()
  @Min(1)
  @Max(5)
  depthLevel: number;

  @IsInt()
  @Min(1)
  captureFrequency: number;

  @IsString()
  @IsNotEmpty()
  documentExtractor: string;

  @IsOptional()
  @IsString()
  pageResolver?: string;

  @IsString()
  @IsNotEmpty()
  userId: string; // Luego lo obtendremos directo del JWT
}