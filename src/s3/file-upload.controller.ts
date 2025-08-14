import { Controller, Post, Get, Body, Param, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiParam } from '@nestjs/swagger';
import { FileUploadService, ConfirmUploadDto } from './file-upload.service';
import { FileUpload, UploadStatus } from './entities/file-upload.entity';
import { 
  ConfirmUploadRequestDto, 
  FileUploadResponseDto, 
  FileUploadStatusParamDto, 
  FileUploadIdParamDto 
} from './dto/file-upload.dto';

@ApiTags('file-uploads')
@Controller('file-uploads')
export class FileUploadController {
  constructor(private readonly fileUploadService: FileUploadService) {}

  @Post('confirm')
  @ApiOperation({
    summary: 'Confirm file upload',
    description: 'Confirms that a file has been successfully uploaded to S3',
  })
  @ApiBody({ type: ConfirmUploadRequestDto })
  @ApiResponse({
    status: 200,
    description: 'File confirmed successfully',
    type: FileUploadResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data or confirmation error',
  })
  async confirmUpload(@Body() body: ConfirmUploadRequestDto) {
    try {
      const fileUpload = await this.fileUploadService.confirmUpload({
        fileId: body.fileId,
        s3Url: body.s3Url,
        uploadedBy: body.uploadedBy,
      });

      return {
        success: true,
        data: fileUpload,
        message: 'Archivo confirmado como subido exitosamente',
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get()
  @ApiOperation({
    summary: 'Get all uploaded files',
    description: 'Returns a list of all files registered in the system',
  })
  @ApiResponse({
    status: 200,
    description: 'File list retrieved successfully',
    type: FileUploadResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Error retrieving files',
  })
  async getAllFileUploads() {
    try {
      const fileUploads = await this.fileUploadService.getAllFileUploads();
      
      return {
        success: true,
        data: fileUploads,
        message: `Se encontraron ${fileUploads.length} archivos`,
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('status/:status')
  @ApiOperation({
    summary: 'Get files by status',
    description: 'Returns a list of files filtered by their upload status',
  })
  @ApiParam({
    name: 'status',
    description: 'Status to filter files by',
    enum: UploadStatus,
    example: UploadStatus.PENDING,
  })
  @ApiResponse({
    status: 200,
    description: 'Filtered file list retrieved successfully',
    type: FileUploadResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid status or error retrieving files',
  })
  async getFileUploadsByStatus(@Param('status') status: UploadStatus) {
    try {
      const fileUploads = await this.fileUploadService.getFileUploadsByStatus(status);
      
      return {
        success: true,
        data: fileUploads,
        message: `Se encontraron ${fileUploads.length} archivos con estado ${status}`,
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get file by ID',
    description: 'Returns detailed information of a specific file',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique file ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'File found successfully',
    type: FileUploadResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid ID or file not found',
  })
  async getFileUpload(@Param('id') id: string) {
    try {
      const fileUpload = await this.fileUploadService.getFileUpload(id);
      
      return {
        success: true,
        data: fileUpload,
        message: 'Archivo encontrado',
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Post('cleanup')
  @ApiOperation({
    summary: 'Clean up expired files',
    description: 'Removes files that have expired and were not confirmed',
  })
  @ApiResponse({
    status: 200,
    description: 'Cleanup completed successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Limpieza de archivos expirados completada' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Error during cleanup',
  })
  async cleanupExpiredUploads() {
    try {
      await this.fileUploadService.cleanupExpiredUploads();
      
      return {
        success: true,
        message: 'Limpieza de archivos expirados completada',
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
} 