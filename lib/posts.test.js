import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { arquivoNoFormato, formatoPost, urlDoPost, urlMiniatura } from './posts.js';

const post = { feed: 'post-01.png', story: 'story-01.png', alt: 'frase' };

test('feed é o formato padrão e stories aponta para a pasta', () => {
  assert.equal(formatoPost(null), 'feed');
  assert.equal(formatoPost('feed'), 'feed');
  assert.equal(arquivoNoFormato(post, 'feed'), 'post-01.png');
  assert.equal(formatoPost('stories'), 'stories');
  assert.equal(arquivoNoFormato(post, 'stories'), 'stories/story-01.png');
  assert.equal(urlDoPost(1, 'post-01.png'), '/posts/aula-1/post-01.png');
  assert.equal(urlDoPost(1, 'stories/story-01.png'), '/posts/aula-1/stories/story-01.png');
  assert.equal(urlMiniatura(1, 'post-01.png'), '/posts/aula-1/thumbs/post-01.jpg');
  assert.equal(urlMiniatura(1, 'stories/story-01.png'), '/posts/aula-1/thumbs/story-01.jpg');
});

test('nenhum dado nem componente desenha o rótulo de frases fortes', () => {
  const arquivos = ['posts.js', '../components/PostsGrade.js', '../app/(app)/posts/page.js'];
  const texto = arquivos.map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
  assert.equal(/frases\s+fortes/i.test(texto), false);
});
