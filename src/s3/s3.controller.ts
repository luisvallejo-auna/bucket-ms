import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { S3Service, PresignedUrlRequest } from './s3.service';
import { GeneratePresignedUrlsDto, SimplePresignedUrlDto } from './dto/presigned-url.dto';

@ApiTags('s3')
@Controller('s3')
export class S3Controller {
  constructor(private readonly s3Service: S3Service) {}

  @Post('presigned-urls')
  @ApiOperation({
    summary: 'Generate presigned URLs for multiple files',
    description: 'Generates S3 presigned URLs for uploading multiple files securely',
  })
  @ApiBody({ type: GeneratePresignedUrlsDto })
  @ApiResponse({
    status: 200,
    description: 'Presigned URLs generated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              fileName: { type: 'string', example: 'document.pdf' },
              presignedUrl: { type: 'string', example: 'https://bucket.s3.amazonaws.com/...' },
              fields: { type: 'object' },
            },
          },
        },
        message: { type: 'string', example: '2 presigned URLs generated successfully' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async generatePresignedUrls(@Body() body: GeneratePresignedUrlsDto) {
    const { files, expiresIn = 3600 } = body;

    if (!files || !Array.isArray(files) || files.length === 0) {
      throw new BadRequestException('Se requiere un array de archivos válido');
    }

    for (const file of files) {
      if (!file.fileName || !file.contentType) {
        throw new BadRequestException(
          'Cada archivo debe tener fileName y contentType',
        );
      }

      const isValidType = await this.s3Service.validateFileType(file.fileName);
      if (!isValidType) {
        throw new BadRequestException(
          `Tipo de archivo no permitido: ${file.fileName}`,
        );
      }

      if (file.fileSize) {
        const isValidSize = await this.s3Service.validateFileSize(file.fileSize);
        if (!isValidSize) {
          throw new BadRequestException(
            `Archivo demasiado grande: ${file.fileName}`,
          );
        }
      }
    }

    if (expiresIn < 60 || expiresIn > 86400) {
      throw new BadRequestException(
        'El tiempo de expiración debe estar entre 60 y 86400 segundos',
      );
    }

    try {
      const presignedUrls = await this.s3Service.generatePresignedUrls(
        files,
        expiresIn,
      );

      return {
        success: true,
        data: presignedUrls,
        message: `Se generaron ${presignedUrls.length} URLs prefirmadas exitosamente`,
      };
    } catch (error) {
      throw new BadRequestException(
        `Error al generar URLs prefirmadas: ${error.message}`,
      );
    }
  }

  @Post('presigned-urls-simple')
  @ApiOperation({
    summary: 'Generate presigned URL for a single file',
    description: 'Generates an S3 presigned URL for uploading a single file securely',
  })
  @ApiBody({ type: SimplePresignedUrlDto })
  @ApiResponse({
    status: 200,
    description: 'Presigned URL generated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            fileName: { type: 'string', example: 'image.jpg' },
            presignedUrl: { type: 'string', example: 'https://bucket.s3.amazonaws.com/...' },
            fields: { type: 'object' },
          },
        },
        message: { type: 'string', example: 'Presigned URL generated successfully' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async generateSimplePresignedUrl(@Body() body: SimplePresignedUrlDto) {
    const { fileName, contentType } = body;

    if (!fileName || !contentType) {
      throw new BadRequestException('Se requiere fileName y contentType');
    }

    try {
      const presignedUrls = await this.s3Service.generatePresignedUrls(
        [{ fileName, contentType }],
        3600,
      );

      return {
        success: true,
        data: presignedUrls[0],
        message: 'URL prefirmada generada exitosamente',
      };
    } catch (error) {
      throw new BadRequestException(
        `Error al generar URL prefirmada: ${error.message}`,
      );
    }
  }
} 