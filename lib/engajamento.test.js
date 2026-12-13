import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularAluno, montarEngajamento, parseCsvMeet, parseDuracao, casarParticipantes, statusDoScore } from './engajamento.js';

const now = new Date('2026-12-13T18:00:00.000Z');
const aulas = [
  { numero: 1, inicio: '2026-12-12T12:00:00.000Z' },
  { numero: 2, inicio: '2026-12-19T12:00:00.000Z' },
];
const tarefas = [{ aula: 1, prazo: '2026-12-18T21:00:00.000Z' }];

test('pesos e status', () => {
  assert.equal(statusDoScore(70, true), 'engajado');
  assert.equal(statusDoScore(40, true), 'morno');
  assert.equal(statusDoScore(39, true), 'risco');
  assert.equal(statusDoScore(100, false), 'nunca');
});

test('aluno presente, tarefa no prazo e vídeo fica engajado', () => {
  const r = calcularAluno({
    aluno: { email: 'ana@exemplo.test', nome: 'Ana Exemplo', tem_conta: true, ultimo_acesso: '2026-12-13T12:00:00.000Z' },
    aulas, presencas: [{ email: 'ana@exemplo.test', aula: 1, presente: true, em: '2026-12-12T13:00:00.000Z' }],
    entregas: [{ email: 'ana@exemplo.test', aula: 1, em: '2026-12-13T15:00:00.000Z' }],
    tarefas,
    atividades: [{ email: 'ana@exemplo.test', tipo: 'video_play', aula: 1, em: '2026-12-13T16:00:00.000Z' }],
    now,
  });
  assert.equal(r.partes.presenca, 35);
  assert.equal(r.partes.tarefa, 30);
  assert.equal(r.partes.video, 20);
  assert.equal(r.partes.acesso, 15);
  assert.equal(r.score, 100);
  assert.equal(r.status, 'engajado');
  assert.equal(r.tarefas[0].situacao, 'no_prazo');
});

test('tarefa atrasada vale metade e aula futura não entra', () => {
  const r = calcularAluno({
    aluno: { email: 'bruno@exemplo.test', nome: 'Bruno Exemplo', tem_conta: true, ultimo_acesso: '2026-12-01T12:00:00.000Z' },
    aulas, presencas: [],
    entregas: [{ email: 'bruno@exemplo.test', aula: 1, em: '2026-12-20T15:00:00.000Z' }],
    tarefas,
    atividades: [],
    now,
  });
  assert.equal(r.partes.tarefa, 15);
  assert.equal(r.partes.presenca, 0);
  assert.equal(r.presenca.length, 1);
  assert.equal(r.tarefas[0].situacao, 'atrasada');
  assert.equal(r.status, 'risco');
});

test('duração do Meet e casamento por e-mail e por nome', () => {
  assert.equal(parseDuracao('01:05:00'), 65);
  assert.equal(parseDuracao('45 min'), 45);
  assert.equal(parseDuracao('1 h 5 min'), 65);
  const linhas = parseCsvMeet('Nome,E-mail,Duração\n"Ana Exemplo",ana@exemplo.test,45 min\nBruno Exemplo,,30 min\n');
  const casados = casarParticipantes(linhas, [
    { email: 'ana@exemplo.test', nome: 'Ana Exemplo' },
    { email: 'bruno@exemplo.test', nome: 'Bruno Exemplo' },
  ]);
  assert.equal(casados[0].casado, 'email');
  assert.equal(casados[0].minutos, 45);
  assert.equal(casados[1].casado, 'nome');
  assert.equal(casados[1].email, 'bruno@exemplo.test');
});

test('ranking e KPI de nunca entrou', () => {
  const painel = montarEngajamento({
    alunos: [
      { email: 'ana@exemplo.test', nome: 'Ana Exemplo', tem_conta: true, ultimo_acesso: now.toISOString() },
      { email: 'diego@exemplo.test', nome: 'Diego Exemplo', tem_conta: false },
    ],
    aulas, presencas: [{ email: 'ana@exemplo.test', aula: 1, presente: true, em: now.toISOString() }],
    entregas: [], tarefas, atividades: [{ email: 'ana@exemplo.test', tipo: 'video_play', aula: 1, em: now.toISOString() }], now,
  });
  assert.equal(painel.alunos[0].email, 'ana@exemplo.test');
  assert.equal(painel.kpis.nunca, 1);
  assert.equal(painel.kpis.presencaMedia, 50);
});
