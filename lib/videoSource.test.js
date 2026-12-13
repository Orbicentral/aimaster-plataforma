import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseVideoSource, drivePreviewSrc, indiceCapitulo } from './videoSource.js';

const DRIVE = '1yZbDRGWQxTM5oenb_U6RI9a0bJFVnpuT';

test('id solto do YouTube continua sendo YouTube', () => {
  assert.deepEqual(parseVideoSource('dQw4w9WgXcQ'), { type: 'youtube', id: 'dQw4w9WgXcQ' });
});

test('prefixos yt: e youtube: e URLs do YouTube', () => {
  assert.deepEqual(parseVideoSource('yt:dQw4w9WgXcQ'), { type: 'youtube', id: 'dQw4w9WgXcQ' });
  assert.deepEqual(parseVideoSource('youtube:dQw4w9WgXcQ'), { type: 'youtube', id: 'dQw4w9WgXcQ' });
  assert.deepEqual(parseVideoSource('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), { type: 'youtube', id: 'dQw4w9WgXcQ' });
  assert.deepEqual(parseVideoSource('https://youtu.be/dQw4w9WgXcQ'), { type: 'youtube', id: 'dQw4w9WgXcQ' });
  assert.deepEqual(parseVideoSource('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'), { type: 'youtube', id: 'dQw4w9WgXcQ' });
});

test('drive: gera preview com o instante e autoplay', () => {
  assert.deepEqual(parseVideoSource(`drive:${DRIVE}`), { type: 'drive', id: DRIVE });
  const url = new URL(drivePreviewSrc(DRIVE, 1740));
  assert.equal(url.origin, 'https://drive.google.com');
  assert.equal(url.pathname, `/file/d/${DRIVE}/preview`);
  assert.equal(url.searchParams.get('t'), '1740s');
  assert.equal(url.searchParams.get('autoplay'), '1');
});

test('o mesmo arquivo em outro instante troca o parâmetro t', () => {
  const a = drivePreviewSrc(DRIVE, 0);
  const b = drivePreviewSrc(DRIVE, 29 * 60);
  assert.notEqual(a, b);
  assert.equal(new URL(b).searchParams.get('t'), '1740s');
  assert.equal(new URL(a).searchParams.get('t'), '0s');
});

test('mp4:, video: e URL https viram arquivo direto', () => {
  const src = 'https://cdn.exemplo.com/aulas/1.mp4';
  assert.deepEqual(parseVideoSource(`mp4:${src}`), { type: 'file', url: src });
  assert.deepEqual(parseVideoSource(`video:${src}`), { type: 'file', url: src });
  assert.deepEqual(parseVideoSource(src), { type: 'file', url: src });
});

test('rejeita URL que não é http(s)', () => {
  assert.equal(parseVideoSource('mp4:javascript:alert(1)').type, 'invalid');
  assert.equal(parseVideoSource('file:nota-local.mp4').type, 'invalid');
});

test('vazio não tem fonte', () => {
  assert.equal(parseVideoSource(''), null);
  assert.equal(parseVideoSource(null), null);
  assert.equal(parseVideoSource('drive:'), null);
  assert.equal(parseVideoSource('   '), null);
});

test('índice do capítulo acompanha o tempo', () => {
  const caps = [
    { segundos: 0, titulo: 'Abertura' },
    { segundos: 1740, titulo: 'Finclass' },
    { segundos: 4740, titulo: 'Tarefa' },
  ];
  assert.equal(indiceCapitulo(caps, 0), 0);
  assert.equal(indiceCapitulo(caps, 1739), 0);
  assert.equal(indiceCapitulo(caps, 1740), 1);
  assert.equal(indiceCapitulo(caps, 5000), 2);
  assert.equal(indiceCapitulo([], 10), -1);
});
