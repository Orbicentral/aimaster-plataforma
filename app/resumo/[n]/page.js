import { notFound } from 'next/navigation';
import Selo, { Wordmark } from '@/components/Selo';
import Link from 'next/link';
import Icon from '@/components/Icon';
import ResumoView from '@/components/ResumoView';
import PrintButton from '@/components/PrintButton';
import ResumoVisual from '@/components/ResumoVisual';
import { ClarityIdentidade } from '@/components/Clarity';
import { exigirAluno, getAulas } from '@/lib/data';
import { dataCurta, diaCurto, hora, pad } from '@/lib/format';
import { resumoVisual } from '@/lib/resumos';
import { idPublico } from '@/lib/idPublico';

export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }) {
  const { n } = await params;
  return { title: `Resumo da Aula ${pad(n)}` };
}

export default async function ResumoPDF({ params }) {
  const { n } = await params;
  const num = parseInt(n, 10);
  const { supabase, user, aluno } = await exigirAluno();
  const aulas = await getAulas();
  const aula = aulas.find((a) => a.numero === num);
  if (!aula) notFound();
  const visual = resumoVisual(num);
  if (visual) {
    return (
      <>
        <ClarityIdentidade id={idPublico(user.id)} papel={aluno.papel} turma={aluno.turma} />
        <ResumoVisual aula={num} visual={visual} />
      </>
    );
  }
  const [{ data: resumo }, { data: tarefa }] = await Promise.all([
    supabase.from('am_resumos').select('conteudo').eq('aula', num).maybeSingle(),
    supabase.from('am_tarefas').select('titulo, prazo').eq('aula', num).maybeSingle(),
  ]);
  if (!resumo) notFound();
  const prox = aulas.find((a) => a.numero === num + 1);

  return (
    <div className="pdf-wrap">
      <style>{`
        @page { size: A4; margin: 0; }
        .pdf-wrap { padding: 32px 16px 64px; display: flex; flex-direction: column; align-items: center; gap: 20px; max-width: 100%; box-sizing: border-box; }
        .pdf, .no-print { width: min(210mm, 100%); max-width: 100%; box-sizing: border-box; }
        .pdf { min-height: 297mm; background: radial-gradient(520px 360px at 100% 100%, rgba(255,90,168,.1), transparent 62%), radial-gradient(520px 360px at 0% 60%, rgba(134,160,255,.12), transparent 62%), #FAFAF7; box-shadow: 0 30px 80px -40px rgba(8,22,81,.4); border-radius: 6px; overflow: hidden; display: flex; flex-direction: column; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        @media print { .pdf-wrap { padding: 0; } .pdf { box-shadow: none; border-radius: 0; } body { background: #FAFAF7 !important; } }
      `}</style>
      <div className="no-print" style={{ width: '100%', maxWidth: '210mm', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Link href={`/aulas/${num}`} className="btn btn-ghost"><Icon name="arrow" size={16} style={{ transform: 'rotate(180deg)' }} />Voltar para a aula</Link>
        <PrintButton aula={num} />
      </div>
      <article className="pdf">
        <header className="navy" style={{ margin: '18px 18px 0', borderRadius: 26, padding: '34px 38px', display: 'flex', flexDirection: 'column', gap: 26, boxShadow: 'none' }}>
          <Selo size={300} color="#FAFAF7" dot="#FF5AA8" className="watermark" style={{ position: 'absolute', right: -70, top: -70, opacity: 0.14 }} />
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Wordmark size={22} />
            <span className="kicker" style={{ fontSize: 10, color: 'rgba(250,250,247,.65)' }}>Resumo · Turma #4</span>
          </div>
          <div style={{ position: 'relative', display: 'flex', gap: 24, alignItems: 'flex-end' }}>
            <span className="serif" style={{ fontSize: 104, lineHeight: 0.8, background: 'linear-gradient(180deg,#FF8DC3,#CB0269)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{pad(num)}</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 4 }}>
              <span className="kicker" style={{ fontSize: 10, color: 'var(--pink-soft)' }}>{dataCurta(aula.inicio)} · 1h30</span>
              <h1 style={{ margin: 0, fontSize: 25, fontWeight: 600, lineHeight: 1.2, letterSpacing: '-.01em' }}>{aula.titulo}</h1>
            </div>
          </div>
        </header>
        <div style={{ padding: '30px 46px 8px', flex: 1 }}>
          <ResumoView r={resumo.conteudo} />
          {tarefa ? (
            <div style={{ marginTop: 24, borderRadius: 18, padding: 20, display: 'flex', flexDirection: 'column', gap: 8, background: 'var(--grad-btn)', color: '#fff' }}>
              <span className="kicker" style={{ fontSize: 10, color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="target" size={13} color="#fff" />{tarefa.prazo ? `Tarefa até ${diaCurto(tarefa.prazo)}` : 'Tarefa'}</span>
              <strong style={{ fontSize: 15, lineHeight: 1.45 }}>{tarefa.titulo}</strong>
            </div>
          ) : null}
        </div>
        <footer style={{ margin: '0 46px', padding: '16px 0 26px', borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Selo size={50} label="Selo AI Master" />
            {prox ? <span style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 12 }}><span className="muted">Próxima aula</span><strong>{pad(prox.numero)} · {prox.titulo_curto} · {diaCurto(prox.inicio)}, {hora(prox.inicio)}</strong></span> : <span style={{ fontSize: 12 }}><strong>Formando profissionais fluentes em IA</strong></span>}
          </div>
          <span className="kicker" style={{ fontSize: 10 }}>aimaster.orbi.design</span>
        </footer>
      </article>
    </div>
  );
}
