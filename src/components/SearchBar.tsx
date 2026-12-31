'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SearchBar({ initialValue = '' }: { initialValue?: string }) {
  const [termo, setTermo] = useState(initialValue);
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = termo.trim();
    if (cleaned) {
      router.push(`/catalogo?busca=${encodeURIComponent(cleaned)}`);
    } else {
      router.push('/catalogo');
    }
  };

  return (
    <form onSubmit={handleSearch} className="flex w-full max-w-lg relative">
      <input
        type="search"
        placeholder="Busque por nome, código ou categoria..."
        value={termo}
        onChange={(e) => setTermo(e.target.value)}
        className="w-full bg-white border border-gray-300 text-gray-900 py-3 pl-4 pr-12 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-loja-primaria focus:border-transparent text-sm"
      />
      <button
        type="submit"
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 cursor-pointer transition-transform hover:scale-110 bg-transparent border-none text-gray-500 hover:text-gray-900"
        aria-label="Buscar"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
          />
        </svg>
      </button>
    </form>
  );
}
