export const RESUMO_VISUAL = {
  1: {
    alt: 'Resumo visual da aula 1: Descobrir o problema certo.',
    pdf: '/resumos/aula-1/aula-1-resumo-visual-a3.pdf',
    png: '/resumos/aula-1/aula-1-resumo-visual-a3.png',
    preview: '/resumos/aula-1/aula-1-resumo-visual-a3-preview.png',
    celular: '/resumos/aula-1/aula-1-resumo-visual-celular.png',
    materialId: '90b4d776-691d-4353-aca1-25448823f073',
  },
  2: {
    alt: 'Resumo visual da aula 2: Priorizar e desenhar o MVP.',
    pdf: '/resumos/aula-2/aula-2-resumo-visual-a3.pdf',
    png: '/resumos/aula-2/aula-2-resumo-visual-a3.png',
    preview: '/resumos/aula-2/aula-2-resumo-visual-a3-preview.png',
    celular: '/resumos/aula-2/aula-2-resumo-visual-celular.png',
  },
};

// Tarefa da aula 2 em PDF desenhado (o guia /tarefa/2 mostra as paginas).
export const TAREFA_PDF = {
  2: {
    pdf: '/materiais/aula-2/tarefa-aula-2.pdf',
    paginas: [1, 2, 3, 4, 5].map((i) => '/materiais/aula-2/paginas/pagina-' + i + '.png'),
  },
};

export function tarefaPdf(aula) {
  return TAREFA_PDF[Number(aula)] || null;
}

export function resumoVisual(aula) {
  return RESUMO_VISUAL[Number(aula)] || null;
}

export function apontarResumoVisual(itens) {
  const visual = RESUMO_VISUAL[1];
  const lista = (itens || []).map((item) => (
    item.id === visual.materialId ? { ...item, url: '/resumo/1', meta: item.meta || 'PDF · A3' } : item
  ));
  if (!lista.some((item) => item.id === visual.materialId || item.url === '/resumo/1')) {
    lista.unshift({
      id: visual.materialId,
      tipo: 'tutorial',
      titulo: 'Resumo visual · Aula 01',
      descricao: 'O mapa da aula, em uma página.',
      aula: 1,
      url: '/resumo/1',
      meta: 'PDF · A3',
      destaque: false,
    });
  }
  return lista;
}
