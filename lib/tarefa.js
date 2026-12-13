export function passosDaTarefa(tarefa) {
  const passos = tarefa?.guia?.passos;
  if (Array.isArray(passos)) {
    const titulos = passos.map((p) => (typeof p === 'string' ? p : p?.titulo)).map((t) => (typeof t === 'string' ? t.trim() : '')).filter(Boolean);
    if (titulos.length) return titulos.slice(0, 4);
  }
  const texto = (tarefa?.descricao || '').trim();
  if (!texto) return [];
  const linhas = texto.split(/\n+/).map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim()).filter(Boolean);
  return linhas.length > 1 ? linhas.slice(0, 4) : [];
}

export function resumoTarefa(tarefa) {
  if (passosDaTarefa(tarefa).length) return '';
  const texto = (tarefa?.descricao || '').trim();
  return texto;
}

// pendente: ainda não enviou, dentro do prazo
// entregue: enviou e ainda dá para alterar
// atrasada: prazo passou e não há envio
// fechada: prazo passou e já existe envio (não altera mais)
export const AVISOS_ENTREGA = {
  'ok=entrega': ['ok', 'Entrega enviada. O Edu vê no painel.'],
  'erro=entrega': ['err', 'Não foi possível enviar. A aula já está liberada?'],
  'erro=link': ['err', 'Cole um link válido, começando com https://'],
  'erro=prazo': ['err', 'O prazo encerrou. Esta entrega não pode mais ser alterada.'],
};

export function avisoEntrega(sp) {
  const key = Object.keys(AVISOS_ENTREGA).find((k) => {
    const [a, b] = k.split('=');
    return sp?.[a] === b;
  });
  return key ? AVISOS_ENTREGA[key] : null;
}

export function situacaoTarefa({ entrega, prazo, now = new Date() } = {}) {
  const fim = prazo ? new Date(prazo).getTime() : null;
  const temPrazo = Number.isFinite(fim);
  const atrasado = temPrazo && now.getTime() > fim;
  const enviadaTarde = Boolean(entrega) && atrasado && new Date(entrega.criado_em).getTime() > fim;
  if (!entrega && atrasado) return { estado: 'atrasada', editar: true, enviadaTarde: false };
  if (entrega && atrasado) return { estado: 'fechada', editar: false, enviadaTarde };
  if (entrega) return { estado: 'entregue', editar: true, enviadaTarde: false };
  return { estado: 'pendente', editar: true, enviadaTarde: false };
}
