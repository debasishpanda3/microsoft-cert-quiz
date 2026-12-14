/**
 * lib/hooks/use-learn-modules.ts
 *
 * Custom hook that fetches MS Learn modules for a specific cert once on mount
 * and returns them. Used by all quiz pages to resolve "Learn more" links in
 * explanation panels.
 *
 * Returns [] while loading or if the API is unavailable — callers must handle
 * the empty array case gracefully.
 */

'use client';

import { useState, useEffect } from 'react';
import type { MSLearnModule } from '@/lib/ms-learn-client';
export type { MSLearnModule };

export function useLearnModules(certId: string): MSLearnModule[] {
  const [modules, setModules] = useState<MSLearnModule[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/ms-learn?cert=${certId}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data: MSLearnModule[]) => { if (!cancelled) setModules(data); })
      .catch(() => { /* silent — quiz works without live module links */ });
    return () => { cancelled = true; };
  }, [certId]);

  return modules;
}
