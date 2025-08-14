# Configuración del Servicio S3

## Variables de Entorno Requeridas

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
# AWS Configuration
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key
AWS_REGION=us-east-1
AWS_S3_BUCKET_NAME=your-bucket-name

# Application Configuration
PORT=3000
NODE_ENV=development
```

## Configuración del Bucket S3

1. Crea un bucket en AWS S3
2. Configura las políticas CORS del bucket para permitir subidas directas:

```json
[
    {
        "AllowedHeaders": [
            "*"
        ],
        "AllowedMethods": [
            "PUT",
            "POST",
            "GET"
        ],
        "AllowedOrigins": [
            "*"
        ],
        "ExposeHeaders": []
    }
]
```

## Uso del Endpoint

### Generar URLs Prefirmadas

**POST** `/s3/presigned-urls`

**Body:**
```json
{
  "files": [
    {
      "fileName": "documento.pdf",
      "contentType": "application/pdf",
      "fileSize": 1048576
    },
    {
      "fileName": "imagen.jpg",
      "contentType": "image/jpeg",
      "fileSize": 524288
    }
  ],
  "expiresIn": 3600
}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "fileName": "documento.pdf",
      "presignedUrl": "https://bucket-name.s3.amazonaws.com/uploads/1234567890-abc123-documento.pdf?X-Amz-Algorithm=...",
      "expiresIn": 3600
    },
    {
      "fileName": "imagen.jpg",
      "presignedUrl": "https://bucket-name.s3.amazonaws.com/uploads/1234567890-def456-imagen.jpg?X-Amz-Algorithm=...",
      "expiresIn": 3600
    }
  ],
  "message": "Se generaron 2 URLs prefirmadas exitosamente"
}
```

## Tipos de Archivo Permitidos

- **Imágenes:** jpg, jpeg, png, gif, webp
- **Documentos:** pdf, doc, docx, txt
- **Videos:** mp4, avi, mov, wmv
- **Audio:** mp3, wav, aac

## Límites

- Tamaño máximo por archivo: 100MB
- Tiempo de expiración: 60 segundos a 24 horas (86400 segundos)
- Tiempo de expiración por defecto: 1 hora (3600 segundos)

## Subida de Archivos desde el Frontend

```javascript
// Ejemplo de uso en el frontend
const uploadFile = async (file) => {
  // 1. Obtener URL prefirmada
  const response = await fetch('/s3/presigned-urls', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      files: [{
        fileName: file.name,
        contentType: file.type,
        fileSize: file.size
      }]
    })
  });

  const { data } = await response.json();
  const presignedUrl = data[0].presignedUrl;

  // 2. Subir archivo directamente a S3
  await fetch(presignedUrl, {
    method: 'PUT',
    body: file,
    headers: {
      'Content-Type': file.type,
    }
  });
};
``` 