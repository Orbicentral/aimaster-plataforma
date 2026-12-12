'use client';
import { useState } from 'react';
import Icon from './Icon';

const EIXOS = [
  ['Frequência', 'Acontece uma vez por ano (0) ou todo dia (5)?'],
  ['Intensidade', 'Quanto custa cada vez que acontece? Use a conta ao lado.'],
  ['Gambiarra', 'Já tentam resolver com planilha, WhatsApp, papel ou pagando alguém?'],
  ['Acesso', 'Você consegue conversar com 5 pessoas que vivem isso esta semana?'],
  ['Tamanho', 'Dá para resolver uma parte com software até 04/01?'],
];

const PROMPTS = [
  { id: 'parceiro', titulo: 'Parceiro de descoberta', quando: 'Para escolher e afinar a dor (comece por aqui)', texto: 'Você é meu parceiro de descoberta de produto. Quero entender um problema que vejo em [área ou tipo de pessoa]. Me faça uma pergunta por vez para entender quem sofre com isso, quando acontece, o que essas pessoas fazem hoje e quanto isso custa. Não sugira soluções. Depois de umas 8 perguntas, escreva o problema em uma frase. Dê uma nota de 0 a 5 para frequência, intensidade, gambiarra, acesso e tamanho. Por fim, liste as 5 perguntas que eu devo fazer em entrevistas reais.' },
  { id: 'mercado', titulo: 'Pesquisar o mercado', quando: 'Antes das conversas. Use o Claude com esforço alto e pesquisa na web ligada', texto: 'Quem já resolve [problema] para [pessoa] no Brasil? Quanto cobram? O que os clientes reclamam nas avaliações? Traga as fontes.' },
  { id: 'persona', titulo: 'Treinar a entrevista com uma persona', quando: 'Antes da primeira conversa real', texto: 'Você é [persona], cética e ocupada. Vou te entrevistar sobre [tema]. Responda como ela responderia, sem facilitar. No final, me diga quais perguntas minhas induziram a resposta.' },
  { id: 'documento', titulo: 'De anotação a documento do problema', quando: 'Logo depois de cada conversa', texto: 'Aqui estão minhas anotações de uma entrevista: [colar]. Separe fatos, opiniões e gambiarras. Calcule a conta do problema com os números que aparecem. Preencha o documento do problema com estes 8 blocos: 1. O problema em uma frase, 2. Para quem é, 3. Quando acontece, 4. Como resolvem hoje, 5. A conta do problema, 6. O que ouvi nas entrevistas, 7. O que ainda é hipótese, 8. Nota no Radar da Dor. Não invente dados e marque o que ainda é hipótese.' },
  { id: 'prototipo', titulo: 'Protótipo em 2 minutos', quando: 'Opcional, depois do documento pronto', texto: 'Crie uma tela simples de [solução] para [pessoa], com os dados de exemplo da entrevista.' },
];

function Copiar({ texto, rotulo = 'Copiar' }) {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" className="btn btn-ghost" style={{ height: 40, padding: '0 14px', fontSize: 13.5 }}
      onClick={async () => { try { await navigator.clipboard.writeText(texto); setOk(true); setTimeout(() => setOk(false), 1800); } catch { /* noop */ } }}>
      <Icon name={ok ? 'check' : 'copy'} size={16} color="#CB0269" />{ok ? 'Copiado' : rotulo}
    </button>
  );
}

const brl = (v) => (Number.isFinite(v) ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }) : 'R$ 0');

export default function Kit() {
  const [notas, setNotas] = useState([0, 0, 0, 0, 0]);
  const soma = notas.reduce((a, b) => a + b, 0);
  const zerado = notas.some((n) => n === 0) && soma > 0;
  const veredito = soma >= 20 ? ['Siga em frente', 'O problema está pronto para as entrevistas.', 'rgba(63,207,142,.16)', '#0d6b43'] : soma >= 14 ? ['Refine', 'Volte para a escada e deixe o problema mais específico.', 'rgba(255,200,92,.22)', '#8A5A00'] : ['Troque', 'Esse problema não sustenta um produto agora.', 'rgba(255,90,168,.14)', '#9b0050'];

  const [c, setC] = useState({ horas: 4, valor: 50, pessoas: 1, resolve: 70 });
  const mes = c.horas * 4 * c.valor * c.pessoas;
  const entregue = mes * (c.resolve / 100);

  const [f, setF] = useState({ pessoa: '', tarefa: '', causa: '', alternativa: '', custo: '' });
  const frase = `${f.pessoa || '[Pessoa]'} tem dificuldade de ${f.tarefa || '[tarefa]'} porque ${f.causa || '[causa]'}. Hoje ela ${f.alternativa || '[alternativa atual]'}, o que custa ${f.custo || '[tempo, dinheiro ou risco]'}.`;

  const card = { borderRadius: 24, padding: 24, background: '#fff', border: '1px solid rgba(8,22,81,.07)', display: 'flex', flexDirection: 'column', gap: 14 };
  const num = (k, min, max, step = 1) => (
    <input className="input" type="number" inputMode="decimal" min={min} max={max} step={step} value={c[k]} onChange={(e) => setC({ ...c, [k]: Math.max(min, Math.min(max, parseFloat(e.target.value) || 0)) })} style={{ height: 46, fontSize: 15, paddingLeft: 14 }} />
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>
        <section id="radar" style={card}>
          <span className="kicker pink">Calculadora · Radar da Dor</span>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>Dê uma nota de 0 a 5 em cada eixo.</p>
          {EIXOS.map(([nome, perg], i) => (
            <div key={nome} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><strong style={{ fontSize: 14.5 }}>{nome}</strong><span className="mono" style={{ fontSize: 13, color: 'var(--magenta)' }}>{notas[i]}/5</span></div>
              <span className="muted" style={{ fontSize: 12.5, lineHeight: 1.4 }}>{perg}</span>
              <div role="radiogroup" aria-label={nome} style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 5 }}>
                {[0, 1, 2, 3, 4, 5].map((v) => (
                  <button key={v} type="button" role="radio" aria-checked={notas[i] === v} onClick={() => setNotas(notas.map((x, j) => (j === i ? v : x)))}
                    style={{ height: 34, borderRadius: 10, border: '1px solid rgba(8,22,81,.12)', background: notas[i] === v ? 'var(--navy)' : '#fff', color: notas[i] === v ? '#fff' : 'var(--navy)', fontWeight: 600, cursor: 'pointer' }}>{v}</button>
                ))}
              </div>
            </div>
          ))}
          <div style={{ borderRadius: 16, padding: 16, background: veredito[2], color: veredito[3], display: 'flex', alignItems: 'center', gap: 14 }}>
            <span className="serif" style={{ fontSize: 40, lineHeight: 1 }}>{soma}<span style={{ fontSize: 18 }}>/25</span></span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><strong style={{ fontSize: 16 }}>{veredito[0]}</strong><span style={{ fontSize: 13, lineHeight: 1.4 }}>{veredito[1]}{zerado ? ' Atenção: tem eixo zerado, é ali que o problema quebra.' : ''}</span></span>
          </div>
        </section>

        <section id="conta" style={card}>
          <span className="kicker pink">Calculadora · Conta do problema</span>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>Quanto esse problema custa por mês, de verdade?</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label className="field">Horas perdidas por semana{num('horas', 0, 200, 0.5)}</label>
            <label className="field">Valor da hora (R$){num('valor', 0, 10000)}</label>
            <label className="field">Pessoas com o problema{num('pessoas', 1, 100000)}</label>
            <label className="field">Quanto você resolve (%){num('resolve', 0, 100, 5)}</label>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14.5 }}><span>Custo do problema por mês</span><strong className="mono">{brl(mes)}</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14.5 }}><span>Valor que a solução entrega</span><strong className="mono" style={{ color: 'var(--magenta)' }}>{brl(entregue)}</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14.5 }}><span>Por ano</span><strong className="mono">{brl(entregue * 12)}</strong></div>
          </div>
          <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>Exemplo da aula: 4 h por semana a R$ 50 dá R$ 800 por mês (4 semanas). Some também o dinheiro que vaza (cliente que falta, venda perdida), o risco e o desgaste. Se o custo é muito baixo, o problema não sustenta um produto.</p>
        </section>
      </div>

      <section id="frase" style={card}>
        <span className="kicker pink">O problema em uma frase</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
          {[['pessoa', 'Pessoa', 'Ex.: a dona de salão'], ['tarefa', 'Tarefa', 'Ex.: confirmar os horários'], ['causa', 'Causa', 'Ex.: a agenda muda muito'], ['alternativa', 'O que faz hoje', 'Ex.: confirma um a um no WhatsApp'], ['custo', 'O que custa', 'Ex.: 4 horas por semana']].map(([k, l, ph]) => (
            <label key={k} className="field">{l}<input className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} placeholder={ph} style={{ height: 46, fontSize: 14.5, paddingLeft: 14 }} /></label>
          ))}
        </div>
        <p className="serif" style={{ margin: 0, fontSize: 21, lineHeight: 1.45 }}>{frase}</p>
        <div><Copiar texto={frase} rotulo="Copiar a frase" /></div>
        <span className="muted" style={{ fontSize: 13 }}>Se você não consegue escrever essa frase, ainda não sabe qual é o problema.</span>
      </section>

      <section id="prompts" style={card}>
        <span className="kicker pink">Prompts do laboratório · troque o que está entre colchetes</span>
        {PROMPTS.map((p) => (
          <div key={p.id} id={p.id} style={{ borderRadius: 18, padding: 18, background: 'rgba(8,22,81,.03)', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><strong style={{ fontSize: 15.5 }}>{p.titulo}</strong><span className="muted" style={{ fontSize: 12.5 }}>{p.quando}</span></span>
              <Copiar texto={p.texto} rotulo="Copiar prompt" />
            </div>
            <p className="mono" style={{ margin: 0, fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{p.texto}</p>
          </div>
        ))}
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18 }}>
        <section id="grill-me" style={card}>
          <span className="kicker pink">Skill para o Claude · grill-me</span>
          <strong style={{ fontSize: 16 }}>O Claude te entrevista antes de construir</strong>
          <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.55 }}>Ele faz uma pergunta por vez sobre o seu plano até não sobrar ponto cego. Para instalar: baixe o arquivo, abra o Claude em Configurações → Capacidades → Skills e envie o arquivo .zip. Depois, é só escrever &quot;me entrevista&quot; numa conversa.</p>
          <a href="/kit/grill-me.zip" download className="btn btn-primary" style={{ alignSelf: 'flex-start' }}><Icon name="download" size={18} color="#fff" />Baixar a skill</a>
        </section>
        <section id="links" style={card}>
          <span className="kicker pink">Links citados na aula</span>
          {[['Leis da UX', 'Os princípios de design que a gente viu (Jakob, Fitts, carga cognitiva).', 'https://lawsofux.com'], ['Microsoft Clarity', 'Grátis: mapas de calor, cliques e gravações de uso do seu produto.', 'https://clarity.microsoft.com'], ['The Mom Test', 'O livro que inspirou o pergunta ruim → pergunta boa.', 'https://www.momtestbook.com']].map(([t, d, u]) => (
            <a key={u} href={u} target="_blank" rel="noreferrer" style={{ display: 'flex', gap: 12, alignItems: 'center', textDecoration: 'none', color: 'var(--navy)', padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}><strong style={{ fontSize: 14.5 }}>{t}</strong><span className="muted" style={{ fontSize: 12.5 }}>{d}</span></span>
              <Icon name="arrow" size={16} color="#CB0269" />
            </a>
          ))}
        </section>
      </div>
    </div>
  );
}
