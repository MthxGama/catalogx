'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/src/lib/supabase';
import { useStore } from '@/src/components/StoreProvider';
import { isSafeInternalRedirect } from '@/src/lib/format';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { logoUrl, nomeLoja } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setLoading(false);
      setErrorMsg('E-mail ou senha incorretos. Tente novamente.');
      return;
    }

    if (data.session) {
      const nextParam = isSafeInternalRedirect(searchParams.get('next'));
      const destination =
        nextParam && nextParam.startsWith('/admin')
          ? nextParam
          : '/admin/meus-produtos';
      router.push(destination);
      router.refresh();
    } else {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="text-center mb-8 flex flex-col items-center justify-center min-h-[80px]">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={`Logo ${nomeLoja}`}
              className="max-h-16 w-auto object-contain mb-2"
            />
          ) : (
            <h1 className="text-2xl font-black text-gray-900 tracking-tight mb-2">
              {nomeLoja}
            </h1>
          )}
          <p className="text-sm text-gray-500">Faça login para gerenciar sua loja</p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl text-center font-medium"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              E-mail
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full border border-gray-200 p-3.5 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm transition-all bg-gray-50 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Senha
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-gray-200 p-3.5 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm transition-all bg-gray-50 focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-4 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center shadow-sm uppercase tracking-wide mt-2 cursor-pointer"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Entrando...
              </span>
            ) : (
              'Entrar no Painel'
            )}
          </button>
        </form>
      </div>

      <div className="mt-8 text-center text-xs text-gray-400">
        <p>Protegido por Supabase Auth</p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-600 border-solid" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
