'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  loadingProgressStore,
  type LoadingProgressSnapshot,
} from '@/lib/loading-progress';

export default function TopProgressBar() {
  const [snapshot, setSnapshot] = useState<LoadingProgressSnapshot>(() =>
    loadingProgressStore.getSnapshot()
  );

  useEffect(() => {
    const unsubscribe = loadingProgressStore.subscribe(setSnapshot);
    const cancelLoadPulse = loadingProgressStore.pulsePageLoad();

    return () => {
      cancelLoadPulse();
      unsubscribe();
    };
  }, []);

  const isVisible = snapshot.phase !== 'idle';

  return (
    <div
      aria-hidden="true"
      data-testid="top-progress-bar"
      data-state={snapshot.phase}
      className="fixed top-0 left-0 right-0 z-50 h-[2.5px] pointer-events-none"
    >
      <AnimatePresence>
        {isVisible && (
          <motion.div
            key="top-progress-track"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full h-full bg-indigo-500/10 overflow-hidden"
          >
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: snapshot.progress }}
              transition={{
                duration: snapshot.phase === 'completing' ? 0.18 : 0.22,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="h-full w-full origin-left bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-500 shadow-[0_0_8px_rgba(79,70,229,0.45)]"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
