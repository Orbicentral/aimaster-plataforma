import { test } from 'node:test';
import assert from 'node:assert/strict';
import config, { NOMES_PDF } from '../next.config.mjs';

test('os dois PDFs da aula 1 saem inline com o nome em UTF-8', async () => {
  const headers = await config.headers();
  for (const [source, nome] of Object.entries(NOMES_PDF)) {
    const regra = headers.find((h) => h.source === source);
    const valor = regra.headers.find((h) => h.key === 'Content-Disposition').value;
    assert.equal(valor.startsWith("inline; filename*=UTF-8''"), true);
    assert.equal(decodeURIComponent(valor.split("''")[1]), nome);
    assert.equal(valor.includes('\n'), false);
  }
});
