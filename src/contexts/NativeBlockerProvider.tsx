import type { ReactNode } from 'react';
import { NativeBlockerContext } from './NativeBlockerContext';
import type { NativeBlockerActions } from './NativeBlockerContext';

export function NativeBlockerProvider({
  actions,
  children,
}: {
  actions: NativeBlockerActions;
  children: ReactNode;
}) {
  return (
    <NativeBlockerContext.Provider value={actions}>
      {children}
    </NativeBlockerContext.Provider>
  );
}
