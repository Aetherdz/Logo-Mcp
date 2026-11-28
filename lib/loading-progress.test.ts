import test from 'node:test';
import assert from 'node:assert/strict';
import {
  beginLoadingTask,
  computeNextTrickleProgress,
  loadingProgressStore,
  reduceLoadingCount,
  trackAsync,
} from './loading-progress';

test('reduceLoadingCount increments, decrements, and clamps at zero', () => {
  assert.equal(reduceLoadingCount(0, 1), 1);
  assert.equal(reduceLoadingCount(2, -1), 1);
  assert.equal(reduceLoadingCount(0, -1), 0);
});

test('computeNextTrickleProgress advances monotonically and caps at 0.92', () => {
  let p = 0.18;
  for (let i = 0; i < 30; i += 1) {
    const next = computeNextTrickleProgress(p);
    assert.ok(next >= p);
    assert.ok(next <= 0.92);
    p = next;
  }
  assert.equal(p, 0.92);
  assert.equal(computeNextTrickleProgress(-1), 0.18);
});

test('loadingProgressStore tracks concurrent tasks idempotently and completes cleanly', async () => {
  loadingProgressStore.reset();
  assert.equal(loadingProgressStore.getSnapshot().phase, 'idle');

  const doneA = beginLoadingTask();
  const doneB = beginLoadingTask();
  assert.equal(loadingProgressStore.getSnapshot().activeCount, 2);
  assert.equal(loadingProgressStore.getSnapshot().phase, 'loading');
  assert.ok(loadingProgressStore.getSnapshot().progress >= 0.18);

  // Calling doneA twice must only decrement once
  doneA();
  doneA();
  assert.equal(loadingProgressStore.getSnapshot().activeCount, 1);
  assert.equal(loadingProgressStore.getSnapshot().phase, 'loading');

  doneB();
  assert.equal(loadingProgressStore.getSnapshot().activeCount, 0);
  assert.equal(loadingProgressStore.getSnapshot().phase, 'completing');
  assert.equal(loadingProgressStore.getSnapshot().progress, 1);

  await new Promise((resolve) => setTimeout(resolve, 320));
  assert.equal(loadingProgressStore.getSnapshot().phase, 'idle');
  assert.equal(loadingProgressStore.getSnapshot().progress, 0);
});

test('trackAsync completes loading state even when a promise rejects', async () => {
  loadingProgressStore.reset();
  await assert.rejects(
    trackAsync(Promise.reject(new Error('network boom'))),
    /network boom/
  );
  assert.equal(loadingProgressStore.getSnapshot().activeCount, 0);
  assert.equal(loadingProgressStore.getSnapshot().phase, 'completing');
  loadingProgressStore.reset();
});
