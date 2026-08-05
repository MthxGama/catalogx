'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  
  // Estados do Login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Estados da Aparência (White-label)
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [nomeLoja, setNomeLoja] = useState<string>('Carregando...');

  // Busca a logo e o nome da loja no banco de dados ao abrir a página
  useEffect(() => {
    const fetchSettings = async () => {
      const { data, error } = await supabase
        .from('store_settings')
        .select('logo_url, nome_loja')
        .limit(1)
        .single();

      if (!error && data) {
        setLogoUrl(data.logo_url);
        setNomeLoja(data.nome_loja || 'Painel Admin');
      } else {
        setNomeLoja('Painel Admin'); // Fallback de segurança
      }
    };

    fetchSettings();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setLoading(false);
      setErrorMsg('E-mail ou senha incorretos. Tente novamente.');
      return;
    }

    if (data.session) {
      router.push('/admin');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
      
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        
        {/* CABEÇALHO DINÂMICO (White-label) */}
        <div className="text-center mb-8 flex flex-col items-center justify-center min-h-[80px]">
          {logoUrl ? (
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

        {/* MENSAGEM DE ERRO */}
        {errorMsg && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl text-center font-medium">
            {errorMsg}
          </div>
        )}

        {/* FORMULÁRIO */}
        <form onSubmit={handleLogin} className="space-y-5">
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">E-mail</label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full border border-gray-200 p-3.5 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm transition-all bg-gray-50 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Senha</label>
            <input 
              type="password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-gray-200 p-3.5 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm transition-all bg-gray-50 focus:bg-white"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-4 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center shadow-sm uppercase tracking-wide mt-2"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Entrando...
              </span>
            ) : (
              'Entrar no Painel'
            )}
          </button>
          
        </form>

      </div>
      
      {/* RODAPÉ SIMPLES */}
      <div className="mt-8 text-center text-xs text-gray-400">
        <p>Protegido por Supabase Auth</p>
      </div>
      
    </div>
  );
}