import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-loja-fundo px-4 text-center">
      <div className="bg-white border border-gray-200 rounded-2xl p-10 max-w-md w-full shadow-xs space-y-5">
        <span className="inline-block text-xs font-black uppercase tracking-widest text-gray-400">
          Erro 404
        </span>
        <h1 className="text-2xl font-black text-gray-900">
          Página não encontrada
        </h1>
        <p className="text-sm text-gray-500">
          O produto ou página que você procura pode ter sido removido ou teve o endereço alterado.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href="/"
            className="bg-loja-primaria text-white font-bold text-sm px-6 py-3 rounded-xl hover:brightness-110 transition-all"
          >
            Voltar ao Início
          </Link>
          <Link
            href="/catalogo"
            className="bg-gray-100 text-gray-800 font-bold text-sm px-6 py-3 rounded-xl hover:bg-gray-200 transition-all"
          >
            Ver Catálogo
          </Link>
        </div>
      </div>
    </div>
  );
}
