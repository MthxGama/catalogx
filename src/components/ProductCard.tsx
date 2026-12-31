import Link from 'next/link';
import type { Product } from '@/src/types/database';
import { formatCurrency, getFirstImageUrl } from '@/src/lib/format';

export default function ProductCard({ produto }: { produto: Product }) {
  const imageUrl = getFirstImageUrl(produto.img_url);
  const hasPromo =
    typeof produto.preco_promocional === 'number' &&
    typeof produto.price === 'number' &&
    produto.preco_promocional > 0 &&
    produto.price > produto.preco_promocional;

  const discountPercent = hasPromo && produto.price && produto.preco_promocional
    ? Math.round(((produto.price - produto.preco_promocional) / produto.price) * 100)
    : 0;

  return (
    <Link
      href={`/produto/${encodeURIComponent(produto.id)}`}
      className="bg-white rounded-xl border border-gray-100 p-3 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between group cursor-pointer"
    >
      <div>
        <div className="relative aspect-square w-full bg-gray-50 rounded-lg mb-3 overflow-hidden">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={produto.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-300 gap-1">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span className="text-[11px] text-gray-400">Sem foto</span>
            </div>
          )}
        </div>

        {(produto.sku || produto.procod) && (
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-0.5">
            {produto.sku || produto.procod}
          </span>
        )}
        <h3 className="text-xs font-bold text-gray-800 line-clamp-2 group-hover:text-loja-primaria transition-colors">
          {produto.title}
        </h3>
      </div>

      <div className="mt-3 pt-2 border-t border-gray-50">
        {hasPromo && produto.price && produto.preco_promocional ? (
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-gray-400 line-through">
                {formatCurrency(produto.price)}
              </span>
              <span className="bg-[#ccff00] text-black font-black text-[10px] px-1.5 py-0.5 rounded shadow-2xs">
                {discountPercent}% OFF
              </span>
            </div>
            <span className="text-sm font-black text-gray-900 block">
              {formatCurrency(produto.preco_promocional)}
            </span>
          </div>
        ) : (
          <span className="text-sm font-black text-gray-900 block">
            {typeof produto.price === 'number' && produto.price > 0
              ? formatCurrency(produto.price)
              : 'Sob Consulta'}
          </span>
        )}
      </div>
    </Link>
  );
}
