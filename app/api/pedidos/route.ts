import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/src/lib/supabase-server';
import type { PedidoItem } from '@/src/types/database';

interface CreatePedidoPayload {
  valor_total?: number;
  quantidade_itens?: number;
  origem?: string;
  itens?: PedidoItem[];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreatePedidoPayload;
    const itens = Array.isArray(body.itens) ? body.itens : [];

    if (itens.length === 0) {
      return NextResponse.json(
        { error: 'O pedido precisa conter ao menos um item.' },
        { status: 400 }
      );
    }

    const valorTotal =
      typeof body.valor_total === 'number' && Number.isFinite(body.valor_total) && body.valor_total >= 0
        ? body.valor_total
        : 0;
    const quantidadeItens =
      typeof body.quantidade_itens === 'number' && Number.isFinite(body.quantidade_itens) && body.quantidade_itens > 0
        ? Math.floor(body.quantidade_itens)
        : itens.reduce((acc, item) => acc + (item.quantity || item.quantidade || 1), 0);
    const origem = body.origem === 'carrinho' ? 'carrinho' : 'botao_direto';

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const { data, error } = await supabase
      .from('pedidos')
      .insert({
        valor_total: valorTotal,
        quantidade_itens: quantidadeItens,
        origem,
        itens,
      })
      .select('id, created_at')
      .maybeSingle();

    if (error) {
      console.error('Erro ao salvar pedido:', error);
      return NextResponse.json({ error: 'Falha ao registrar pedido.' }, { status: 500 });
    }

    // Dispara webhook personalizado de forma assíncrona se configurado e acessível
    try {
      const { data: integration } = await supabase
        .from('store_integrations')
        .select('webhook_url')
        .limit(1)
        .maybeSingle();

      const webhookUrl = integration?.webhook_url?.trim();
      if (webhookUrl && /^https:\/\//i.test(webhookUrl)) {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event: 'pedido.criado',
            pedido_id: data?.id ?? null,
            created_at: data?.created_at ?? new Date().toISOString(),
            valor_total: valorTotal,
            quantidade_itens: quantidadeItens,
            origem,
            itens,
          }),
          signal: AbortSignal.timeout(4000),
        }).catch((err) => {
          console.error('Erro ao notificar webhook:', err);
        });
      }
    } catch {
      // Ignore if store_integrations is protected by RLS for anonymous callers
    }

    return NextResponse.json({ ok: true, id: data?.id ?? null });
  } catch (error) {
    console.error('Erro na API /api/pedidos:', error);
    return NextResponse.json({ error: 'Payload inválido.' }, { status: 400 });
  }
}
