'use client';

import { createContext, useContext } from 'react';
import type { StoreBundle } from '@/src/types/database';

const StoreContext = createContext<StoreBundle | null>(null);

export function StoreProvider({
  initialData,
  children,
}: {
  initialData: StoreBundle;
  children: React.ReactNode;
}) {
  return (
    <StoreContext.Provider value={initialData}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreBundle {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore deve ser usado dentro de um StoreProvider.');
  }
  return ctx;
}
