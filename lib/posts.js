// Frases para o aluno postar. Cada aula é um grupo; o arquivo fica em
// public/posts/aula-<numero>/<arquivo> e só abre com a sessão do aluno.
// O cartaz (feed e story, e a miniatura do grid) não leva rótulo de série
// nem de número da aula no topo. O #T4 fica no canto. Não recolocar esse texto
// na arte, no alt, nem numa camada por cima da imagem.
export const MARCA = '@eduardoleeurven';

export const GRUPOS_POSTS = [
  {
    aula: 1,
    posts: [
      { feed: 'post-01.png', story: 'story-01.png', alt: 'Ideia não vale nada. Ideia não validada é só uma ideia.' },
      { feed: 'post-02.png', story: 'story-02.png', alt: 'Apaixone-se pelo problema, não pela solução.' },
      { feed: 'post-03.png', story: 'story-03.png', alt: 'Desejo compra. Problema usa. O problema fala muito mais sobre produto do que o desejo.' },
      { feed: 'post-04.png', story: 'story-04.png', alt: 'O que a gente constrói virou commodity.' },
      { feed: 'post-05.png', story: 'story-05.png', alt: 'Software dá pra copiar. O jeito de fazer, não.' },
      { feed: 'post-06.png', story: 'story-06.png', alt: 'Um investidor me disse: valida com o teu dinheiro e traciona com o meu.' },
      { feed: 'post-07.png', story: 'story-07.png', alt: 'Tem diferença entre usar porque precisa e usar porque é obrigado.' },
      { feed: 'post-08.png', story: 'story-08.png', alt: 'Quanto mais expertise você tem sobre um assunto, melhor você usa IA.' },
      { feed: 'post-09.png', story: 'story-09.png', alt: 'Gastem tempo na estratégia. Execução é uma barbada.' },
      { feed: 'post-10.png', story: 'story-10.png', alt: 'Lindo é um adjetivo muito raso quando se trata de produto.' },
      { feed: 'post-11.png', story: 'story-11.png', alt: 'A resposta não tá na tua cabeça, nem no GPT. Tá na rotina de quem tem o problema.' },
      { feed: 'post-12.png', story: 'story-12.png', alt: 'Quanto mais subnichado o produto, mais a gente encontra quem quer comprar e tem aquela dor.' },
    ],
  },
  {
    aula: 2,
    posts: [
      { feed: 'post-01.png', story: 'story-01.png', alt: 'Pensar antes de construir antecipa problemas e nos traz lucro no futuro.' },
      { feed: 'post-02.png', story: 'story-02.png', alt: 'Por mais que a gente esteja construindo com IA, o produto é para o ser humano. E o comportamento do ser humano não mudou.' },
      { feed: 'post-03.png', story: 'story-03.png', alt: 'MVP é construir o teu produto da forma menor possível útil. Se ele não resolve nada, não é um MVP.' },
      { feed: 'post-04.png', story: 'story-04.png', alt: 'Existe o que vocês querem e existe o que o usuário quer. Quem vai pagar a conta? O usuário.' },
      { feed: 'post-05.png', story: 'story-05.png', alt: 'A melhor forma de validar um fluxo automatizado é fazer ele manualmente primeiro.' },
      { feed: 'post-06.png', story: 'story-06.png', alt: 'Qualquer coisa que a gente vai construir dentro do produto precisa passar por um teste de utilidade.' },
      { feed: 'post-07.png', story: 'story-07.png', alt: 'O prompt inicial é extremamente importante para que o produto de vocês nasça organizado.' },
      { feed: 'post-08.png', story: 'story-08.png', alt: '80% do projeto sai da nossa cabeça. A IA é um braço operacional.' },
      { feed: 'post-09.png', story: 'story-09.png', alt: 'Se você não tem vergonha da primeira versão do seu produto, você não lançou um MVP.' },
      { feed: 'post-10.png', story: 'story-10.png', alt: 'Não precisa ser bonito. Precisa ser funcional e resolver uma dor.' },
    ],
  },
];

export function postsDaAula(numero) {
  return GRUPOS_POSTS.find((g) => g.aula === Number(numero)) || null;
}

export function formatoPost(valor) {
  return valor === 'stories' ? 'stories' : 'feed';
}

export function arquivoNoFormato(post, formato) {
  return formatoPost(formato) === 'stories' ? `stories/${post.story}` : post.feed;
}

export function urlDoPost(aula, arquivo) {
  return `/posts/aula-${aula}/${arquivo}`;
}

export function urlMiniatura(aula, arquivo) {
  const nome = arquivo.split('/').pop().replace(/\.png$/, '.jpg');
  return `/posts/aula-${aula}/thumbs/${nome}`;
}
