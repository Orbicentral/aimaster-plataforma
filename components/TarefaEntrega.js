import Link from 'next/link';
import Icon from './Icon';
import { diaCurto, hora, dataCurta, pad, restam, textoRestam } from '@/lib/format';
import { passosDaTarefa, resumoTarefa, situacaoTarefa } from '@/lib/tarefa';
import { entregar } from '@/app/(app)/meu-espaco/actions';

const ROTULO = {
  pendente: ['Pendente', 'clock'],
  entregue: ['Entregue', 'check'],
  atrasada: ['Atrasada', 'clock'],
  fechada: ['Entregue', 'check'],
};

export function CartaoPasso({ tarefa, entrega, href, now = new Date() }) {
  if (!tarefa) return null;
  const sit = situacaoTarefa({ entrega, prazo: tarefa.prazo, now });
  const conta = tarefa.prazo ? restam(tarefa.prazo, now) : null;
  const quando = tarefa.prazo ? `${diaCurto(tarefa.prazo)} · ${hora(tarefa.prazo)}` : 'sem data definida';
  const cta = sit.estado === 'entregue' ? 'Ver ou atualizar' : sit.estado === 'fechada' ? 'Ver o que você enviou' : sit.estado === 'atrasada' ? 'Enviar mesmo assim' : 'Entender e enviar';
  return (
    <div className="glass-dark" style={{ position: 'relative', flex: '1 1 220px', borderRadius: 22, padding: 22, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
      <span className="kicker" style={{ fontSize: 10, color: 'rgba(250,250,247,.6)' }}>Próximo passo</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <p className="serif" style={{ margin: 0, fontSize: 24, lineHeight: 1.3 }}>{tarefa.titulo}</p>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'rgba(250,250,247,.8)' }}>
          <Icon name={ROTULO[sit.estado][1]} size={16} color="#FF8DC3" />
          {sit.estado === 'atrasada' ? 'Prazo encerrado' : sit.estado === 'fechada' ? (sit.enviadaTarde ? 'Enviada com atraso' : 'Entregue') : sit.estado === 'entregue' ? 'Entregue · dá para atualizar' : (conta ? textoRestam(conta) : 'Pendente')}
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}><Icon name="calendar" size={16} color="#FF8DC3" />Até {quando}</span>
        <Link href={href} className="btn btn-primary"><Icon name="upload" size={18} color="#fff" stroke={1.8} />{cta}</Link>
      </div>
    </div>
  );
}

function Enviado({ entrega }) {
  let host = entrega.link;
  try { host = new URL(entrega.link).host.replace(/^www\./, ''); } catch { /* link antigo */ }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, borderRadius: 16, padding: '12px 14px', background: 'rgba(255,255,255,.08)' }}>
      <span className="kicker" style={{ fontSize: 10, color: 'rgba(250,250,247,.6)' }}>O que você enviou · {dataCurta(entrega.criado_em)}</span>
      <a href={entrega.link} target="_blank" rel="noreferrer" style={{ color: '#fff', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, wordBreak: 'break-all' }}>
        <Icon name="link" size={16} color="#FF8DC3" />{host}
      </a>
      {entrega.comentario ? <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: 'rgba(250,250,247,.8)' }}>{entrega.comentario}</p> : null}
    </div>
  );
}

export default function TarefaEntrega({ aula, tarefa, entrega, retorno = 'inicio', aviso, now = new Date(), completo = false, embutida = false }) {
  if (!tarefa) return null;
  const sit = situacaoTarefa({ entrega, prazo: tarefa.prazo, now });
  const passos = passosDaTarefa(tarefa);
  const texto = completo ? (tarefa.descricao || '') : resumoTarefa(tarefa);
  const conta = tarefa.prazo ? restam(tarefa.prazo, now) : null;
  const quando = tarefa.prazo ? `${diaCurto(tarefa.prazo)} · ${hora(tarefa.prazo)}` : 'a próxima aula';
  const [rotulo, icone] = ROTULO[sit.estado];
  const corChip = sit.estado === 'atrasada' || sit.enviadaTarde ? { background: 'rgba(255,200,92,.2)', color: '#8A5A00' } : sit.estado === 'pendente' ? { background: 'rgba(203,2,105,.1)', color: 'var(--magenta)' } : { background: 'rgba(63,207,142,.16)', color: '#0d6b43' };

  return (
    <section id={retorno === 'inicio' ? 'tarefa' : undefined} aria-label="Tarefa da aula" className={embutida ? undefined : 'card'} style={{ borderRadius: embutida ? 0 : 30, padding: embutida ? 0 : 8, display: 'flex', flexWrap: 'wrap', gap: 0, alignItems: 'stretch' }}>
      <div style={{ flex: '1.3 1 320px', minWidth: 0, padding: '26px 26px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="chip" style={{ ...corChip, fontWeight: 600, height: 30, padding: '0 12px' }}><Icon name={icone} size={14} />{sit.enviadaTarde ? 'Enviada com atraso' : rotulo}</span>
          <span className="kicker">Aula {pad(aula)} · Tarefa</span>
        </div>
        <h2 className="serif" style={{ margin: 0, fontSize: 32, fontWeight: 300, lineHeight: 1.15 }}>{tarefa.titulo}</h2>
        {passos.length ? (
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {passos.map((p, i) => (
              <li key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.45 }}>
                <span className="mono" style={{ color: 'var(--magenta)', fontSize: 13, minWidth: 18, paddingTop: 2 }}>{i + 1}</span>
                <span>{p}</span>
              </li>
            ))}
          </ol>
        ) : texto ? <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: 1.6, whiteSpace: 'pre-line' }}>{texto}</p> : null}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 'auto' }}>
          <Link href={`/tarefa/${aula}`} className="btn btn-ghost"><Icon name="file" size={18} color="#CB0269" />Guia da tarefa</Link>
          {aula === 1 ? <Link href="/kit/1" className="btn btn-ghost"><Icon name="puzzle" size={18} color="#CB0269" />Kit da aula</Link> : null}
        </div>
      </div>
      <div id="entrega" className="navy" style={{ flex: '1 1 300px', margin: 8, borderRadius: 24, padding: 22, display: 'flex', flexDirection: 'column', gap: 16, boxShadow: 'none' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="kicker" style={{ fontSize: 10, color: 'var(--pink-soft)' }}>{conta?.atrasado ? 'Prazo encerrado' : 'Entrega até'}</span>
          <strong style={{ fontSize: 18, fontWeight: 600 }}>{quando}</strong>
          {conta ? <span className="serif" style={{ fontSize: 28, lineHeight: 1 }}>{textoRestam(conta)}</span> : null}
        </div>
        {aviso ? <div className={`alert alert-${aviso[0]}`} role="status">{aviso[1]}</div> : null}
        {entrega ? <Enviado entrega={entrega} /> : null}
        {sit.editar ? (
          <form action={entregar} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input type="hidden" name="aula" value={aula} />
            <input type="hidden" name="retorno" value={retorno} />
            <label className="field" style={{ color: '#FAFAF7' }}>Link da entrega
              <span className="input-wrap"><span className="lead"><Icon name="link" size={17} /></span><input className="input" name="link" type="url" required defaultValue={entrega?.link || ''} placeholder="https://docs.google.com/…" /></span>
            </label>
            <label className="field" style={{ color: '#FAFAF7' }}>Comentário para o Edu (opcional)
              <textarea className="input" name="comentario" rows={3} maxLength={1000} defaultValue={entrega?.comentario || ''} />
            </label>
            {sit.estado === 'atrasada' ? <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: 'rgba(250,250,247,.75)' }}>O prazo passou. O envio fica marcado como atrasado.</p> : sit.estado === 'entregue' ? <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: 'rgba(250,250,247,.75)' }}>Dá para alterar o link até o prazo.</p> : null}
            <button className="btn btn-primary" type="submit" style={{ alignSelf: 'flex-start' }}>
              {sit.estado === 'entregue' ? 'Atualizar entrega' : 'Enviar tarefa'} <Icon name="arrow" size={17} color="#fff" stroke={1.9} />
            </button>
          </form>
        ) : <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: 'rgba(250,250,247,.75)' }}>O prazo encerrou. Esta entrega não pode mais ser alterada.</p>}
      </div>
    </section>
  );
}
