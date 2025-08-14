import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsArray, ValidateNested, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class PresignedUrlRequestDto {
  @ApiProperty({
    description: 'File name',
    example: 'document.pdf',
  })
  @IsString()
  fileName: string;

  @ApiProperty({
    description: 'MIME type of the file',
    example: 'application/pdf',
  })
  @IsString()
  contentType: string;

  @ApiPropertyOptional({
    description: 'File size in bytes',
    example: 1048576,
  })
  @IsOptional()
  @IsNumber()
  fileSize?: number;
}

export class GeneratePresignedUrlsDto {
  @ApiProperty({
    description: 'Array of files to generate presigned URLs for',
    type: [PresignedUrlRequestDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PresignedUrlRequestDto)
  files: PresignedUrlRequestDto[];

  @ApiPropertyOptional({
    description: 'Expiration time in seconds (60-86400)',
    example: 3600,
    minimum: 60,
    maximum: 86400,
  })
  @IsOptional()
  @IsNumber()
  @Min(60)
  @Max(86400)
  expiresIn?: number;
}

export class SimplePresignedUrlDto {
  @ApiProperty({
    description: 'File name',
    example: 'image.jpg',
  })
  @IsString()
  fileName: string;

  @ApiProperty({
    description: 'MIME type of the file',
    example: 'image/jpeg',
  })
  @IsString()
  contentType: string;
} 