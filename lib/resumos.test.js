import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apontarResumoVisual, resumoVisual } from './resumos.js';
import { track, EVENTOS } from './analytics.js';

test('aulas 1 e 2 têm o resumo visual e as outras não', () => {
  const visual = resumoVisual(1);
  assert.equal(visual.pdf, '/resumos/aula-1/aula-1-resumo-visual-a3.pdf');
  assert.equal(visual.png.endsWith('.png'), true);
  assert.equal(resumoVisual(2).pdf, '/resumos/aula-2/aula-2-resumo-visual-a3.pdf');
  assert.equal(resumoVisual(3), null);
});

test('o card conhecido aponta para /resumo/1 sem duplicar', () => {
  const id = '90b4d776-691d-4353-aca1-25448823f073';
  const lista = apontarResumoVisual([{ id, url: 'https://antigo.example/resumo.pdf', titulo: 'Resumo', tipo: 'tutorial', aula: 1 }]);
  assert.equal(lista.length, 1);
  assert.equal(lista[0].url, '/resumo/1');
  const deNovo = apontarResumoVisual(lista);
  assert.equal(deNovo.length, 1);
});

test('sem o card, a biblioteca ganha o atalho', () => {
  const lista = apontarResumoVisual([]);
  assert.equal(lista[0].url, '/resumo/1');
  assert.equal(lista[0].id, '90b4d776-691d-4353-aca1-25448823f073');
});

test('track só aceita o catálogo e não manda e-mail', () => {
  const chamadas = [];
  global.window = { clarity: (...args) => chamadas.push(args) };
  assert.equal(track('nao_existe'), false);
  assert.equal(track('resumo_baixar_pdf', { aula: 1, email: 'a@b.com' }), true);
  assert.deepEqual(chamadas[0], ['event', 'resumo_baixar_pdf']);
  assert.deepEqual(chamadas[1], ['set', 'aula', '1']);
  assert.equal(chamadas.some((c) => String(c[2] || '').includes('@')), false);
  assert.equal(track('resumo_baixar_pdf', { aula: 1 }), false);
  assert.equal(EVENTOS.resumo_abrir.includes('resumo'), true);
  delete global.window;
});
