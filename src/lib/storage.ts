import { supabase } from './supabase';

export async function uploadStoreImage(file: File): Promise<string | null> {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    // Faz o upload do arquivo para o bucket 'store-uploads'
    const { error: uploadError } = await supabase.storage
      .from('store-uploads')
      .upload(filePath, file);

    if (uploadError) {
      console.error('Erro no upload:', uploadError);
      alert('Erro ao enviar a imagem.');
      return null;
    }

    // Pega a URL pública permanente da imagem recém-enviada
    const { data } = supabase.storage
      .from('store-uploads')
      .getPublicUrl(filePath);

    return data.publicUrl;
  } catch (error) {
    console.error('Erro inesperado:', error);
    return null;
  }
}