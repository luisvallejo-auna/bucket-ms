import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum } from 'class-validator';
import { UploadStatus } from '../entities/file-upload.entity';

export class ConfirmUploadRequestDto {
  @ApiProperty({
    description: 'Unique file ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  fileId: string;

  @ApiProperty({
    description: 'S3 URL where the file was uploaded',
    example: 'https://bucket-name.s3.amazonaws.com/path/to/file.pdf',
  })
  @IsString()
  s3Url: string;

  @ApiPropertyOptional({
    description: 'User who uploaded the file',
    example: 'user@example.com',
  })
  @IsOptional()
  @IsString()
  uploadedBy?: string;
}

export class FileUploadResponseDto {
  @ApiProperty({
    description: 'Indicates if the operation was successful',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'Response data',
  })
  data: any;

  @ApiProperty({
    description: 'Descriptive message of the operation',
    example: 'File confirmed as uploaded successfully',
  })
  message: string;
}

export class FileUploadStatusParamDto {
  @ApiProperty({
    description: 'Status to filter files by',
    enum: UploadStatus,
    example: UploadStatus.PENDING,
  })
  @IsEnum(UploadStatus)
  status: UploadStatus;
}

export class FileUploadIdParamDto {
  @ApiProperty({
    description: 'Unique file ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  id: string;
} 