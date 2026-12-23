import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  COMISSAO,
  normalizarWhatsapp,
  normalizarEmail,
  parseContatosColados,
  validarContato,
  statusParaAluno,
  rotuloPagamento,
  corpoCrmIndicacao,
  resumoAluno,
  resumoAdmin,
} from './indicacoes.js';

test('normaliza WhatsApp brasileiro com ou sem 55', () => {
  assert.equal(normalizarWhatsapp('(51) 99999-0000'), '5551999990000');
  assert.equal(normalizarWhatsapp('51999990000'), '5551999990000');
  assert.equal(normalizarWhatsapp('5551999990000'), '5551999990000');
  assert.equal(normalizarWhatsapp('123'), '');
});

test('normaliza e-mail em minúsculas', () => {
  assert.equal(normalizarEmail('  Ana@Exemplo.COM '), 'ana@exemplo.com');
});

test('lê vários contatos colados em linhas', () => {
  const lista = parseContatosColados(`
Maria Silva, maria@email.com, (51) 99999-0000
João Souza | joao@email.com | 51988880000 | colega de trabalho
Ana; ana@email.com; 5551977770000
`);
  assert.equal(lista.length, 3);
  assert.equal(lista[0].nome, 'Maria Silva');
  assert.equal(lista[0].email, 'maria@email.com');
  assert.equal(lista[1].observacao, 'colega de trabalho');
  assert.equal(normalizarWhatsapp(lista[2].whatsapp), '5551977770000');
});

test('recusa contato incompleto', () => {
  assert.equal(validarContato({ nome: 'A', email: 'a@b.com', whatsapp: '51999990000' }).ok, false);
  assert.equal(validarContato({ nome: 'Ana', email: 'ruim', whatsapp: '51999990000' }).ok, false);
  assert.equal(validarContato({ nome: 'Ana', email: 'ana@b.com', whatsapp: '123' }).ok, false);
  assert.equal(validarContato({ nome: 'Ana Silva', email: 'ana@b.com', whatsapp: '51999990000' }).ok, true);
});

test('status amigável para o aluno', () => {
  assert.equal(statusParaAluno({ status: 'enviada', duplicada: false }), 'Enviada');
  assert.equal(statusParaAluno({ status: 'em_conversa', duplicada: false }), 'Em conversa');
  assert.equal(statusParaAluno({ status: 'fechada', duplicada: false }), 'Fechada');
  assert.equal(statusParaAluno({ status: 'perdida', duplicada: false }), 'Não fechou');
  assert.equal(statusParaAluno({ status: 'enviada', duplicada: true }), 'Em revisão');
  assert.equal(statusParaAluno({ status: 'em_conversa', duplicada: true, crm_status: 'duplicado' }), 'Em revisão');
});

test('rótulo de pagamento só aparece quando a indicação fechou', () => {
  assert.equal(rotuloPagamento({ status: 'enviada' }), null);
  assert.equal(rotuloPagamento({ status: 'fechada', pagamento_status: 'a_pagar' }), 'A pagar');
  assert.equal(rotuloPagamento({ status: 'fechada', pagamento_status: 'pago', pago_em: '2026-12-20T12:00:00.000Z' }).startsWith('Pago'), true);
});

test('payload do CRM marca indicação, etapa e comissão, sem responsável humano', () => {
  const corpo = corpoCrmIndicacao({
    id: 'abc',
    nome: 'Maria Silva',
    email: 'maria@email.com',
    whatsapp: '5551999990000',
    observacao: 'amiga da faculdade',
    indicador_nome: 'Eduardo',
    indicador_email: 'edu@orbi.design',
    indicador_turma: '4',
  });
  assert.equal(corpo.pipeline, 'ai-master');
  assert.equal(corpo.stage, 'indicacao');
  assert.equal(corpo.source, 'indicacao');
  assert.equal(corpo.owner, undefined);
  assert.match(corpo.title, /Indicação/);
  assert.match(corpo.notes, /Eduardo/);
  assert.match(corpo.notes, /R\$ 500/);
  assert.match(corpo.notes, /amiga da faculdade/);
  assert.match(corpo.source_detail, /edu@orbi.design/);
});

test('resumo do aluno soma fechadas e saldo', () => {
  const r = resumoAluno([
    { status: 'enviada', duplicada: false },
    { status: 'em_conversa', duplicada: false },
    { status: 'fechada', pagamento_status: 'a_pagar' },
    { status: 'fechada', pagamento_status: 'pago' },
    { status: 'perdida' },
    { status: 'enviada', duplicada: true },
  ]);
  assert.equal(r.total, 6);
  assert.equal(r.andamento, 3);
  assert.equal(r.fechadas, 2);
  assert.equal(r.aReceber, COMISSAO);
  assert.equal(r.pago, COMISSAO);
});

test('resumo admin conta duplicadas, CRM pendente e valores', () => {
  const r = resumoAdmin([
    { status: 'enviada', duplicada: true, crm_status: 'duplicado', pagamento_status: null },
    { status: 'enviada', duplicada: false, crm_status: 'pendente' },
    { status: 'fechada', duplicada: false, crm_status: 'enviado', pagamento_status: 'a_pagar' },
    { status: 'fechada', duplicada: false, crm_status: 'enviado', pagamento_status: 'pago' },
    { status: 'enviada', duplicada: false, crm_status: 'erro' },
  ]);
  assert.equal(r.total, 5);
  assert.equal(r.crmPendentes, 2);
  assert.equal(r.duplicadas, 1);
  assert.equal(r.fechadas, 2);
  assert.equal(r.aPagar, COMISSAO);
  assert.equal(r.pago, COMISSAO);
});
