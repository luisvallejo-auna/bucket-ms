import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { FileUploadService, CreateFileUploadDto } from './file-upload.service';

export interface PresignedUrlRequest {
  fileName: string;
  contentType: string;
  fileSize?: number;
  uploadedBy?: string;
}

export interface PresignedUrlResponse {
  fileId: string;
  fileName: string;
  presignedUrl: string;
  expiresIn: number;
}

@Injectable()
export class S3Service {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly region: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly fileUploadService: FileUploadService,
  ) {
    this.region = this.configService.get<string>('AWS_REGION', 'us-east-1');
    const bucketName = this.configService.get<string>('AWS_S3_BUCKET_NAME');
    
    if (!bucketName) {
      throw new Error('AWS_S3_BUCKET_NAME environment variable is required');
    }
    this.bucketName = bucketName;

    const accessKeyId = this.configService.get<string>('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>('AWS_SECRET_ACCESS_KEY');

    if (!accessKeyId || !secretAccessKey) {
      throw new Error('AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY environment variables are required');
    }

    this.s3Client = new S3Client({
      region: this.region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  async generatePresignedUrls(
    files: PresignedUrlRequest[],
    expiresIn: number = 3600,
  ): Promise<PresignedUrlResponse[]> {
    const presignedUrls: PresignedUrlResponse[] = [];

    for (const file of files) {
      const key = this.generateFileKey(file.fileName);
      
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        ContentType: file.contentType,
      });

      const presignedUrl = await getSignedUrl(this.s3Client, command, {
        expiresIn,
      });

      const createFileUploadDto: CreateFileUploadDto = {
        fileName: key,
        originalFileName: file.fileName,
        contentType: file.contentType,
        fileSize: file.fileSize,
        s3Key: key,
        presignedUrl,
        expiresIn,
        uploadedBy: file.uploadedBy,
      };

      const fileUpload = await this.fileUploadService.createFileUpload(createFileUploadDto);

      presignedUrls.push({
        fileId: fileUpload.id,
        fileName: file.fileName,
        presignedUrl,
        expiresIn,
      });
    }

    return presignedUrls;
  }

  private generateFileKey(fileName: string): string {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = fileName.split('.').pop();
    const baseName = fileName.replace(`.${extension}`, '');
    
    return `uploads/${timestamp}-${randomString}-${baseName}.${extension}`;
  }

  async validateFileType(fileName: string): Promise<boolean> {
    const allowedExtensions = [
      'jpg', 'jpeg', 'png', 'gif', 'webp',
      'pdf', 'doc', 'docx', 'txt',
      'mp4', 'avi', 'mov', 'wmv',
      'mp3', 'wav', 'aac',
    ];

    const extension = fileName.split('.').pop()?.toLowerCase();
    return extension ? allowedExtensions.includes(extension) : false;
  }

  async validateFileSize(fileSize: number): Promise<boolean> {
    const maxSizeInBytes = 100 * 1024 * 1024;
    return fileSize <= maxSizeInBytes;
  }
} 