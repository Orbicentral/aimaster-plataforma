// Frases para o aluno postar. Cada aula é um grupo; o arquivo fica em
// public/posts/aula-<numero>/<arquivo> e só abre com a sessão do aluno.
export const MARCA = '@eduardoleeurven';

export const GRUPOS_POSTS = [
  {
    aula: 1,
    posts: [
      { arquivo: 'post-01.png', alt: 'Ideia não vale nada. Ideia não validada é só uma ideia.' },
      { arquivo: 'post-02.png', alt: 'Apaixone-se pelo problema, não pela solução.' },
      { arquivo: 'post-03.png', alt: 'Desejo compra. Problema usa. O problema fala muito mais sobre produto do que o desejo.' },
      { arquivo: 'post-04.png', alt: 'O que a gente constrói virou commodity.' },
      { arquivo: 'post-05.png', alt: 'Software dá pra copiar. O jeito de fazer, não.' },
      { arquivo: 'post-06.png', alt: 'Um investidor me disse: valida com o teu dinheiro e traciona com o meu.' },
      { arquivo: 'post-07.png', alt: 'Tem diferença entre usar porque precisa e usar porque é obrigado.' },
      { arquivo: 'post-08.png', alt: 'Quanto mais expertise você tem sobre um assunto, melhor você usa IA.' },
      { arquivo: 'post-09.png', alt: 'Gastem tempo na estratégia. Execução é uma barbada.' },
      { arquivo: 'post-10.png', alt: 'Lindo é um adjetivo muito raso quando se trata de produto.' },
      { arquivo: 'post-11.png', alt: 'A resposta não tá na tua cabeça, nem no GPT. Tá na rotina de quem tem o problema.' },
      { arquivo: 'post-12.png', alt: 'Quanto mais subnichado o produto, mais a gente encontra quem quer comprar e tem aquela dor.' },
    ],
  },
];

export function postsDaAula(numero) {
  return GRUPOS_POSTS.find((g) => g.aula === Number(numero)) || null;
}

export function urlDoPost(aula, arquivo) {
  return `/posts/aula-${aula}/${arquivo}`;
}
