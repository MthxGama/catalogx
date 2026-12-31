'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/src/lib/supabase';
import { useToast } from '@/src/components/ToastProvider';
import ProductForm from '@/src/components/admin/ProductForm';
import type { Product } from '@/src/types/database';

interface Props {
  params: Promise<{ id: string }>;
}

export default function EditarProdutoPage({ params }: Props) {
  const { id } = use(params);
  const productId = decodeURIComponent(id);
  const router = useRouter();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [produto, setProduto] = useState<Product | null>(null);

  useEffect(() => {
    let active = true;

    const fetchProduto = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .maybeSingle();

      if (!active) return;

      if (error || !data) {
        toast.error('Erro ao carregar o produto. Ele pode ter sido excluído.');
        router.push('/admin/meus-produtos');
        return;
      }

      setProduto(data as Product);
      setLoading(false);
    };

    fetchProduto();
    return () => {
      active = false;
    };
  }, [productId, router, toast]);

  if (loading || !produto) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-500 border-solid" />
      </div>
    );
  }

  return <ProductForm mode="edit" initialProduct={produto} />;
}
