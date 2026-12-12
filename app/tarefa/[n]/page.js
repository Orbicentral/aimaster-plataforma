import { notFound } from 'next/navigation';
import Link from 'next/link';
import Selo, { Wordmark } from '@/components/Selo';
import Icon from '@/components/Icon';
import PrintButton from '@/components/PrintButton';
import { exigirAluno, getAulas } from '@/lib/data';
import { dataCurta, diaCurto, hora, pad } from '@/lib/format';

export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }) {
  const { n } = await params;
  return { title: `Tarefa da Aula ${pad(n)}` };
}

export default async function TarefaGuia({ params }) {
  const { n } = await params;
  const num = parseInt(n, 10);
  const { supabase } = await exigirAluno();
  const aulas = await getAulas();
  const aula = aulas.find((a) => a.numero === num);
  if (!aula) notFound();
  const { data: t } = await supabase.from('am_tarefas').select('titulo, descricao, prazo, guia').eq('aula', num).maybeSingle();
  if (!t) notFound();
  const g = t.guia || {};
  const prox = aulas.find((a) => a.numero === num + 1);

  return (
    <div className="pdf-wrap">
      <style>{`
        @page { size: A4; margin: 12mm 0; }
        .pdf-wrap { padding: 32px 16px 64px; display: flex; flex-direction: column; align-items: center; gap: 20px; }
        .pdf { width: 210mm; max-width: 100%; background: #FAFAF7; box-shadow: 0 30px 80px -40px rgba(8,22,81,.4); border-radius: 6px; overflow: hidden; display: flex; flex-direction: column; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .sec { break-inside: avoid; }
        @media print { .pdf-wrap { padding: 0; } .pdf { box-shadow: none; border-radius: 0; } body { background: #FAFAF7 !important; } }
        @media (max-width: 700px) { .pdf-body { padding: 22px 18px 8px !important; } .pdf-head { padding: 26px 22px !important; } }
      `}</style>
      <div className="no-print" style={{ width: '210mm', maxWidth: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Link href={`/aulas/${num}`} className="btn btn-ghost"><Icon name="arrow" size={16} style={{ transform: 'rotate(180deg)' }} />Voltar para a aula</Link>
        <PrintButton />
      </div>
      <article className="pdf">
        <header className="navy pdf-head" style={{ margin: '18px 18px 0', borderRadius: 26, padding: '34px 38px', display: 'flex', flexDirection: 'column', gap: 18, boxShadow: 'none' }}>
          <Selo size={300} color="#FAFAF7" dot="#FF5AA8" className="watermark" style={{ position: 'absolute', right: -70, top: -70, opacity: 0.14 }} />
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <Wordmark size={22} />
            <span className="kicker" style={{ fontSize: 10, color: 'rgba(250,250,247,.65)' }}>Tarefa · Aula {pad(num)} · Turma #4</span>
          </div>
          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="kicker" style={{ fontSize: 10, color: 'var(--pink-soft)' }}>Entrega até {t.prazo ? `${diaCurto(t.prazo)}, ${hora(t.prazo)}` : 'a próxima aula'}</span>
            <h1 style={{ margin: 0, fontSize: 30, fontWeight: 600, lineHeight: 1.18, letterSpacing: '-.01em' }}>{t.titulo}</h1>
            {g.objetivo ? <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.55, color: 'rgba(250,250,247,.8)', maxWidth: 560 }}>{g.objetivo}</p> : null}
          </div>
          <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
            {[['O que entregar', g.entrega], ['Quanto tempo', g.tempo], ['Onde entregar', 'Plataforma → Meu espaço → Entregar']].filter((x) => x[1]).map(([k, v]) => (
              <div key={k} className="glass-dark" style={{ borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span className="kicker" style={{ fontSize: 9.5, color: 'rgba(250,250,247,.6)' }}>{k}</span>
                <span style={{ fontSize: 13, lineHeight: 1.4 }}>{v}</span>
              </div>
            ))}
          </div>
        </header>
        <div className="pdf-body" style={{ padding: '30px 46px 8px', display: 'flex', flexDirection: 'column', gap: 26 }}>
          <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span className="kicker pink">Passo a passo</span>
            {(g.passos || []).map((p, i) => (
              <div key={i} className="sec" style={{ display: 'flex', gap: 16, borderRadius: 20, padding: 20, background: '#fff', border: '1px solid rgba(8,22,81,.07)' }}>
                <span className="serif" style={{ fontSize: 40, lineHeight: 0.9, minWidth: 44, background: 'linear-gradient(180deg,#FF8DC3,#CB0269)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{i + 1}</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'baseline' }}>
                    <strong style={{ fontSize: 18 }}>{p.titulo}</strong>
                    {p.quando ? <span className="chip" style={{ fontSize: 12, background: 'rgba(203,2,105,.08)', color: 'var(--magenta)', height: 26, padding: '0 10px' }}><Icon name="clock" size={13} />{p.quando}</span> : null}
                  </div>
                  <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {p.itens.map((it, j) => (
                      <li key={j} style={{ display: 'flex', gap: 10, fontSize: 14.5, lineHeight: 1.55 }}>
                        <span style={{ width: 16, height: 16, minWidth: 16, marginTop: 3, borderRadius: 5, border: '1.5px solid rgba(8,22,81,.3)' }} />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                  {p.dica ? <div style={{ display: 'flex', gap: 8, fontSize: 13.5, lineHeight: 1.5, borderRadius: 12, padding: '10px 12px', background: 'rgba(134,160,255,.1)' }}><Icon name="idea" size={16} color="#CB0269" /><span>{p.dica}</span></div> : null}
                </div>
              </div>
            ))}
          </section>

          <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span className="kicker pink">O modelo · os 8 blocos do documento do problema</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10 }}>
              {(g.blocos || []).map((b, i) => (
                <div key={i} className="sec" style={{ borderRadius: 16, padding: 16, background: i === 0 ? 'var(--navy)' : '#fff', color: i === 0 ? '#FAFAF7' : 'var(--navy)', border: '1px solid rgba(8,22,81,.07)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span className="mono" style={{ fontSize: 11, color: i === 0 ? '#FF8DC3' : 'var(--magenta)' }}>{String(i + 1).padStart(2, '0')}</span>
                  <strong style={{ fontSize: 15 }}>{b.titulo}</strong>
                  <span style={{ fontSize: 13, lineHeight: 1.5, opacity: 0.8 }}>{b.ajuda}</span>
                </div>
              ))}
            </div>
          </section>

          {g.criterios?.length ? (
            <section className="sec" style={{ borderRadius: 20, padding: 20, background: 'rgba(63,207,142,.08)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span className="kicker">Antes de enviar, confira</span>
              {g.criterios.map((c, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, fontSize: 14.5, lineHeight: 1.5 }}><Icon name="check" size={16} color="#0d6b43" stroke={2} /><span>{c}</span></div>
              ))}
            </section>
          ) : null}

          <section className="sec no-print" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link href={`/kit/${num}`} className="btn btn-primary"><Icon name="puzzle" size={18} color="#fff" />Abrir o kit da aula (prompts, radar e conta)</Link>
            <Link href={`/meu-espaco?aula=${num}#entregar`} className="btn btn-ghost"><Icon name="upload" size={18} />Entregar a tarefa</Link>
          </section>
        </div>
        <footer style={{ margin: '18px 46px 0', padding: '16px 0 26px', borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Selo size={50} label="Selo AI Master" />
            {prox ? <span style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 12 }}><span className="muted">Traga o documento para a próxima aula</span><strong>{pad(prox.numero)} · {prox.titulo_curto} · {diaCurto(prox.inicio)}, {hora(prox.inicio)}</strong></span> : null}
          </div>
          <span className="kicker" style={{ fontSize: 10 }}>aimaster.orbi.design</span>
        </footer>
      </article>
    </div>
  );
}
