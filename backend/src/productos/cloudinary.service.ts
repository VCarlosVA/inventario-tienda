import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';

interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
  error?: { message?: string };
}

@Injectable()
export class CloudinaryService {
  constructor(private readonly config: ConfigService) {}

  async subirImagen(
    archivo: { buffer: Buffer; mimetype: string; originalname: string },
    publicId: string,
  ): Promise<{ url: string; publicId: string }> {
    const { cloudName, apiKey, apiSecret } = this.obtenerCredenciales();
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = this.config.get<string>('CLOUDINARY_FOLDER') || 'inventario/productos';
    const parametros = { folder, public_id: publicId, timestamp: String(timestamp) };
    const firma = this.firmar(parametros, apiSecret);

    const formulario = new FormData();
    formulario.append('file', new Blob([Uint8Array.from(archivo.buffer)], { type: archivo.mimetype }), archivo.originalname);
    formulario.append('api_key', apiKey);
    formulario.append('timestamp', String(timestamp));
    formulario.append('folder', folder);
    formulario.append('public_id', publicId);
    formulario.append('signature', firma);

    const respuesta = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: formulario,
    });
    const resultado = (await respuesta.json()) as CloudinaryUploadResponse;
    if (!respuesta.ok || !resultado.secure_url || !resultado.public_id) {
      throw new InternalServerErrorException(
        resultado.error?.message || 'No se pudo guardar la imagen en Cloudinary',
      );
    }
    return { url: resultado.secure_url, publicId: resultado.public_id };
  }

  async eliminarImagen(publicId: string): Promise<void> {
    const { cloudName, apiKey, apiSecret } = this.obtenerCredenciales();
    const timestamp = Math.floor(Date.now() / 1000);
    const parametros = { public_id: publicId, timestamp: String(timestamp) };
    const formulario = new FormData();
    formulario.append('public_id', publicId);
    formulario.append('timestamp', String(timestamp));
    formulario.append('api_key', apiKey);
    formulario.append('signature', this.firmar(parametros, apiSecret));

    const respuesta = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
      method: 'POST',
      body: formulario,
    });
    const resultado = (await respuesta.json()) as { result?: string; error?: { message?: string } };
    if (!respuesta.ok || (resultado.result !== 'ok' && resultado.result !== 'not found')) {
      throw new InternalServerErrorException(
        resultado.error?.message || 'No se pudo eliminar la imagen de Cloudinary',
      );
    }
  }

  private obtenerCredenciales() {
    const cloudName = this.config.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.config.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.config.get<string>('CLOUDINARY_API_SECRET');
    if (!cloudName || !apiKey || !apiSecret) {
      throw new InternalServerErrorException(
        'Cloudinary no está configurado. Revisa CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET.',
      );
    }
    return { cloudName, apiKey, apiSecret };
  }

  private firmar(parametros: Record<string, string>, apiSecret: string): string {
    const cadena = Object.keys(parametros)
      .sort()
      .map((clave) => `${clave}=${parametros[clave]}`)
      .join('&');
    return createHash('sha1').update(`${cadena}${apiSecret}`).digest('hex');
  }
}
