import type { ReactNode } from 'react';
import type { ListState } from '../api/useApiList.js';

type Props<T> = {
  title: string;
  description: string;
  emptyMessage: string;
  state: ListState<T>;
  children: (items: T[]) => ReactNode;
};

export function CapabilityCard<T>({ title, description, emptyMessage, state, children }: Props<T>) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {state.status === 'loading' && <p role="status">Loading {title.toLowerCase()}...</p>}
        {state.status === 'error' && <p role="alert">Unable to load {title.toLowerCase()}: {state.message}</p>}
        {state.status === 'loaded' && (state.items.length === 0 ? <p>{emptyMessage}</p> : children(state.items))}
      </div>
    </section>
  );
}
