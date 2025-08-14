import { DocumentBuilder } from '@nestjs/swagger';

export const swaggerConfig = new DocumentBuilder()
  .setTitle('Bucket MS API')
  .setDescription(`
    ## Description
    API for S3 file management with presigned URLs.
    
    ### Main Features:
    - **Presigned URL Generation**: Allows secure direct upload to S3
    - **Upload Management**: Controls the status of uploaded files
    - **File Validation**: Verifies allowed file types and sizes
    - **Automatic Cleanup**: Removes expired unconfirmed files
    
    ### Typical Workflow:
    1. Request presigned URL for a file
    2. Upload file directly to S3 using the URL
    3. Confirm successful upload
    4. Query file status
    
    ### Allowed File Types:
    - Documents: PDF, DOC, DOCX, TXT
    - Images: JPG, PNG, GIF, SVG
    - Videos: MP4, AVI, MOV
    - Audio: MP3, WAV, AAC
    
    ### Limits:
    - Maximum size: 100MB per file
    - URL expiration: 60 seconds to 24 hours
  `)
  .setVersion('1.0')
  .addTag('s3', 'S3 and presigned URL related endpoints')
  .addTag('file-uploads', 'File upload management endpoints')
  .addServer('http://localhost:3000', 'Development server')
  .addServer('https://api.example.com', 'Production server')
  .build(); 