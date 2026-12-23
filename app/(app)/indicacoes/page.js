import TopBar from '@/components/TopBar';
import Icon from '@/components/Icon';
import IndicacoesForm, { PixForm } from '@/components/IndicacoesForm';
import { exigirAluno } from '@/lib/data';
import { dataCurta } from '@/lib/format';
import { reais, resumoAluno, rotuloPagamento, statusParaAluno } from '@/lib/indicacoes';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Indicações' };

const COR = {
  Enviada: ['rgba(134,160,255,.18)', '#2b3f9e'],
  'Em conversa': ['rgba(255,200,92,.22)', '#8A5A00'],
  Fechada: ['rgba(63,207,142,.15)', '#0d6b43'],
  'Não fechou': ['rgba(8,22,81,.06)', '#5a678c'],
  'Em revisão': ['rgba(203,2,105,.1)', '#9b0050'],
};

export default async function Indicacoes() {
  const { supabase } = await exigirAluno();
  const [{ data: lista, error }, { data: pixBruto }] = await Promise.all([
    supabase.rpc('am_minhas_indicacoes'),
    supabase.rpc('am_indicacao_pix_ler'),
  ]);
  const pix = pixBruto && pixBruto !== 'null' ? pixBruto : null;
  const rows = lista || [];
  const r = resumoAluno(rows);

  return (
    <>
      <TopBar kicker="Indicações">Indique e <em>ganhe</em>.</TopBar>
      <p className="muted" style={{ margin: 0, maxWidth: 640, fontSize: 15.5, lineHeight: 1.55 }}>
        Conhece alguém que combina com a Formação AI Master? Indique por aqui. A gente entra em contato pelo WhatsApp. Cada indicação fechada vale R$ 500 para você.
      </p>

      {error ? <div className="alert alert-err">As indicações aparecem depois que o banco for atualizado.</div> : null}

      <div className="row" style={{ alignItems: 'stretch' }}>
        {[
          ['Indicadas', r.total],
          ['Em andamento', r.andamento],
          ['Fechadas', r.fechadas],
          ['A receber', reais(r.aReceber)],
          ['Já pago', reais(r.pago)],
        ].map(([k, v]) => (
          <section key={k} className="card" style={{ flex: '1 1 120px', borderRadius: 22, padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="kicker" style={{ fontSize: 10 }}>{k}</span>
            <strong className="serif" style={{ fontSize: 32, lineHeight: 1 }}>{v}</strong>
          </section>
        ))}
      </div>

      <PixForm pix={pix} />
      <IndicacoesForm />

      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 className="section-title">Suas indicações</h2>
        {rows.length ? (
          <div className="card" style={{ borderRadius: 24, padding: '8px 22px' }}>
            {rows.map((item) => {
              const st = statusParaAluno(item);
              const [bg, fg] = COR[st] || COR.Enviada;
              const pag = rotuloPagamento(item);
              return (
                <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 0', borderBottom: '1px solid var(--line)', flexWrap: 'wrap' }}>
                  <span style={{ display: 'flex', flexDirection: 'column', flex: '1 1 220px', minWidth: 0 }}>
                    <strong style={{ fontSize: 15 }}>{item.nome}</strong>
                    <span className="muted" style={{ fontSize: 12.5 }}>{item.email} · {dataCurta(item.criado_em)}</span>
                    {st === 'Em revisão' ? <span className="muted" style={{ fontSize: 12.5, marginTop: 4 }}>Recebemos. Esta indicação está em revisão porque o contato já tinha aparecido antes.</span> : null}
                  </span>
                  <span className="chip" style={{ background: bg, color: fg, fontWeight: 600 }}>{st}</span>
                  {pag ? <span className="chip chip-soft"><Icon name="pix" size={13} />{pag}</span> : null}
                </div>
              );
            })}
          </div>
        ) : <p className="muted">Você ainda não indicou ninguém.</p>}
      </section>
    </>
  );
}
