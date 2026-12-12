'use client';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { rastrear } from './Rastreio';
import { GRUPO_COMUNIDADE } from '@/lib/config';

function mascara(v) {
  let d = v.replace(/\D/g, '');
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

const OPCOES = [
  [true, 'Sim, sou empresário(a)', 'Tenho empresa ou negócio próprio', 'briefcase'],
  [false, 'Não', 'Sou profissional, CLT, autônomo ou estudante', 'person'],
];

export default function AplicacaoForm({ origem }) {
  const [f, setF] = useState({ nome: '', whatsapp: '', email: '', empresario: null });
  const [estado, setEstado] = useState('form');
  const [erro, setErro] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: k === 'whatsapp' ? mascara(e.target.value) : e.target.value });
  const feito = useRef({});
  const marcar = (ev) => { if (!feito.current[ev]) { feito.current[ev] = 1; rastrear(ev, origem); } };
  useEffect(() => { marcar('visitou'); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const valido = {
    nome: () => f.nome.trim().length >= 2,
    whatsapp: () => f.whatsapp.replace(/\D/g, '').length >= 10,
    email: () => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim()),
  };
  const aoSair = (k) => () => { if (valido[k]()) marcar(k); };

  async function enviar(e) {
    e.preventDefault();
    setErro('');
    const zap = f.whatsapp.replace(/\D/g, '');
    if (f.nome.trim().length < 2) return setErro('Conta pra gente o seu nome.');
    if (zap.length < 10) return setErro('Confira o WhatsApp com DDD, ex.: (51) 99999-0000.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) return setErro('Confira o e-mail.');
    if (f.empresario === null) return setErro('Marque se você é empresário(a) ou não.');
    setEstado('enviando');
    let error = null;
    try {
      const r = await fetch('/api/aplicacao', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: f.nome, whatsapp: `55${zap}`, email: f.email, empresario: f.empresario, origem }) });
      if (!r.ok) error = { message: (await r.json().catch(() => ({}))).erro || 'falha' };
    } catch (e) { error = { message: 'rede' }; }
    if (error) {
      setEstado('form');
      setErro(/fechadas/.test(error.message) ? 'As aplicações acabaram de fechar. Obrigado pelo interesse!' : 'Não conseguimos enviar agora. Tente de novo em instantes.');
      return;
    }
    marcar('enviou');
    setEstado('ok');
  }

  if (estado === 'ok') {
    return (
      <div className="glass" style={{ borderRadius: 24, padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }} role="status">
        <span className="tile" style={{ width: 60, height: 60, borderRadius: 18, background: 'var(--grad-btn)', color: '#fff', boxShadow: '0 14px 28px -12px rgba(203,2,105,.7)' }}><Icon name="check" size={28} stroke={2} /></span>
        <strong style={{ fontSize: 22 }}>Aplicação recebida, {f.nome.trim().split(' ')[0]}!</strong>
        <span className="muted" style={{ fontSize: 15, lineHeight: 1.55 }}>Vamos analisar e falar com você pelo WhatsApp <strong style={{ color: 'var(--navy)' }}>{f.whatsapp}</strong>. Como as vagas são limitadas, fique de olho nas mensagens nos próximos dias.</span>
        <div style={{ width: '100%', borderTop: '1px solid var(--line)', marginTop: 8, paddingTop: 18, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
          <span className="kicker pink">Próximo passo</span>
          <strong style={{ fontSize: 16 }}>Entre na comunidade AI Master no WhatsApp</strong>
          <a className="btn btn-primary btn-lg" href={GRUPO_COMUNIDADE} target="_blank" rel="noopener noreferrer" onClick={() => marcar('grupo')} style={{ width: '100%', textDecoration: 'none' }}>
            <Icon name="whatsapp" size={20} color="#fff" />Entrar no grupo da comunidade
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} onFocus={() => marcar('iniciou')} noValidate className="glass" style={{ borderRadius: 24, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <span className="muted" style={{ fontSize: 14 }}>Leva menos de 1 minuto. Respondemos pelo WhatsApp.</span>
      <label className="field">Nome
        <span className="input-wrap"><span className="lead"><Icon name="person" size={18} /></span>
          <input className="input" name="nome" autoComplete="name" maxLength={120} required value={f.nome} onChange={set('nome')} onBlur={aoSair('nome')} placeholder="Seu nome completo" /></span>
      </label>
      <label className="field">WhatsApp
        <span className="input-wrap"><span className="lead"><Icon name="whatsapp" size={18} /></span>
          <input className="input" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel-national" required value={f.whatsapp} onChange={set('whatsapp')} onBlur={aoSair('whatsapp')} placeholder="(51) 99999-0000" /></span>
      </label>
      <label className="field">E-mail
        <span className="input-wrap"><span className="lead"><Icon name="mail" size={18} /></span>
          <input className="input" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" maxLength={200} required value={f.email} onChange={set('email')} onBlur={aoSair('email')} placeholder="voce@email.com" /></span>
      </label>
      <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <legend style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Você é empresário(a)?</legend>
        <div role="radiogroup" aria-label="Você é empresário(a)?" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
          {OPCOES.map(([v, t, s, ic]) => {
            const on = f.empresario === v;
            return (
              <button key={t} type="button" role="radio" aria-checked={on} onClick={() => { setF({ ...f, empresario: v }); setErro(''); marcar('empresario'); }}
                style={{ textAlign: 'left', display: 'flex', gap: 12, alignItems: 'flex-start', padding: 14, borderRadius: 16, cursor: 'pointer', color: 'var(--navy)',
                  background: on ? 'rgba(203,2,105,.06)' : 'rgba(255,255,255,.85)', border: on ? '1.5px solid var(--magenta)' : '1px solid rgba(8,22,81,.12)' }}>
                <Icon name={ic} size={20} color={on ? 'var(--magenta)' : 'currentColor'} />
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <strong style={{ fontSize: 14.5 }}>{t}</strong>
                  <span className="muted" style={{ fontSize: 12.5, lineHeight: 1.4 }}>{s}</span>
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>
      {erro ? <div className="alert alert-err" role="alert">{erro}</div> : null}
      <button className="btn btn-primary btn-lg" type="submit" disabled={estado === 'enviando'}>
        {estado === 'enviando' ? 'Enviando…' : 'Quero minha vaga'} <Icon name="arrow" size={18} color="#fff" stroke={2} />
      </button>
      <p className="muted" style={{ margin: 0, display: 'flex', gap: 8, fontSize: 12.5 }}><Icon name="shield" size={15} />Seus dados ficam só com a equipe AI Master. Sem spam.</p>
    </form>
  );
}
