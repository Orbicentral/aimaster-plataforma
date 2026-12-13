export const PESOS = { presenca: 35, tarefa: 30, video: 20, acesso: 15 };
const TIPOS_VIDEO = new Set(['video_play', 'video_progresso', 'capitulo']);
const TZ = 'America/Sao_Paulo';

export function diaSp(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

export function normNome(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function aulaAconteceu(aula, now) {
  return new Date(aula.inicio).getTime() <= now.getTime();
}

function ultimaEntrega(entregas, email, aula) {
  return entregas
    .filter((e) => e.email === email && e.aula === aula)
    .sort((a, b) => new Date(b.em) - new Date(a.em))[0] || null;
}

export function situacaoTarefaAluno(tarefa, entrega) {
  if (!tarefa) return null;
  if (!entrega) return 'pendente';
  if (!tarefa.prazo) return 'no_prazo';
  return new Date(entrega.em).getTime() <= new Date(tarefa.prazo).getTime() ? 'no_prazo' : 'atrasada';
}

function notaTarefa(sit) {
  if (sit === 'no_prazo') return 1;
  if (sit === 'atrasada') return 0.5;
  return 0;
}

function notaAcesso(ultimo, now) {
  if (!ultimo) return 0;
  const dias = (now.getTime() - new Date(ultimo).getTime()) / 86400000;
  if (dias <= 3) return 1;
  if (dias <= 7) return 0.66;
  if (dias <= 14) return 0.33;
  return 0;
}

export function statusDoScore(score, temConta) {
  if (!temConta) return 'nunca';
  if (score >= 70) return 'engajado';
  if (score >= 40) return 'morno';
  return 'risco';
}

export const STATUS_ROTULO = { engajado: 'Engajado', morno: 'Morno', risco: 'Em risco', nunca: 'Nunca entrou' };

export function calcularAluno({ aluno, aulas, presencas, entregas, tarefas, atividades, now = new Date() }) {
  const feitas = aulas.filter((a) => aulaAconteceu(a, now));
  const email = aluno.email;
  const minhasPres = presencas.filter((p) => p.email === email && p.presente);
  const minhasAt = atividades.filter((a) => a.email === email);
  const ultimoAt = minhasAt.reduce((m, a) => (!m || new Date(a.em) > new Date(m) ? a.em : m), null);
  const ultimo = [aluno.ultimo_acesso, ultimoAt].filter(Boolean).sort((a, b) => new Date(b) - new Date(a))[0] || null;
  const primeiro = aluno.primeiro_acesso || minhasAt.reduce((m, a) => (!m || new Date(a.em) < new Date(m) ? a.em : m), null);
  const dias = new Set(minhasAt.map((a) => diaSp(a.em)).filter(Boolean));
  if (diaSp(aluno.ultimo_acesso)) dias.add(diaSp(aluno.ultimo_acesso));

  const presencaN = feitas.filter((a) => minhasPres.some((p) => p.aula === a.numero)).length;
  const pPres = feitas.length ? presencaN / feitas.length : 0;

  const notasTar = feitas.map((a) => {
    const tarefa = tarefas.find((t) => t.aula === a.numero);
    if (!tarefa) return null;
    return notaTarefa(situacaoTarefaAluno(tarefa, ultimaEntrega(entregas, email, a.numero)));
  }).filter((n) => n != null);
  const pTar = notasTar.length ? notasTar.reduce((s, n) => s + n, 0) / notasTar.length : 0;

  const videoN = feitas.filter((a) => minhasAt.some((x) => x.aula === a.numero && TIPOS_VIDEO.has(x.tipo))).length;
  const pVid = feitas.length ? videoN / feitas.length : 0;
  const pAce = aluno.tem_conta ? notaAcesso(ultimo, now) : 0;

  const partes = {
    presenca: Math.round(pPres * PESOS.presenca),
    tarefa: Math.round(pTar * PESOS.tarefa),
    video: Math.round(pVid * PESOS.video),
    acesso: Math.round(pAce * PESOS.acesso),
  };
  const score = Math.min(100, partes.presenca + partes.tarefa + partes.video + partes.acesso);
  return {
    email,
    nome: aluno.nome || email.split('@')[0],
    tem_conta: Boolean(aluno.tem_conta),
    score,
    status: statusDoScore(score, aluno.tem_conta),
    partes,
    presenca: feitas.map((a) => ({ aula: a.numero, presente: minhasPres.some((p) => p.aula === a.numero) })),
    tarefas: feitas.map((a) => {
      const tarefa = tarefas.find((t) => t.aula === a.numero);
      if (!tarefa) return null;
      const entrega = ultimaEntrega(entregas, email, a.numero);
      return { aula: a.numero, situacao: situacaoTarefaAluno(tarefa, entrega), em: entrega?.em || null };
    }).filter(Boolean),
    video: feitas.map((a) => ({
      aula: a.numero,
      viu: minhasAt.some((x) => x.aula === a.numero && TIPOS_VIDEO.has(x.tipo)),
      progresso: minhasAt.filter((x) => x.aula === a.numero && x.tipo === 'video_progresso').reduce((m, x) => Math.max(m, x.valor || 0), 0),
    })),
    primeiro_acesso: primeiro,
    ultimo_acesso: ultimo,
    dias_ativos: dias.size,
    linha: montarLinha({ email, presencas: minhasPres, entregas, tarefas, atividades: minhasAt }),
  };
}

function montarLinha({ email, presencas, entregas, tarefas, atividades }) {
  const itens = [
    ...presencas.map((p) => ({ em: p.em, tipo: 'presenca', texto: `Presente na aula ${String(p.aula).padStart(2, '0')}${p.minutos ? ` · ${p.minutos} min` : ''}` })),
    ...entregas.filter((e) => e.email === email).map((e) => {
      const sit = situacaoTarefaAluno(tarefas.find((t) => t.aula === e.aula), e);
      const quando = sit === 'atrasada' ? 'atrasada' : 'no prazo';
      return { em: e.em, tipo: 'tarefa', texto: `Enviou a tarefa da aula ${String(e.aula).padStart(2, '0')} · ${quando}` };
    }),
    ...atividades.map((a) => ({ em: a.em, tipo: a.tipo, texto: textoAtividade(a) })),
  ];
  return itens.filter((i) => i.em && i.texto).sort((a, b) => new Date(b.em) - new Date(a.em)).slice(0, 40);
}

function textoAtividade(a) {
  const aula = a.aula ? ` · aula ${String(a.aula).padStart(2, '0')}` : '';
  const mapa = {
    visita: `Entrou na plataforma${aula}`,
    video_play: `Deu play no vídeo${aula}`,
    video_progresso: `Vídeo em ${a.valor || 0}%${aula}`,
    capitulo: `Abriu um capítulo${aula}`,
    resumo: `Abriu o resumo${aula}`,
    resumo_pdf: `Baixou o resumo em PDF${aula}`,
    material: `Abriu um material${aula}`,
    post_download: 'Baixou um post',
    post_share: 'Compartilhou um post',
    post_zip: 'Baixou todos os posts',
  };
  return mapa[a.tipo] || null;
}

export function montarEngajamento({ alunos, aulas, presencas, entregas, tarefas, atividades, now = new Date() }) {
  const lista = alunos.map((aluno) => calcularAluno({ aluno, aulas, presencas, entregas, tarefas, atividades, now }))
    .sort((a, b) => b.score - a.score || a.nome.localeCompare(b.nome, 'pt'));
  const feitas = aulas.filter((a) => aulaAconteceu(a, now));
  const comConta = lista.filter((a) => a.tem_conta);
  const ativos = comConta.filter((a) => a.ultimo_acesso && (now - new Date(a.ultimo_acesso)) / 86400000 <= 14);
  const presencaMedia = feitas.length && lista.length
    ? Math.round(lista.reduce((s, a) => s + (a.presenca.filter((p) => p.presente).length / feitas.length), 0) / lista.length * 100)
    : 0;
  const ultima = feitas[feitas.length - 1];
  const entregaram = ultima ? lista.filter((a) => a.tarefas.some((t) => t.aula === ultima.numero && t.situacao !== 'pendente')).length : 0;
  return {
    alunos: lista,
    feitas: feitas.map((a) => a.numero),
    kpis: {
      ativos: ativos.length,
      total: lista.length,
      presencaMedia,
      tarefasEntregues: entregaram,
      tarefasBase: lista.length,
      aulaTarefa: ultima?.numero || null,
      nunca: lista.filter((a) => a.status === 'nunca').length,
    },
  };
}

export function parseDuracao(valor) {
  const s = String(valor || '').trim().toLowerCase();
  if (!s) return null;
  const relogio = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (relogio) {
    const h = Number(relogio[1]);
    const m = Number(relogio[2]);
    const sec = Number(relogio[3] || 0);
    return relogio[3] ? h * 60 + m + (sec >= 30 ? 1 : 0) : h * 60 + m;
  }
  let min = 0;
  const h = s.match(/(\d+)\s*h/);
  const m = s.match(/(\d+)\s*m/);
  if (h) min += Number(h[1]) * 60;
  if (m) min += Number(m[1]);
  if (h || m) return min;
  const n = Number(s.replace(',', '.'));
  return Number.isFinite(n) ? Math.round(n) : null;
}

export function parseCsvMeet(texto) {
  const linhas = String(texto || '').replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (!linhas.length) return [];
  const delim = (linhas[0].match(/;/g) || []).length > (linhas[0].match(/,/g) || []).length ? ';' : ',';
  const celulas = (linha) => {
    const out = [];
    let cur = '';
    let aspas = false;
    for (const ch of linha) {
      if (ch === '"') { aspas = !aspas; continue; }
      if (ch === delim && !aspas) { out.push(cur.trim()); cur = ''; continue; }
      cur += ch;
    }
    out.push(cur.trim());
    return out;
  };
  const header = celulas(linhas[0]).map((h) => normNome(h).replace(/[^a-z ]/g, '').trim());
  const idx = (nomes) => header.findIndex((h) => nomes.includes(h));
  const iNome = idx(['nome', 'name', 'nome completo']);
  const iEmail = idx(['email', 'e mail', 'e-mail']);
  const iDur = idx(['duracao', 'duration', 'tempo']);
  return linhas.slice(1).map((linha) => {
    const c = celulas(linha);
    return { nome: iNome >= 0 ? c[iNome] : '', email: (iEmail >= 0 ? c[iEmail] : '').toLowerCase(), minutos: parseDuracao(iDur >= 0 ? c[iDur] : '') };
  }).filter((r) => r.email || r.nome);
}

export function casarParticipantes(linhas, alunos) {
  const porEmail = new Map(alunos.map((a) => [a.email, a]));
  const porNome = new Map();
  for (const a of alunos) {
    const n = normNome(a.nome);
    if (!n) continue;
    if (porNome.has(n)) porNome.set(n, null);
    else porNome.set(n, a);
  }
  return linhas.map((linha) => {
    const porE = linha.email && porEmail.get(linha.email);
    if (porE) return { ...linha, email: porE.email, aluno: porE.nome || porE.email, casado: 'email' };
    const porN = linha.nome ? porNome.get(normNome(linha.nome)) : undefined;
    if (porN) return { ...linha, email: porN.email, aluno: porN.nome || porN.email, casado: 'nome' };
    return { ...linha, aluno: null, casado: null };
  });
}
