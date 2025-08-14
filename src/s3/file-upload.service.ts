import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FileUpload, UploadStatus } from './entities/file-upload.entity';

export interface CreateFileUploadDto {
  fileName: string;
  originalFileName: string;
  contentType: string;
  fileSize?: number;
  s3Key: string;
  presignedUrl: string;
  expiresIn: number;
  uploadedBy?: string;
}

export interface ConfirmUploadDto {
  fileId: string;
  s3Url: string;
  uploadedBy?: string;
}

@Injectable()
export class FileUploadService {
  constructor(
    @InjectRepository(FileUpload)
    private fileUploadRepository: Repository<FileUpload>,
  ) {}

  async createFileUpload(data: CreateFileUploadDto): Promise<FileUpload> {
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + data.expiresIn);

    const fileUpload = this.fileUploadRepository.create({
      fileName: data.fileName,
      originalFileName: data.originalFileName,
      contentType: data.contentType,
      fileSize: data.fileSize,
      s3Key: data.s3Key,
      presignedUrl: data.presignedUrl,
      expiresAt,
      status: UploadStatus.PENDING,
      uploadedBy: data.uploadedBy,
    });

    return this.fileUploadRepository.save(fileUpload);
  }

  async confirmUpload(data: ConfirmUploadDto): Promise<FileUpload> {
    const fileUpload = await this.fileUploadRepository.findOne({
      where: { id: data.fileId }
    });

    if (!fileUpload) {
      throw new Error('Archivo no encontrado');
    }

    if (fileUpload.status === UploadStatus.UPLOADED) {
      throw new Error('El archivo ya fue confirmado como subido');
    }

    if (fileUpload.status === UploadStatus.EXPIRED) {
      throw new Error('La URL prefirmada ha expirado');
    }

    fileUpload.status = UploadStatus.UPLOADED;
    fileUpload.s3Url = data.s3Url;
    fileUpload.uploadedAt = new Date();
    fileUpload.uploadedBy = data.uploadedBy || fileUpload.uploadedBy;

    return this.fileUploadRepository.save(fileUpload);
  }

  async markAsFailed(fileId: string, errorMessage: string): Promise<FileUpload> {
    const fileUpload = await this.fileUploadRepository.findOne({
      where: { id: fileId }
    });

    if (!fileUpload) {
      throw new Error('Archivo no encontrado');
    }

    fileUpload.status = UploadStatus.FAILED;
    fileUpload.errorMessage = errorMessage;

    return this.fileUploadRepository.save(fileUpload);
  }

  async getFileUpload(fileId: string): Promise<FileUpload> {
    const fileUpload = await this.fileUploadRepository.findOne({
      where: { id: fileId }
    });

    if (!fileUpload) {
      throw new Error('Archivo no encontrado');
    }

    return fileUpload;
  }

  async getAllFileUploads(): Promise<FileUpload[]> {
    return this.fileUploadRepository.find({
      order: { createdAt: 'DESC' }
    });
  }

  async getFileUploadsByStatus(status: UploadStatus): Promise<FileUpload[]> {
    return this.fileUploadRepository.find({
      where: { status },
      order: { createdAt: 'DESC' }
    });
  }

  async cleanupExpiredUploads(): Promise<void> {
    const now = new Date();
    await this.fileUploadRepository
      .createQueryBuilder()
      .update(FileUpload)
      .set({ status: UploadStatus.EXPIRED })
      .where('expiresAt < :now', { now })
      .andWhere('status = :status', { status: UploadStatus.PENDING })
      .execute();
  }

  async deleteFileUpload(fileId: string): Promise<void> {
    const result = await this.fileUploadRepository.delete(fileId);
    if (result.affected === 0) {
      throw new Error('Archivo no encontrado');
    }
  }
} 