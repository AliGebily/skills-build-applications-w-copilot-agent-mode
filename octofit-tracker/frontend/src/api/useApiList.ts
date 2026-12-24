import { useEffect, useState } from 'react';

export type ListState<T> =
  | { status: 'loading' }
  | { status: 'loaded'; items: T[] }
  | { status: 'error'; message: string };

export function useApiList<T>(load: () => Promise<T[]>): ListState<T> {
  const [state, setState] = useState<ListState<T>>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    load()
      .then((items) => {
        if (!Array.isArray(items)) throw new Error('Invalid API response');
        if (active) setState({ status: 'loaded', items });
      })
      .catch((error: unknown) => {
        if (active) setState({ status: 'error', message: error instanceof Error ? error.message : 'Unknown error' });
      });
    return () => { active = false; };
  }, [load]);

  return state;
}
