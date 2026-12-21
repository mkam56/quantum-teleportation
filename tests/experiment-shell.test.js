import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {experimentPages, laboratoryPages, experimentHeader} from '../dist/experiment-shell.js';

test('shared navigation registers existing laboratory routes in one stable order', () => {
  assert.deepEqual(experimentPages, [
    ['quantum-state-transfer.html', 'Передача состояния'],
    ['quantum-repeaters.html', 'Квантовые повторители'],
    ['cv-teleportation.html', 'Телепортация изображения'],
    ['tomography.html', 'Квантовая томография']
  ]);
  assert.equal(new Set(experimentPages.map(([href]) => href)).size, experimentPages.length);
  for (const [href] of experimentPages) assert.ok(existsSync(new URL(`../dist/${href}`, import.meta.url)));
});

test('every laboratory receives the same header with exactly one active item', () => {
  const pages = laboratoryPages;
  assert.equal(pages.length, 9);
  assert.equal(new Set(pages.map(([href]) => href)).size, 9);
  for (const [href] of pages) assert.ok(existsSync(new URL(`../dist/${href.split('#')[0]}`, import.meta.url)));
  for (const [current, title] of pages) {
    const header = experimentHeader(current);
    assert.equal((header.match(/aria-current="page"/g) ?? []).length, 1);
    assert.ok(header.includes(`<a href="${current}" aria-current="page">${title}</a>`));
    const positions = pages.map(([href]) => header.indexOf(`href="${href}"`));
    assert.ok(positions.every(position => position >= 0));
    assert.deepEqual([...positions].sort((a, b) => a - b), positions);
    assert.ok(header.includes('aria-label="Навигация лаборатории"'));
    assert.match(header, /<a href="\.\/" class="qst-brand">/);
  }
  assert.match(experimentHeader(), /class="qst-brand" aria-current="page"/);
});
