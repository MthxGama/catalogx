import { supabase } from './supabase';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface UploadImageResult {
  url: string | null;
  error?: string;
}

export async function uploadStoreImage(file: File): Promise<UploadImageResult> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      url: null,
      error: 'Formato inválido. Envie apenas imagens PNG, JPG, WebP, GIF ou AVIF.',
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      url: null,
      error: 'A imagem excede o limite máximo de 5 MB.',
    };
  }

  try {
    const fileExt = MIME_TO_EXT[file.type] || 'jpg';
    const randomId =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Math.random().toString(36).substring(2)}-${Date.now()}`;
    const filePath = `uploads/${randomId}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('store-uploads')
      .upload(filePath, file, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.error('Erro no upload:', uploadError);
      return {
        url: null,
        error: 'Erro ao enviar a imagem. Verifique as permissões do bucket store-uploads.',
      };
    }

    const { data } = supabase.storage
      .from('store-uploads')
      .getPublicUrl(filePath);

    return { url: data.publicUrl };
  } catch (error) {
    console.error('Erro inesperado no upload:', error);
    return { url: null, error: 'Erro inesperado ao enviar a imagem.' };
  }
}
