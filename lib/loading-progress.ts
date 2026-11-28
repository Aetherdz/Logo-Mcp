export type LoadingProgressPhase = 'idle' | 'loading' | 'completing';

export interface LoadingProgressSnapshot {
  activeCount: number;
  phase: LoadingProgressPhase;
  progress: number; // 0..1
}

type Listener = (snapshot: LoadingProgressSnapshot) => void;

/**
 * Pure monotonic trickle curve (approaches 0.92 asymptotically while loading).
 */
export function computeNextTrickleProgress(current: number): number {
  if (!Number.isFinite(current) || current < 0) return 0.18;
  if (current >= 0.92) return 0.92;
  const remaining = 0.92 - current;
  const step = Math.max(0.015, remaining * 0.24);
  return Math.min(0.92, Number((current + step).toFixed(4)));
}

/**
 * Pure state reducer for tracking overlapping page-load and data-fetch tasks.
 */
export function reduceLoadingCount(
  currentCount: number,
  delta: 1 | -1
): number {
  const next = currentCount + delta;
  return next < 0 ? 0 : next;
}

class LoadingProgressStore {
  private activeCount = 0;
  private phase: LoadingProgressPhase = 'idle';
  private progress = 0;
  private listeners = new Set<Listener>();
  private trickleTimer: ReturnType<typeof setInterval> | null = null;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  getSnapshot(): LoadingProgressSnapshot {
    return {
      activeCount: this.activeCount,
      phase: this.phase,
      progress: this.progress,
    };
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  private clearTimers() {
    if (this.trickleTimer !== null) {
      clearInterval(this.trickleTimer);
      this.trickleTimer = null;
    }
    if (this.hideTimer !== null) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }

  /**
   * Starts a tracked loading task and returns an idempotent finish callback.
   */
  beginTask(): () => void {
    let finished = false;
    this.activeCount = reduceLoadingCount(this.activeCount, 1);

    if (this.hideTimer !== null) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }

    if (this.phase !== 'loading') {
      this.phase = 'loading';
      this.progress = Math.max(this.progress > 0 && this.progress < 0.9 ? this.progress : 0.18, 0.18);
      if (this.trickleTimer === null) {
        this.trickleTimer = setInterval(() => {
          if (this.phase !== 'loading') return;
          this.progress = computeNextTrickleProgress(this.progress);
          this.emit();
        }, 160);
      }
    } else {
      // Bump slightly to signal additional concurrent work
      this.progress = computeNextTrickleProgress(this.progress);
    }

    this.emit();

    return () => {
      if (finished) return;
      finished = true;
      this.endTask();
    };
  }

  private endTask() {
    this.activeCount = reduceLoadingCount(this.activeCount, -1);
    if (this.activeCount > 0) {
      this.emit();
      return;
    }

    if (this.trickleTimer !== null) {
      clearInterval(this.trickleTimer);
      this.trickleTimer = null;
    }

    this.phase = 'completing';
    this.progress = 1;
    this.emit();

    this.hideTimer = setTimeout(() => {
      if (this.activeCount === 0) {
        this.phase = 'idle';
        this.progress = 0;
        this.emit();
      }
      this.hideTimer = null;
    }, 280);
  }

  /**
   * Triggers a crisp initial page-load sweep once on hydration/mount.
   */
  pulsePageLoad(): () => void {
    const done = this.beginTask();
    const timer = setTimeout(() => {
      done();
    }, 340);
    return () => {
      clearTimeout(timer);
      done();
    };
  }

  reset() {
    this.clearTimers();
    this.activeCount = 0;
    this.phase = 'idle';
    this.progress = 0;
    this.emit();
  }
}

export const loadingProgressStore = new LoadingProgressStore();

export function beginLoadingTask(): () => void {
  return loadingProgressStore.beginTask();
}

export function trackAsync<T>(promise: Promise<T>): Promise<T> {
  const done = beginLoadingTask();
  return promise.finally(done);
}
