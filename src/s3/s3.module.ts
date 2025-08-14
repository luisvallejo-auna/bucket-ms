import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { S3Service } from './s3.service';
import { S3Controller } from './s3.controller';
import { FileUploadService } from './file-upload.service';
import { FileUploadController } from './file-upload.controller';
import { FileUpload } from './entities/file-upload.entity';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([FileUpload]),
  ],
  controllers: [S3Controller, FileUploadController],
  providers: [S3Service, FileUploadService],
  exports: [S3Service, FileUploadService],
})
export class S3Module {} 