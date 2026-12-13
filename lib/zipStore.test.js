import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { zipStore } from './zipStore.js';

test('zip store guarda o arquivo sem alterar os bytes', () => {
  const dados = Buffer.from('frase-forte');
  const zip = zipStore([{ nome: 'aula-1/post-01.png', dados }]);
  const dir = mkdtempSync(path.join(tmpdir(), 'zip-'));
  const arquivo = path.join(dir, 'posts.zip');
  writeFileSync(arquivo, zip);
  execFileSync('unzip', ['-t', arquivo], { stdio: 'pipe' });
  execFileSync('unzip', ['-o', arquivo, '-d', dir], { stdio: 'pipe' });
  assert.deepEqual(readFileSync(path.join(dir, 'aula-1/post-01.png')), dados);
  rmSync(dir, { recursive: true, force: true });
});
