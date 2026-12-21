import Link from 'next/link';
import { transcricaoArquivo } from '@/lib/transcricoes';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import AulaTabs from '@/components/AulaTabs';
import Notas from '@/components/Notas';
import Player, { ListaCapitulos, Reproducao } from '@/components/Player';
import TarefaEntrega, { CartaoPasso } from '@/components/TarefaEntrega';
import { exigirAluno, getAulas } from '@/lib/data';
import { statusAula, diaCurto, hora, dataCurta, pad } from '@/lib/format';
import { avisoEntrega } from '@/lib/tarefa';
import { postsDaAula } from '@/lib/posts';
import { apontarResumoVisual, resumoVisual } from '@/lib/resumos';
import TrackLink from '@/components/TrackLink';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { n } = await params;
  return { title: `Aula ${pad(n)}` };
}

export default async function AulaPage({ params, searchParams }) {
  const { n } = await params;
  const sp = await searchParams;
  const aviso = avisoEntrega(sp);
  const num = parseInt(n, 10);
  const { supabase } = await exigirAluno();
  const aulas = await getAulas();
  const aula = aulas.find((a) => a.numero === num);
  if (!aula) notFound();
  const st = statusAula(aula);

  const nav = (
    <nav aria-label="Aulas" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      {aulas.map((a) => {
        const bloq = statusAula(a) === 'bloqueada';
        const on = a.numero === num;
        return (
          <Link key={a.numero} href={`/aulas/${a.numero}`} aria-current={on ? 'page' : undefined}
            className={on ? 'chip' : 'chip glass'}
            style={on ? { height: 36, padding: '0 14px', background: 'var(--navy)', color: '#fff', fontWeight: 600, textDecoration: 'none', fontSize: 13 } : { height: 36, padding: '0 14px', color: bloq ? 'var(--soft)' : 'var(--navy)', textDecoration: 'none', fontSize: 13 }}>
            {bloq ? <Icon name="lock" size={13} /> : null}Aula {pad(a.numero)}
          </Link>
        );
      })}
    </nav>
  );

  if (st === 'bloqueada') {
    return (
      <>
        {nav}
        <section className="glass" style={{ borderRadius: 30, padding: '64px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 16 }}>
          <span className="tile" style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(8,22,81,.05)', color: 'var(--soft)' }}><Icon name="lock" size={28} /></span>
          <span className="kicker">Aula {pad(aula.numero)} · libera {diaCurto(aula.inicio)}</span>
          <h1 style={{ margin: 0, fontSize: 30, fontWeight: 600, lineHeight: 1.2, maxWidth: 640 }}>{aula.titulo}</h1>
          <p className="muted" style={{ margin: 0, maxWidth: 520, fontSize: 15.5 }}>{aula.descricao} O conteúdo, a gravação e o resumo abrem no dia do encontro.</p>
        </section>
      </>
    );
  }

  const [{ data: conteudo }, { data: resumo }, { data: tarefa }, { data: materiais }, { data: nota }, { data: entrega }] = await Promise.all([
    supabase.from('am_aula_conteudo').select('video_youtube_id, capitulos, transcricao').eq('aula', num).maybeSingle(),
    supabase.from('am_resumos').select('conteudo, atualizado_em').eq('aula', num).maybeSingle(),
    supabase.from('am_tarefas').select('titulo, descricao, prazo, guia').eq('aula', num).maybeSingle(),
    supabase.from('am_materiais').select('id, tipo, titulo, url, meta').eq('aula', num).order('criado_em'),
    supabase.from('am_anotacoes').select('texto').eq('aula', num).maybeSingle(),
    supabase.from('am_entregas').select('id, link, comentario, criado_em').eq('aula', num).order('criado_em', { ascending: false }).limit(1),
  ]);
  let transcricao = conteudo?.transcricao || null;
  if (!transcricao) {
    transcricao = await transcricaoArquivo(num);
  }
  const capitulos = conteudo?.capitulos || [];
  const entregaAtual = entrega?.[0] || null;
  const entregue = Boolean(entregaAtual);

  return (
    <>
      {nav}
      <Reproducao>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }}>
        <div style={{ flex: '999 1 540px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <Player aula={aula.numero} videoId={conteudo?.video_youtube_id} status={st} meetUrl={aula.meet_url} inicio={`${diaCurto(aula.inicio)}, ${hora(aula.inicio)}`} />
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: '1 1 380px' }}>
              <span className="kicker pink">Aula {pad(aula.numero)} · {dataCurta(aula.inicio)}</span>
              <h1 style={{ margin: 0, fontSize: 30, fontWeight: 600, lineHeight: 1.15, letterSpacing: '-.015em' }}>{aula.titulo}</h1>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {postsDaAula(aula.numero) ? <Link href="/posts" className="btn btn-ghost"><Icon name="share" size={18} color="#CB0269" />Posta e marca :)</Link> : null}
              {resumo || resumoVisual(aula.numero) ? (
                <TrackLink evento="resumo_abrir" aula={aula.numero} href={`/resumo/${aula.numero}`} className="btn btn-primary"><Icon name="download" size={18} color="#fff" stroke={1.9} />{resumoVisual(aula.numero) ? 'Resumo visual' : 'Resumo em PDF'}</TrackLink>
              ) : null}
            </div>
          </header>
          <AulaTabs
            aula={aula.numero}
            resumo={resumo?.conteudo || null}
            transcricao={transcricao}
            tarefa={tarefa}
            materiais={aula.numero === 1 ? apontarResumoVisual(materiais || []) : (materiais || [])}
            entregue={entregue}
            abaInicial={sp?.aba === 'tarefa' ? 'tarefa' : 'resumo'}
            tarefaPainel={tarefa ? <TarefaEntrega aula={aula.numero} tarefa={tarefa} entrega={entregaAtual} retorno="aula" aviso={aviso} completo embutida /> : null}
          />
        </div>
        <aside style={{ flex: '1 1 290px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <ListaCapitulos capitulos={capitulos} aula={aula.numero} />
          {tarefa ? (
            <div className="navy" style={{ borderRadius: 26, boxShadow: 'none' }}>
              <CartaoPasso tarefa={tarefa} entrega={entregaAtual} href={`/aulas/${aula.numero}?aba=tarefa#entrega`} />
            </div>
          ) : null}
          <Notas aula={aula.numero} inicial={nota?.texto || ''} />
        </aside>
      </div>
      </Reproducao>
    </>
  );
}
