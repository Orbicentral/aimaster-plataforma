// Eventos do Clarity. O script só entra em produção, quando
// NEXT_PUBLIC_CLARITY_PROJECT_ID existe. Sem o script, track não faz nada.
export const EVENTOS = {
  resumo_abrir: 'Abre o resumo visual.',
  resumo_baixar_pdf: 'Baixa o PDF do resumo.',
  resumo_baixar_imagem: 'Baixa a imagem do resumo.',
};

const recente = new Map();

export function clarityId() {
  const id = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || '';
  if (!/^[a-z0-9]+$/i.test(id)) return null;
  if (process.env.NODE_ENV !== 'production') return null;
  return id;
}

export function track(evento, props) {
  if (!EVENTOS[evento]) return false;
  const agora = Date.now();
  if (agora - (recente.get(evento) || 0) < 1500) return false;
  recente.set(evento, agora);
  const clarity = typeof window !== 'undefined' ? window.clarity : undefined;
  if (typeof clarity !== 'function') return true;
  try {
    clarity('event', evento);
    for (const [chave, valor] of Object.entries(props || {})) {
      if (valor == null) continue;
      const texto = String(valor);
      if (/@|https?:|\/\//i.test(texto)) continue;
      clarity('set', chave, texto.slice(0, 40));
    }
  } catch { /* o Clarity não pode quebrar a página */ }
  return true;
}
