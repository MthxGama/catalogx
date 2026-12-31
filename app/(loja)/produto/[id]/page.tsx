import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createServerSupabaseClient } from '@/src/lib/supabase-server';
import { getFirstImageUrl, isUuidOrInt } from '@/src/lib/format';
import ProductDetailClient from './ProductDetailClient';
import type {
  Product,
  ProductQuestion,
  ProductReview,
} from '@/src/types/database';

interface ProdutoPageProps {
  params: Promise<{ id: string }>;
}

async function fetchProductByIdentifier(identifier: string): Promise<Product | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  // Query by id only when identifier matches UUID or integer to avoid Postgres cast errors
  if (isUuidOrInt(identifier)) {
    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('id', identifier)
      .maybeSingle();
    if (data) return data as Product;
  }

  // Fallback to SKU
  const { data: bySku } = await supabase
    .from('products')
    .select('*')
    .eq('sku', identifier)
    .maybeSingle();
  if (bySku) return bySku as Product;

  return null;
}

export async function generateMetadata({
  params,
}: ProdutoPageProps): Promise<Metadata> {
  const { id } = await params;
  const productId = decodeURIComponent(id);
  const produto = await fetchProductByIdentifier(productId);

  if (!produto) {
    return { title: 'Produto não encontrado' };
  }

  const image = getFirstImageUrl(produto.img_url);

  return {
    title: produto.title,
    description:
      produto.description?.slice(0, 160) ||
      `Confira detalhes e solicite orçamento de ${produto.title}.`,
    openGraph: image ? { images: [{ url: image }] } : undefined,
  };
}

export default async function ProdutoDetalhePage({ params }: ProdutoPageProps) {
  const { id } = await params;
  const productId = decodeURIComponent(id);
  const produto = await fetchProductByIdentifier(productId);

  if (!produto) {
    notFound();
  }

  const supabase = await createServerSupabaseClient();
  let produtosRelacionados: Product[] = [];
  let initialReviews: ProductReview[] = [];
  let initialQuestions: ProductQuestion[] = [];
  let reviewsEnabled = false;
  let questionsEnabled = false;

  if (supabase) {
    let relatedQuery = supabase
      .from('products')
      .select('*')
      .eq('status', 'ativo')
      .neq('id', produto.id)
      .limit(4);

    if (produto.categoria) {
      relatedQuery = relatedQuery.ilike('categoria', produto.categoria);
    }

    const [relRes, reviewsRes, questionsRes] = await Promise.all([
      relatedQuery,
      supabase
        .from('product_reviews')
        .select('*')
        .eq('product_id', produto.id)
        .order('created_at', { ascending: false })
        .limit(30),
      supabase
        .from('product_questions')
        .select('*')
        .eq('product_id', produto.id)
        .order('created_at', { ascending: false })
        .limit(30),
    ]);

    if (relRes.data && relRes.data.length > 0) {
      produtosRelacionados = relRes.data as Product[];
    } else if (produto.categoria) {
      // Fallback: any other active products if same-category list is empty
      const { data: fallbackRel } = await supabase
        .from('products')
        .select('*')
        .eq('status', 'ativo')
        .neq('id', produto.id)
        .limit(4);
      if (fallbackRel) {
        produtosRelacionados = fallbackRel as Product[];
      }
    }

    if (!reviewsRes.error && reviewsRes.data) {
      reviewsEnabled = true;
      initialReviews = reviewsRes.data as ProductReview[];
    }

    if (!questionsRes.error && questionsRes.data) {
      questionsEnabled = true;
      initialQuestions = questionsRes.data as ProductQuestion[];
    }
  }

  return (
    <ProductDetailClient
      produto={produto}
      produtosRelacionados={produtosRelacionados}
      initialReviews={initialReviews}
      initialQuestions={initialQuestions}
      reviewsEnabled={reviewsEnabled}
      questionsEnabled={questionsEnabled}
    />
  );
}
