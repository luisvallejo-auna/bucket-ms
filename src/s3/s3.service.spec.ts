import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { S3Service, PresignedUrlRequest } from './s3.service';
import { FileUploadService } from './file-upload.service';

describe('S3Service', () => {
  let service: S3Service;
  let configService: ConfigService;

  const mockConfigService = {
    get: jest.fn((key: string, defaultValue?: string) => {
      const config = {
        AWS_REGION: 'us-east-1',
        AWS_S3_BUCKET_NAME: 'test-bucket',
        AWS_ACCESS_KEY_ID: 'test-access-key',
        AWS_SECRET_ACCESS_KEY: 'test-secret-key',
      };
      return config[key] || defaultValue;
    }),
  };

  const mockFileUploadService = {
    createFileUpload: jest.fn().mockResolvedValue({
      id: 'test-uuid',
      fileName: 'test-file.jpg',
      status: 'pending',
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        S3Service,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: FileUploadService,
          useValue: mockFileUploadService,
        },
      ],
    }).compile();

    service = module.get<S3Service>(S3Service);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateFileType', () => {
    it('should return true for valid file types', async () => {
      const validFiles = ['image.jpg', 'document.pdf', 'video.mp4', 'audio.mp3'];
      
      for (const fileName of validFiles) {
        const result = await service.validateFileType(fileName);
        expect(result).toBe(true);
      }
    });

    it('should return false for invalid file types', async () => {
      const invalidFiles = ['script.exe', 'malware.bat', 'unknown.xyz'];
      
      for (const fileName of invalidFiles) {
        const result = await service.validateFileType(fileName);
        expect(result).toBe(false);
      }
    });
  });

  describe('validateFileSize', () => {
    it('should return true for files within size limit', async () => {
      const validSizes = [1024, 1024 * 1024, 50 * 1024 * 1024]; // 1KB, 1MB, 50MB
      
      for (const size of validSizes) {
        const result = await service.validateFileSize(size);
        expect(result).toBe(true);
      }
    });

    it('should return false for files exceeding size limit', async () => {
      const invalidSizes = [101 * 1024 * 1024, 200 * 1024 * 1024]; // 101MB, 200MB
      
      for (const size of invalidSizes) {
        const result = await service.validateFileSize(size);
        expect(result).toBe(false);
      }
    });
  });

  describe('generatePresignedUrls', () => {
    it('should generate presigned URLs for valid files', async () => {
      const files: PresignedUrlRequest[] = [
        {
          fileName: 'test.jpg',
          contentType: 'image/jpeg',
          fileSize: 1024,
        },
      ];

      // Mock the AWS SDK methods
      jest.spyOn(service as any, 'generateFileKey').mockReturnValue('uploads/test-key.jpg');
      
      const result = await service.generatePresignedUrls(files);
      
      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('fileName', 'test.jpg');
      expect(result[0]).toHaveProperty('presignedUrl');
      expect(result[0]).toHaveProperty('expiresIn', 3600);
    });
  });
}); 