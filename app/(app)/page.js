import Link from 'next/link';
import Selo from '@/components/Selo';
import Icon from '@/components/Icon';
import TopBar from '@/components/TopBar';
import TarefaEntrega, { CartaoPasso } from '@/components/TarefaEntrega';
import { exigirAluno, getAulas, aulaAtual } from '@/lib/data';
import { statusAula, faltam, diaCurto, hora, dataLonga, pad } from '@/lib/format';
import { avisoEntrega } from '@/lib/tarefa';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Início' };

const TIPO = {
  skill: { icon: 'puzzle', bg: 'rgba(203,2,105,.08)', c: '#CB0269', nome: 'Skill' },
  tutorial: { icon: 'file', bg: 'rgba(134,160,255,.16)', c: '#2F4FC8', nome: 'Tutorial' },
  modelo: { icon: 'grid', bg: 'rgba(8,22,81,.06)', c: '#081651', nome: 'Modelo' },
  video: { icon: 'play', bg: 'rgba(255,200,92,.2)', c: '#8A5A00', nome: 'Vídeo' },
};

export default async function Inicio({ searchParams }) {
  const sp = await searchParams;
  const aviso = avisoEntrega(sp);
  const { supabase, aluno, user } = await exigirAluno();
  const aulas = await getAulas();
  const now = new Date();
  const atual = aulaAtual(aulas, now);
  const st = atual ? statusAula(atual, now) : null;
  const falta = atual ? faltam(atual, now) : null;
  const proximas = aulas.filter((a) => a.numero > (atual?.numero || 0));

  const [{ data: projeto }, { data: materiais }, { data: entregas }, { data: tarefa }] = await Promise.all([
    supabase.from('am_projetos').select('nome').maybeSingle(),
    supabase.from('am_materiais').select('id,tipo,titulo,meta,aula').order('criado_em', { ascending: false }).limit(3),
    supabase.from('am_entregas').select('id, aula, link, comentario, criado_em').order('criado_em', { ascending: false }),
    atual ? supabase.from('am_tarefas').select('titulo, descricao, prazo, guia').eq('aula', atual.numero).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const entregaAtual = (entregas || []).find((e) => e.aula === atual?.numero) || null;
  const feitas = new Set((entregas || []).map((e) => e.aula)).size;
  const pct = Math.round((feitas / 4) * 100);
  const nome = (aluno.nome || user.user_metadata?.nome || '').split(' ')[0];

  const saudacao = st === 'ao-vivo' ? 'Estamos ao vivo.' : st === 'hoje' ? 'Hoje tem aula.' : 'Bora construir.';
  const chip = {
    'ao-vivo': 'Ao vivo agora',
    hoje: `Disponível · ao vivo ${diaCurto(atual?.inicio)}, ${hora(atual?.inicio)}`,
    gravada: 'Gravação e resumo disponíveis',
  }[st] || '';

  return (
    <>
      <TopBar kicker={dataLonga(now)}>
        Olá{nome ? `, ${nome}` : ''}. <em>{saudacao}</em>
      </TopBar>

      {atual ? (
        <section aria-label="Aula disponível" className="navy" style={{ borderRadius: 30, padding: 40, display: 'flex', flexWrap: 'wrap', gap: 32, alignItems: 'stretch' }}>
          <Selo size={400} color="#FAFAF7" dot="#FF5AA8" className="watermark" style={{ position: 'absolute', right: -90, top: -90, opacity: 0.09 }} />
          <div style={{ position: 'relative', flex: '999 1 420px', minWidth: 0, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: 18 }}>
            <span className="chip glass-dark" style={{ alignSelf: 'flex-start', height: 30, padding: '0 12px', fontWeight: 600, color: '#FAFAF7' }}>
              <span style={{ width: 8, height: 8, borderRadius: 999, background: '#FF5AA8', boxShadow: '0 0 0 4px rgba(255,90,168,.25)' }} />
              {chip}
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span className="kicker" style={{ color: 'var(--pink-soft)' }}>Aula {pad(atual.numero)} de {pad(aulas.length)}</span>
              <h2 style={{ margin: 0, fontSize: 34, fontWeight: 600, lineHeight: 1.12, letterSpacing: '-.015em', maxWidth: 640 }}>{atual.titulo}</h2>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, fontSize: 13.5, color: 'rgba(250,250,247,.75)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}><Icon name="clock" size={16} color="#FF8DC3" />{Math.round(atual.duracao_min / 60 * 10) / 10 === 1.5 ? '1h30' : `${atual.duracao_min} min`} ao vivo</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}><Icon name="video" size={16} color="#FF8DC3" />Google Meet</span>
              {atual.entrega ? <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}><Icon name="target" size={16} color="#FF8DC3" />Entrega: {atual.entrega.toLowerCase()}</span> : null}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 6 }}>
              {st !== 'gravada' && atual.meet_url ? (
                <a href={atual.meet_url} target="_blank" rel="noreferrer" className="btn btn-primary btn-lg"><Icon name="video" size={19} color="#fff" stroke={1.8} />Entrar na aula ao vivo</a>
              ) : (
                <Link href={`/aulas/${atual.numero}`} className="btn btn-primary btn-lg"><Icon name="play" size={19} color="#fff" stroke={1.8} />{st === 'gravada' ? 'Assistir e ler o resumo' : 'Abrir a aula'}</Link>
              )}
              {st !== 'gravada' && atual.meet_url ? (
                <Link href={`/aulas/${atual.numero}`} className="btn btn-lg btn-ghost-dark glass-dark">Abrir a aula <Icon name="arrow" size={17} color="#FAFAF7" /></Link>
              ) : null}
            </div>
          </div>
          {falta || st === 'ao-vivo' || !tarefa ? (
            <div className="glass-dark" style={{ position: 'relative', flex: '1 1 220px', borderRadius: 22, padding: 22, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
              {falta ? (
                <>
                  <span className="kicker" style={{ fontSize: 10, color: 'rgba(250,250,247,.6)' }}>Começa em</span>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap' }}>
                    {falta.d > 0 ? (<><span className="serif" style={{ fontSize: 56, lineHeight: 1 }}>{falta.d}</span><span style={{ fontSize: 13, color: 'rgba(250,250,247,.6)' }}>{falta.d === 1 ? 'dia' : 'dias'}</span></>) : null}
                    <span className="serif" style={{ fontSize: 56, lineHeight: 1 }}>{falta.h}</span><span style={{ fontSize: 13, color: 'rgba(250,250,247,.6)' }}>h</span>
                    {falta.d === 0 ? (<><span className="serif" style={{ fontSize: 56, lineHeight: 1 }}>{pad(falta.m)}</span><span style={{ fontSize: 13, color: 'rgba(250,250,247,.6)' }}>min</span></>) : null}
                  </div>
                </>
              ) : (
                <>
                  <span className="kicker" style={{ fontSize: 10, color: 'rgba(250,250,247,.6)' }}>{st === 'ao-vivo' ? 'Acontecendo agora' : 'Próximo passo'}</span>
                  <p className="serif" style={{ margin: 0, fontSize: 24, lineHeight: 1.3 }}>{st === 'ao-vivo' ? 'Entre na sala e traga suas dúvidas.' : 'A tarefa desta aula aparece aqui assim que for publicada.'}</p>
                </>
              )}
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}><Icon name="calendar" size={16} color="#FF8DC3" />Aula {diaCurto(atual.inicio)} · {hora(atual.inicio)}</span>
            </div>
          ) : (
            <CartaoPasso tarefa={tarefa} entrega={entregaAtual} href="#tarefa" />
          )}
        </section>
      ) : null}

      {tarefa ? <TarefaEntrega aula={atual.numero} tarefa={tarefa} entrega={entregaAtual} retorno="inicio" aviso={aviso} /> : null}

      {proximas.length ? (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h2 className="section-title">Próximas aulas</h2>
            <span className="muted" style={{ fontSize: 13 }}>Cada aula libera no dia do encontro</span>
          </div>
          <div className="grid-auto">
            {proximas.map((a) => (
              <article key={a.numero} className="locked-card glass" aria-label={`Aula ${a.numero}, bloqueada`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="kicker">Aula {pad(a.numero)}</span>
                  <span style={{ width: 34, height: 34, borderRadius: 999, background: 'rgba(8,22,81,.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--soft)' }}><Icon name="lock" size={16} /></span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <strong style={{ fontSize: 17, lineHeight: 1.3, color: 'rgba(8,22,81,.72)' }}>{a.titulo_curto}</strong>
                  {a.entrega ? <span className="muted" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}><Icon name={a.icone || 'target'} size={15} />{a.entrega}</span> : null}
                </div>
                <span className="chip chip-soft" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}><Icon name="calendar" size={14} />Libera {diaCurto(a.inicio)}</span>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <div className="row">
        <section className="card" style={{ flex: '1 1 360px', borderRadius: 24, padding: 26, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
              <span className="kicker">Meu projeto</span>
              <span className="serif" style={{ fontSize: 24, fontStyle: 'italic' }}>{projeto?.nome || 'Dê um nome ao seu software'}</span>
            </div>
            <Link href="/meu-espaco" aria-label="Abrir meu projeto" className="icon-btn" style={{ background: 'rgba(8,22,81,.05)', width: 40, height: 40, borderRadius: 12 }}><Icon name="arrow" size={18} /></Link>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {[['target', 'Problema'], ['layers', 'MVP'], ['code', 'Versão 1'], ['rocket', 'No ar']].map(([ic, lab], i) => {
              const now_ = i + 1 === (atual?.numero || 1);
              const done = i < feitas;
              return (
                <div key={lab} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flex: 1 }}>
                  <span className="tile" style={now_ ? { background: 'var(--grad-btn)', color: '#fff', boxShadow: '0 8px 18px -8px rgba(203,2,105,.7)' } : done ? { background: 'rgba(63,207,142,.15)', color: '#0d6b43' } : { background: 'rgba(8,22,81,.05)', color: 'var(--soft)' }}>
                    <Icon name={done && !now_ ? 'check' : ic} size={20} />
                  </span>
                  <span style={{ fontSize: 12.5, fontWeight: now_ ? 600 : 500, color: now_ ? 'var(--navy)' : 'var(--soft)' }}>{lab}</span>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="progress" style={{ flex: 1 }}><span style={{ width: `${Math.max(pct, 4)}%` }} /></div>
            <span className="mono muted" style={{ fontSize: 11 }}>{pct}%</span>
          </div>
        </section>

        <section className="card" style={{ flex: '1 1 360px', borderRadius: 24, padding: 26, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <span className="kicker">Novo na biblioteca</span>
            <Link href="/biblioteca" style={{ fontSize: 13, fontWeight: 500, textDecoration: 'none' }}>Ver tudo</Link>
          </div>
          <Link href="/posts" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 10, margin: '0 -10px', borderRadius: 14, textDecoration: 'none', color: 'var(--navy)', background: 'rgba(203,2,105,.06)' }}>
            <span className="tile" style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(203,2,105,.1)', color: '#CB0269' }}><Icon name="share" size={19} /></span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <strong style={{ fontSize: 14 }}>Posta e marca :)</strong>
              <span className="muted" style={{ fontSize: 12.5 }}>Frases da Aula 01 · story e feed</span>
            </span>
            <span className="muted" style={{ marginLeft: 'auto' }}><Icon name="arrow" size={16} /></span>
          </Link>
          {materiais?.length ? materiais.map((m) => {
            const t = TIPO[m.tipo] || TIPO.tutorial;
            return (
              <Link key={m.id} href="/biblioteca" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 10, margin: '0 -10px', borderRadius: 14, textDecoration: 'none', color: 'var(--navy)' }}>
                <span className="tile" style={{ width: 42, height: 42, borderRadius: 12, background: t.bg, color: t.c }}><Icon name={t.icon} size={19} /></span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                  <strong style={{ fontSize: 14 }}>{m.titulo}</strong>
                  <span className="muted" style={{ fontSize: 12.5 }}>{t.nome}{m.aula ? ` · Aula ${pad(m.aula)}` : ''}{m.meta ? ` · ${m.meta}` : ''}</span>
                </span>
                <span className="muted" style={{ marginLeft: 'auto' }}><Icon name="arrow" size={16} /></span>
              </Link>
            );
          }) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0' }}>
              <span className="tile" style={{ background: 'rgba(203,2,105,.08)', color: '#CB0269' }}><Icon name="puzzle" size={20} /></span>
              <span className="muted" style={{ fontSize: 14, lineHeight: 1.5 }}>Os materiais, skills e tutoriais aparecem aqui assim que forem publicados.</span>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
