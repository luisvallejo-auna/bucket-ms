// Ejemplo completo de uso del sistema de subida de archivos
// Este archivo muestra cómo usar el sistema desde el frontend

class FileUploadSystem {
  constructor(baseUrl = 'http://localhost:3000') {
    this.baseUrl = baseUrl;
  }

  // Paso 1: Generar URL prefirmada
  async generatePresignedUrl(file, uploadedBy = 'usuario@ejemplo.com') {
    try {
      const response = await fetch(`${this.baseUrl}/s3/presigned-urls`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          files: [{
            fileName: file.name,
            contentType: file.type,
            fileSize: file.size,
            uploadedBy
          }]
        })
      });

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message);
      }

      return result.data[0]; // { fileId, fileName, presignedUrl, expiresIn }
    } catch (error) {
      console.error('Error generando URL prefirmada:', error);
      throw error;
    }
  }

  // Paso 2: Subir archivo a S3
  async uploadToS3(presignedUrl, file) {
    try {
      const response = await fetch(presignedUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        }
      });

      if (!response.ok) {
        throw new Error(`Error al subir archivo: ${response.status}`);
      }

      return true;
    } catch (error) {
      console.error('Error subiendo archivo:', error);
      throw error;
    }
  }

  // Paso 3: Confirmar subida
  async confirmUpload(fileId, s3Url, uploadedBy = 'usuario@ejemplo.com') {
    try {
      const response = await fetch(`${this.baseUrl}/file-uploads/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileId,
          s3Url,
          uploadedBy
        })
      });

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message);
      }

      return result.data;
    } catch (error) {
      console.error('Error confirmando subida:', error);
      throw error;
    }
  }

  // Método completo para subir un archivo
  async uploadFile(file, uploadedBy = 'usuario@ejemplo.com') {
    try {
      console.log('🚀 Iniciando subida de archivo:', file.name);

      // Paso 1: Generar URL prefirmada
      console.log('📝 Generando URL prefirmada...');
      const { fileId, presignedUrl } = await this.generatePresignedUrl(file, uploadedBy);
      console.log('✅ URL prefirmada generada, fileId:', fileId);

      // Paso 2: Subir archivo a S3
      console.log('📤 Subiendo archivo a S3...');
      await this.uploadToS3(presignedUrl, file);
      console.log('✅ Archivo subido a S3');

      // Paso 3: Confirmar subida
      console.log('✅ Confirmando subida en base de datos...');
      const s3Url = presignedUrl.split('?')[0]; // URL sin parámetros
      const confirmedFile = await this.confirmUpload(fileId, s3Url, uploadedBy);
      console.log('✅ Subida confirmada:', confirmedFile);

      return {
        success: true,
        fileId,
        s3Url,
        confirmedFile
      };

    } catch (error) {
      console.error('❌ Error en el proceso de subida:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Consultar estado de un archivo
  async getFileStatus(fileId) {
    try {
      const response = await fetch(`${this.baseUrl}/file-uploads/${fileId}`);
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message);
      }

      return result.data;
    } catch (error) {
      console.error('Error consultando estado:', error);
      throw error;
    }
  }

  // Obtener todos los archivos
  async getAllFiles() {
    try {
      const response = await fetch(`${this.baseUrl}/file-uploads`);
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message);
      }

      return result.data;
    } catch (error) {
      console.error('Error obteniendo archivos:', error);
      throw error;
    }
  }

  // Obtener archivos por estado
  async getFilesByStatus(status) {
    try {
      const response = await fetch(`${this.baseUrl}/file-uploads/status/${status}`);
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message);
      }

      return result.data;
    } catch (error) {
      console.error('Error obteniendo archivos por estado:', error);
      throw error;
    }
  }
}

// Ejemplo de uso
async function example() {
  const uploadSystem = new FileUploadSystem();

  // Simular un archivo (en el navegador esto vendría de un input file)
  const mockFile = {
    name: 'documento.pdf',
    type: 'application/pdf',
    size: 1024 * 1024, // 1MB
  };

  try {
    // Subir archivo completo
    const result = await uploadSystem.uploadFile(mockFile, 'usuario@ejemplo.com');
    
    if (result.success) {
      console.log('🎉 Archivo subido exitosamente!');
      console.log('File ID:', result.fileId);
      console.log('S3 URL:', result.s3Url);
    } else {
      console.log('❌ Error:', result.error);
    }

    // Consultar estado
    const status = await uploadSystem.getFileStatus(result.fileId);
    console.log('Estado del archivo:', status.status);

    // Obtener archivos subidos
    const uploadedFiles = await uploadSystem.getFilesByStatus('uploaded');
    console.log('Archivos subidos:', uploadedFiles.length);

  } catch (error) {
    console.error('Error en el ejemplo:', error);
  }
}

// Para usar en el navegador:
// 1. Importar este archivo
// 2. Crear instancia: const uploadSystem = new FileUploadSystem();
// 3. Usar con archivos reales del input file

module.exports = FileUploadSystem; 