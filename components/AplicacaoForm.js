'use client';
import { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import Icon from './Icon';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/config';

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

  async function enviar(e) {
    e.preventDefault();
    setErro('');
    const zap = f.whatsapp.replace(/\D/g, '');
    if (f.nome.trim().length < 2) return setErro('Conta pra gente o seu nome.');
    if (zap.length < 10) return setErro('Confira o WhatsApp com DDD, ex.: (51) 99999-0000.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) return setErro('Confira o e-mail.');
    if (f.empresario === null) return setErro('Marque se você é empresário(a) ou não.');
    setEstado('enviando');
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
    const { error } = await supabase.rpc('am_aplicar', {
      p_nome: f.nome, p_whatsapp: `55${zap}`, p_email: f.email, p_empresario: f.empresario, p_origem: origem,
    });
    if (error) {
      setEstado('form');
      setErro(/fechadas/.test(error.message) ? 'As aplicações acabaram de fechar. Obrigado pelo interesse!' : 'Não conseguimos enviar agora. Tente de novo em instantes.');
      return;
    }
    setEstado('ok');
  }

  if (estado === 'ok') {
    return (
      <div className="glass" style={{ borderRadius: 24, padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }} role="status">
        <span className="tile" style={{ width: 60, height: 60, borderRadius: 18, background: 'var(--grad-btn)', color: '#fff', boxShadow: '0 14px 28px -12px rgba(203,2,105,.7)' }}><Icon name="check" size={28} stroke={2} /></span>
        <strong style={{ fontSize: 22 }}>Aplicação recebida, {f.nome.trim().split(' ')[0]}!</strong>
        <span className="muted" style={{ fontSize: 15, lineHeight: 1.55 }}>Vamos analisar e falar com você pelo WhatsApp <strong style={{ color: 'var(--navy)' }}>{f.whatsapp}</strong>. Como as vagas são limitadas, fique de olho nas mensagens nos próximos dias.</span>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="glass" style={{ borderRadius: 24, padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <strong style={{ fontSize: 19 }}>Sua aplicação</strong>
        <span className="muted" style={{ fontSize: 14 }}>Leva menos de 1 minuto. Respondemos pelo WhatsApp.</span>
      </div>
      <label className="field">Nome
        <span className="input-wrap"><span className="lead"><Icon name="person" size={18} /></span>
          <input className="input" name="nome" autoComplete="name" maxLength={120} required value={f.nome} onChange={set('nome')} placeholder="Seu nome completo" /></span>
      </label>
      <label className="field">WhatsApp
        <span className="input-wrap"><span className="lead"><Icon name="whatsapp" size={18} /></span>
          <input className="input" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel-national" required value={f.whatsapp} onChange={set('whatsapp')} placeholder="(51) 99999-0000" /></span>
      </label>
      <label className="field">E-mail
        <span className="input-wrap"><span className="lead"><Icon name="mail" size={18} /></span>
          <input className="input" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" maxLength={200} required value={f.email} onChange={set('email')} placeholder="voce@email.com" /></span>
      </label>
      <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <legend style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Você é empresário(a)?</legend>
        <div role="radiogroup" aria-label="Você é empresário(a)?" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
          {OPCOES.map(([v, t, s, ic]) => {
            const on = f.empresario === v;
            return (
              <button key={t} type="button" role="radio" aria-checked={on} onClick={() => { setF({ ...f, empresario: v }); setErro(''); }}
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
