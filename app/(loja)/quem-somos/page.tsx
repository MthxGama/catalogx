import type { Metadata } from 'next';
import Link from 'next/link';
import { getStoreBundle } from '@/src/lib/store-data';

export async function generateMetadata(): Promise<Metadata> {
  const bundle = await getStoreBundle();
  return {
    title: bundle.sobreTitulo || 'Quem Somos',
    description: bundle.sobreTexto.slice(0, 160),
  };
}

export default async function QuemSomosPage() {
  const bundle = await getStoreBundle();
  const paragrafos = bundle.sobreTexto
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="text-gray-800 font-sans">
      <div
        className="w-full py-16 md:py-24 px-4 flex items-center justify-center relative overflow-hidden"
        style={{ backgroundColor: `${bundle.corPrincipal}15` }}
      >
        <div className="relative z-10 text-center max-w-2xl mx-auto space-y-4">
          <Link
            href="/"
            className="text-sm font-bold uppercase tracking-widest hover:underline"
            style={{ color: bundle.corPrincipal }}
          >
            ← Voltar para o Início
          </Link>
          <h1 className="text-3xl md:text-5xl font-black text-gray-900 tracking-tight">
            {bundle.sobreTitulo}
          </h1>
          <div
            className="w-20 h-1.5 mx-auto rounded-full"
            style={{ backgroundColor: bundle.corPrincipal }}
          />
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-[5%] py-16 md:py-24">
        <div
          className={`grid grid-cols-1 ${
            bundle.sobreImagem ? 'lg:grid-cols-2' : 'max-w-3xl mx-auto'
          } gap-12 lg:gap-20 items-center`}
        >
          {bundle.sobreImagem && (
            <div className="relative">
              <div
                className="absolute -inset-4 rounded-3xl opacity-20 blur-xl"
                style={{ backgroundColor: bundle.corPrincipal }}
              />
              <div className="relative aspect-square md:aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl bg-gray-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={bundle.sobreImagem}
                  alt={`Imagem Institucional - ${bundle.nomeLoja}`}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}

          <div className="space-y-8">
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight">
              Bem-vindo(a) à {bundle.nomeLoja}
            </h2>

            <div className="text-base md:text-lg text-gray-600 leading-relaxed space-y-5">
              {paragrafos.map((paragrafo, index) => (
                <p key={index}>{paragrafo}</p>
              ))}
            </div>

            <div className="pt-8 border-t border-gray-200">
              <Link
                href="/catalogo"
                style={{ backgroundColor: bundle.corPrincipal }}
                className="inline-flex items-center justify-center text-white px-8 py-4 rounded-xl font-black uppercase text-sm tracking-wider transition-all hover:brightness-110 hover:shadow-lg shadow-md"
              >
                Explorar Catálogo
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
