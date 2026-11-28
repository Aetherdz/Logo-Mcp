import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CATEGORY_THEMES,
  SHOWCASE_MARQUEE_LOGOS,
  computePipelineComparison,
  getCategoryTheme,
} from './category-theme';

test('getCategoryTheme returns distinct semantic themes and safe default fallback', () => {
  const ai = getCategoryTheme('ai');
  const dev = getCategoryTheme('dev');
  const db = getCategoryTheme('db');
  const unknown = getCategoryTheme('nonexistent-cat');

  assert.equal(ai.key, 'ai');
  assert.equal(dev.key, 'dev');
  assert.equal(db.key, 'db');
  assert.notEqual(ai.hex, dev.hex);
  assert.notEqual(dev.hex, db.hex);
  assert.equal(unknown.key, 'all');
  assert.equal(unknown.activeBg, CATEGORY_THEMES.all.activeBg);
});

test('computePipelineComparison accurately computes token savings across save, url, and svg modes', () => {
  const save = computePipelineComparison('stripe', 'save');
  assert.equal(save.optimizedTokens, 18);
  assert.equal(save.savedPercent, 99);
  assert.ok(save.callSnippet.includes('stripe'));
  assert.ok(save.wireSummary.includes('0 XML'));

  const url = computePipelineComparison('github', 'url');
  assert.equal(url.optimizedTokens, 38);
  assert.equal(url.savedPercent, 97);

  const svg = computePipelineComparison('claude', 'svg');
  assert.equal(svg.optimizedTokens, 580);
  assert.equal(svg.savedPercent, 57);
  assert.ok(save.optimizedTokens < url.optimizedTokens);
  assert.ok(url.optimizedTokens < svg.optimizedTokens);
});

test('SHOWCASE_MARQUEE_LOGOS contains unique slugs with valid categories', () => {
  assert.ok(SHOWCASE_MARQUEE_LOGOS.length >= 20);
  const slugs = new Set(SHOWCASE_MARQUEE_LOGOS.map((b) => b.slug));
  assert.equal(slugs.size, SHOWCASE_MARQUEE_LOGOS.length);
});
