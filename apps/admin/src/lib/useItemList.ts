import { useEffect, useState } from 'react';

export type ListLoad<T> =
  { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; items: T[] };

async function fetchLoad<T>(
  fetchItems: () => Promise<T[]>,
  loadErrorMessage: string,
): Promise<ListLoad<T>> {
  try {
    return { state: 'ready', items: await fetchItems() };
  } catch (e) {
    return { state: 'error', message: e instanceof Error ? e.message : loadErrorMessage };
  }
}

/**
 * Loads a list once on mount and keeps it in sync after saves and deletes,
 * so the screen updates without a manual refresh.
 * Pass a module-level `fetchItems` so it does not change between renders.
 */
export function useItemList<T extends { id: string }>(
  fetchItems: () => Promise<T[]>,
  loadErrorMessage: string,
) {
  const [load, setLoad] = useState<ListLoad<T>>({ state: 'loading' });

  // Initial state is already 'loading'.
  useEffect(() => {
    let ignore = false;
    void fetchLoad(fetchItems, loadErrorMessage).then((result) => {
      if (!ignore) setLoad(result);
    });
    return () => {
      ignore = true;
    };
  }, [fetchItems, loadErrorMessage]);

  function reload() {
    setLoad({ state: 'loading' });
    void fetchLoad(fetchItems, loadErrorMessage).then(setLoad);
  }

  function add(item: T) {
    setLoad((l) => (l.state === 'ready' ? { ...l, items: [...l.items, item] } : l));
  }

  function replace(item: T) {
    setLoad((l) =>
      l.state === 'ready' ? { ...l, items: l.items.map((x) => (x.id === item.id ? item : x)) } : l,
    );
  }

  function remove(id: string) {
    setLoad((l) => (l.state === 'ready' ? { ...l, items: l.items.filter((x) => x.id !== id) } : l));
  }

  return { load, reload, add, replace, remove };
}
