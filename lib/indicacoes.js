export const COMISSAO = 500;
export const FUNIL_INDICACAO = 'ai-master';
export const ETAPA_INDICACAO = 'indicacao';

export function normalizarEmail(v) {
  return String(v || '').trim().toLowerCase();
}

export function normalizarWhatsapp(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.startsWith('55') && (d.length === 12 || d.length === 13)) return d;
  if (d.length === 10 || d.length === 11) return `55${d}`;
  return '';
}

export function emailValido(v) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalizarEmail(v));
}

export function validarContato(c) {
  const nome = String(c?.nome || '').trim();
  const email = normalizarEmail(c?.email);
  const whatsapp = normalizarWhatsapp(c?.whatsapp);
  if (nome.length < 2) return { ok: false, erro: 'Informe o nome de quem você está indicando.' };
  if (!emailValido(email)) return { ok: false, erro: 'Confira o e-mail da pessoa indicada.' };
  if (!whatsapp) return { ok: false, erro: 'Confira o WhatsApp com DDD.' };
  return {
    ok: true,
    contato: {
      nome: nome.slice(0, 120),
      email: email.slice(0, 200),
      whatsapp,
      observacao: String(c?.observacao || '').trim().slice(0, 500) || null,
    },
  };
}

function partirLinha(linha) {
  if (linha.includes('|')) return linha.split('|').map((p) => p.trim());
  if (linha.includes(';')) return linha.split(';').map((p) => p.trim());
  if (linha.includes('\t')) return linha.split('\t').map((p) => p.trim());
  return linha.split(',').map((p) => p.trim());
}

export function parseContatosColados(texto) {
  return String(texto || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((linha) => {
      const [nome = '', email = '', whatsapp = '', ...resto] = partirLinha(linha);
      return { nome, email, whatsapp, observacao: resto.join(' · ') };
    })
    .filter((c) => c.nome || c.email || c.whatsapp);
}

export function statusParaAluno(row) {
  if (row?.duplicada && row?.status !== 'fechada' && row?.status !== 'perdida') return 'Em revisão';
  return ({
    enviada: 'Enviada',
    em_conversa: 'Em conversa',
    fechada: 'Fechada',
    perdida: 'Não fechou',
  })[row?.status] || 'Enviada';
}

export function rotuloPagamento(row) {
  if (row?.status !== 'fechada') return null;
  if (row.pagamento_status === 'pago') {
    if (!row.pago_em) return 'Pago';
    const d = new Date(row.pago_em);
    const txt = Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
    return txt ? `Pago em ${txt}` : 'Pago';
  }
  return 'A pagar';
}

export function corpoCrmIndicacao(a) {
  const quem = [a.indicador_nome, a.indicador_email, a.indicador_turma ? `turma ${a.indicador_turma}` : null].filter(Boolean).join(' · ');
  const notas = [
    'Indicação de aluno da Formação AI Master.',
    `Quem indicou: ${quem || 'aluno da turma'}.`,
    a.observacao ? `Contexto: ${a.observacao}` : null,
    `Se fechar, comissão de R$ ${COMISSAO} para quem indicou.`,
    'Atendimento: Marina.',
  ].filter(Boolean).join(' ');
  return {
    company: a.nome,
    contact: a.nome,
    email: a.email,
    whatsapp: a.whatsapp,
    pipeline: FUNIL_INDICACAO,
    stage: ETAPA_INDICACAO,
    title: `Indicação · ${a.nome}`,
    product: 'Formação AI Master (próxima turma)',
    source: 'indicacao',
    source_detail: ['aimaster.orbi.design/indicacoes', a.indicador_nome, a.indicador_email].filter(Boolean).join(' · ').slice(0, 200),
    notes: notas.slice(0, 2000),
    temperature: 'hot',
    amount_setup: 3800,
  };
}

export function resumoAluno(lista) {
  const rows = lista || [];
  const fechadas = rows.filter((r) => r.status === 'fechada');
  return {
    total: rows.length,
    andamento: rows.filter((r) => r.status === 'enviada' || r.status === 'em_conversa' || r.duplicada).length,
    fechadas: fechadas.length,
    aReceber: fechadas.filter((r) => r.pagamento_status !== 'pago').length * COMISSAO,
    pago: fechadas.filter((r) => r.pagamento_status === 'pago').length * COMISSAO,
  };
}

export function resumoAdmin(lista) {
  const rows = lista || [];
  return {
    total: rows.length,
    crmPendentes: rows.filter((r) => r.crm_status === 'pendente' || r.crm_status === 'erro').length,
    duplicadas: rows.filter((r) => r.duplicada || r.crm_status === 'duplicado').length,
    fechadas: rows.filter((r) => r.status === 'fechada').length,
    aPagar: rows.filter((r) => r.status === 'fechada' && r.pagamento_status === 'a_pagar').length * COMISSAO,
    pago: rows.filter((r) => r.pagamento_status === 'pago').length * COMISSAO,
  };
}

export function reais(n) {
  return (Number(n) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
}
