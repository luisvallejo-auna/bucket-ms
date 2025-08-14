import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum UploadStatus {
  PENDING = 'pending',
  UPLOADED = 'uploaded',
  FAILED = 'failed',
  EXPIRED = 'expired'
}

// Encuentro 1 o * file_uploads 
// guardar id  de usuario

@Entity('file_uploads')
export class FileUpload {
  @ApiProperty({
    description: 'Unique file ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @PrimaryGeneratedColumn('uuid') // identity 
  id: string;

  @ApiProperty({
    description: 'File name in S3',
    example: 'uploads/document.pdf',
  })
  @Column()
  fileName: string;

  @ApiProperty({
    description: 'Original file name',
    example: 'document.pdf',
  })
  @Column()
  originalFileName: string;

  @ApiProperty({
    description: 'MIME type of the file',
    example: 'application/pdf',
  })
  @Column()
  contentType: string;

  @ApiProperty({
    description: 'File size in bytes',
    example: 1048576,
    required: false,
  })
  @Column({ nullable: true })
  fileSize: number;

  @ApiProperty({
    description: 'S3 key of the file',
    example: 'uploads/2024/01/document.pdf',
  })
  @Column()
  s3Key: string;

  @ApiProperty({
    description: 'Complete S3 URL of the file',
    example: 'https://bucket-name.s3.amazonaws.com/uploads/document.pdf',
    required: false,
  })
  @Column({ nullable: true })
  s3Url: string;

  @ApiProperty({
    description: 'Upload status of the file',
    enum: UploadStatus,
    example: UploadStatus.PENDING,
  })
  @Column({
    type: 'varchar',
    default: UploadStatus.PENDING
  })
  status: UploadStatus;

  @ApiProperty({
    description: 'Presigned URL for uploading the file',
    example: 'https://bucket-name.s3.amazonaws.com/...',
    required: false,
  })
  @Column({ nullable: true })
  presignedUrl: string;

  @ApiProperty({
    description: 'Expiration date of the presigned URL',
    example: '2024-01-15T10:30:00Z',
    required: false,
  })
  @Column({ nullable: true })
  expiresAt: Date;

  @ApiProperty({
    description: 'Date when the file was uploaded',
    example: '2024-01-15T10:25:00Z',
    required: false,
  })
  @Column({ nullable: true })
  uploadedAt: Date;

  @ApiProperty({
    description: 'Error message if upload failed',
    example: 'File too large',
    required: false,
  })
  @Column({ nullable: true })
  errorMessage: string;

  @ApiProperty({
    description: 'User who uploaded the file',
    example: 'user@example.com',
    required: false,
  })
  @Column({ nullable: true })
  uploadedBy: string;

  @ApiProperty({
    description: 'Record creation date',
    example: '2024-01-15T10:20:00Z',
  })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({
    description: 'Record last update date',
    example: '2024-01-15T10:25:00Z',
  })
  @UpdateDateColumn()
  updatedAt: Date;
} 