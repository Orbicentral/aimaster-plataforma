import { test } from 'node:test';
import assert from 'node:assert/strict';
import { passosDaTarefa, situacaoTarefa } from './tarefa.js';
import { restam, textoRestam } from './format.js';


const prazo = '2026-12-18T21:00:00.000Z';
const antes = new Date('2026-12-13T15:00:00.000Z');
const depois = new Date('2026-12-19T15:00:00.000Z');

test('passos saem do guia, no máximo quatro', () => {
  const passos = passosDaTarefa({ guia: { passos: [{ titulo: 'Um' }, { titulo: 'Dois' }, { titulo: 'Três' }, { titulo: 'Quatro' }, { titulo: 'Cinco' }] }, descricao: 'ignora' });
  assert.deepEqual(passos, ['Um', 'Dois', 'Três', 'Quatro']);
});

test('sem guia, linhas da descrição viram passos', () => {
  assert.deepEqual(passosDaTarefa({ descricao: '1. Falar com alguém\n- Anotar a conta' }), ['Falar com alguém', 'Anotar a conta']);
});

test('situação da entrega', () => {
  assert.equal(situacaoTarefa({ prazo, now: antes }).estado, 'pendente');
  assert.equal(situacaoTarefa({ entrega: { criado_em: antes.toISOString() }, prazo, now: antes }).estado, 'entregue');
  assert.equal(situacaoTarefa({ entrega: { criado_em: antes.toISOString() }, prazo, now: antes }).editar, true);
  assert.equal(situacaoTarefa({ prazo, now: depois }).estado, 'atrasada');
  assert.equal(situacaoTarefa({ entrega: { criado_em: antes.toISOString() }, prazo, now: depois }).editar, false);
  assert.equal(situacaoTarefa({ entrega: { criado_em: depois.toISOString() }, prazo, now: depois }).enviadaTarde, true);
});

test('contagem do prazo', () => {
  const r = restam(prazo, antes);
  assert.equal(r.atrasado, false);
  assert.equal(r.d, 5);
  assert.equal(textoRestam(r), 'Faltam 5 dias');
  assert.equal(textoRestam(restam(prazo, depois)), 'Prazo encerrado');
});
