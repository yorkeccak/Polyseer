'use client';

import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react';
import { onIdle } from '@/lib/on-idle';

/**
 * Wrap a dialog so its code stays out of the first load. The code is fetched
 * once the page is idle, and the dialog mounts the first time it opens. It then
 * stays mounted so its closing animation still runs.
 */
export function lazyDialog<P extends { open: boolean }>(load: () => Promise<{ default: ComponentType<P> }>) {
  const Dialog = lazy(load) as unknown as ComponentType<P>;

  return function LazyDialog(props: P) {
    const [opened, setOpened] = useState(props.open);
    if (props.open && !opened) setOpened(true);

    useEffect(
      () =>
        onIdle(() => {
          // A failed preload is retried when the dialog opens.
          load().catch(() => {});
        }),
      []
    );

    if (!opened) return null;
    return (
      <Suspense fallback={null}>
        <Dialog {...props} />
      </Suspense>
    );
  };
}
