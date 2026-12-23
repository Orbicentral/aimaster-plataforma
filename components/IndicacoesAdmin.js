import Icon from '@/components/Icon';
import StatusAplicacao from '@/components/StatusAplicacao';
import { dataCurta } from '@/lib/format';
import { reais, resumoAdmin } from '@/lib/indicacoes';
import { statusIndicacao, pagamentoIndicacao, reenviarIndicacoes } from '@/app/(app)/admin/actions';

const CRM_ROTULO = { enviado: 'No Orbi Space', duplicado: 'Já estava no CRM', pendente: 'CRM pendente', erro: 'Erro no CRM' };
const STATUS = { enviada: 'Enviada', em_conversa: 'Em conversa', fechada: 'Fechada', perdida: 'Não fechou' };
const zapFmt = (z) => { const d = String(z || '').replace(/^55/, ''); return d.length >= 10 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : z; };

export default function IndicacoesAdmin({ lista, erro }) {
  const rows = lista || [];
  const r = resumoAdmin(rows);
  const falta = rows.filter((a) => a.crm_status === 'pendente' || a.crm_status === 'erro').length;
  const porAluno = [];
  const mapa = new Map();
  for (const item of rows) {
    const k = item.indicador_email;
    if (!mapa.has(k)) {
      const bloco = { email: k, nome: item.indicador_nome, turma: item.indicador_turma, pix: item.pix_chave, tipo: item.pix_tipo, total: 0, fechadas: 0, aPagar: 0 };
      mapa.set(k, bloco);
      porAluno.push(bloco);
    }
    const b = mapa.get(k);
    b.total += 1;
    if (item.status === 'fechada') b.fechadas += 1;
    if (item.status === 'fechada' && item.pagamento_status === 'a_pagar') b.aPagar += 500;
  }

  return (
    <section id="indicacoes" style={{ display: 'flex', flexDirection: 'column', gap: 14, scrollMarginTop: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
        <h2 className="section-title">Indicações</h2>
        <span className="muted" style={{ fontSize: 13 }}>Página do aluno: aimaster.orbi.design/indicacoes</span>
      </div>
      {erro ? <p className="muted">A seção de indicações aparece depois de aplicar <span className="mono">supabase/009_indicacoes.sql</span>.</p> : null}
      <div className="card" style={{ borderRadius: 24, padding: 24, display: 'flex', gap: 28, alignItems: 'center', flexWrap: 'wrap' }}>
        <span><strong className="serif" style={{ fontSize: 34 }}>{r.total}</strong> <span className="muted">indicações</span></span>
        <span><strong className="serif" style={{ fontSize: 34 }}>{r.crmPendentes}</strong> <span className="muted">pendentes no CRM</span></span>
        <span><strong className="serif" style={{ fontSize: 34 }}>{r.duplicadas}</strong> <span className="muted">para revisar</span></span>
        <span><strong className="serif" style={{ fontSize: 34 }}>{r.fechadas}</strong> <span className="muted">fechadas</span></span>
        <span><strong className="serif" style={{ fontSize: 34 }}>{reais(r.aPagar)}</strong> <span className="muted">a pagar</span></span>
        <span><strong className="serif" style={{ fontSize: 34 }}>{reais(r.pago)}</strong> <span className="muted">pago</span></span>
        {falta ? <form action={reenviarIndicacoes} style={{ marginLeft: 'auto' }}><button className="btn btn-ghost" type="submit">Reenviar {falta} ao CRM</button></form> : null}
      </div>

      {porAluno.length ? (
        <div className="card" style={{ borderRadius: 24, padding: '10px 24px' }}>
          <span className="kicker" style={{ display: 'block', padding: '12px 0 4px' }}>Por aluno indicador</span>
          {porAluno.map((a) => (
            <div key={a.email} style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--line)', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', flexDirection: 'column', flex: '1 1 220px' }}>
                <strong>{a.nome || a.email}</strong>
                <span className="muted" style={{ fontSize: 12.5 }}>{a.email}{a.turma ? ` · turma ${a.turma}` : ''}</span>
              </span>
              <span className="muted" style={{ fontSize: 13 }}>{a.total} indicação{a.total === 1 ? '' : 'ões'} · {a.fechadas} fechada{a.fechadas === 1 ? '' : 's'}</span>
              <span className="chip chip-soft"><Icon name="pix" size={13} />{a.pix ? `${a.pix}${a.tipo ? ` · ${a.tipo}` : ''}` : 'Pix ainda não informado'}</span>
              {a.aPagar ? <span className="chip chip-pink">{reais(a.aPagar)} a pagar</span> : null}
            </div>
          ))}
        </div>
      ) : null}

      {rows.length ? (
        <div className="card" style={{ borderRadius: 24, padding: '10px 24px' }}>
          {rows.map((a) => (
            <div key={a.id} style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '16px 0', borderBottom: '1px solid var(--line)', background: a.duplicada || a.crm_status === 'erro' ? 'rgba(203,2,105,.03)' : undefined }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', flexDirection: 'column', flex: '1 1 220px', minWidth: 0 }}>
                  <strong>{a.nome}{a.duplicada ? <span className="chip chip-pink" style={{ marginLeft: 8, height: 22 }}>duplicada</span> : null}</strong>
                  <span className="muted" style={{ fontSize: 12.5 }}>{a.email} · indicada por {a.indicador_nome || a.indicador_email}</span>
                  {a.observacao ? <span className="muted" style={{ fontSize: 12.5 }}>{a.observacao}</span> : null}
                  {a.duplicada_motivo ? <span style={{ fontSize: 12.5, color: '#9b0050' }}>{a.duplicada_motivo}</span> : null}
                  {a.crm_erro ? <span style={{ fontSize: 12.5, color: '#9b0050' }}>{a.crm_erro}</span> : null}
                </span>
                <a className="chip" href={`https://wa.me/${a.whatsapp}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', background: 'rgba(63,207,142,.14)', color: '#0d6b43' }}>
                  <Icon name="whatsapp" size={14} />{zapFmt(a.whatsapp)}
                </a>
                <span className="chip" title={a.crm_erro || ''} style={{ background: a.crm_status === 'erro' ? 'rgba(203,2,105,.1)' : a.crm_status === 'pendente' ? 'rgba(8,22,81,.06)' : 'rgba(134,160,255,.18)', color: a.crm_status === 'erro' ? '#9b0050' : a.crm_status === 'pendente' ? '#5a678c' : '#2b3f9e' }}>
                  {CRM_ROTULO[a.crm_status] || 'CRM'}
                </span>
                <span className="muted" style={{ fontSize: 12.5 }}>{dataCurta(a.criado_em)}</span>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <StatusAplicacao id={a.id} status={a.status} action={statusIndicacao} rotulos={STATUS} />
                {a.status === 'fechada' ? (
                  <>
                    <span className="chip" style={{ background: a.pagamento_status === 'pago' ? 'rgba(63,207,142,.14)' : 'rgba(255,200,92,.22)', color: a.pagamento_status === 'pago' ? '#0d6b43' : '#8A5A00' }}>
                      {a.pagamento_status === 'pago' ? `Pago${a.pago_em ? ` em ${dataCurta(a.pago_em)}` : ''}` : 'A pagar · R$ 500'}
                    </span>
                    <form action={pagamentoIndicacao} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="status" value={a.pagamento_status === 'pago' ? 'a_pagar' : 'pago'} />
                      {a.pagamento_status !== 'pago' ? <input className="input" name="obs" placeholder="Comprovante ou observação" maxLength={400} style={{ height: 40, width: 220 }} /> : null}
                      <button className="btn btn-ghost" type="submit" style={{ height: 40 }}>{a.pagamento_status === 'pago' ? 'Voltar para a pagar' : 'Marcar como pago'}</button>
                    </form>
                  </>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      ) : !erro ? <p className="muted">Nenhuma indicação ainda.</p> : null}
    </section>
  );
}
