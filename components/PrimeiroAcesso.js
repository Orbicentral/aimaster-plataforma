'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Icon from './Icon';
import { createClient } from '@/lib/supabase/client';

export default function PrimeiroAcesso({ turma = 'AIMASTER4' }) {
  const router = useRouter();
  const [f, setF] = useState({ nome: '', email: '', senha: '', turma });
  const [msg, setMsg] = useState(null);
  const [enviado, setEnviado] = useState('');
  const [ver, setVer] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function criar(e) {
    e.preventDefault();
    setMsg(null);
    if (f.senha.length < 8) { setMsg(['err', 'Use uma senha com pelo menos 8 caracteres.']); return; }
    setCarregando(true);
    const supabase = createClient();
    const email = f.email.trim().toLowerCase();
    const { data: entrou } = await supabase.rpc('am_entrar_turma', { p_email: email, p_nome: f.nome, p_turma: f.turma.trim().toUpperCase() });
    let ok = !!entrou;
    if (!ok) { const { data } = await supabase.rpc('am_email_convidado', { e: email }); ok = !!data; }
    if (!ok) { setMsg(['err', 'Código da turma não confere ou as inscrições estão fechadas. Confira o código no grupo do WhatsApp.']); setCarregando(false); return; }
    const { data, error } = await supabase.auth.signUp({ email, password: f.senha, options: { data: { nome: f.nome.trim() }, emailRedirectTo: `${window.location.origin}/auth/callback` } });
    if (data?.session) { router.replace('/?bemvindo=1'); router.refresh(); return; }
    // a conta da turma já nasce confirmada: entra direto com a senha
    const { error: loginErr } = await supabase.auth.signInWithPassword({ email, password: f.senha });
    if (!loginErr) { router.replace('/?bemvindo=1'); router.refresh(); return; }
    if (error && /registered|exists/i.test(error.message)) { setMsg(['err', 'Você já tem conta com esse e-mail. Entre com sua senha.']); setCarregando(false); return; }
    if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) { setMsg(['err', 'Você já tem conta com esse e-mail. Entre com sua senha.']); setCarregando(false); return; }
    if (error) { setMsg(['err', /rate|limit/i.test(error.message) ? 'Muitas tentativas seguidas. Espere um minuto e tente de novo.' : 'Não foi possível criar sua conta agora. Tente de novo em instantes.']); setCarregando(false); return; }
    setEnviado(email);
    setCarregando(false);
  }

  if (enviado) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 14 }}>
        <span className="tile" style={{ width: 64, height: 64, borderRadius: 20, background: 'var(--grad-btn)', color: '#fff', boxShadow: '0 14px 28px -12px rgba(203,2,105,.7)' }}><Icon name="mail" size={28} stroke={2} /></span>
        <h2 style={{ margin: 0, fontSize: 26, fontWeight: 600 }}>Falta um clique</h2>
        <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: 1.55 }}>Mandamos um e-mail para <strong style={{ color: 'var(--navy)' }}>{enviado}</strong>. Abra e toque em <strong style={{ color: 'var(--navy)' }}>Confirmar e entrar</strong>. Pode abrir no celular, funciona em qualquer aparelho.</p>
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>Não chegou em 2 minutos? Olhe a caixa de spam ou promoções.</p>
        <Link href="/login" className="btn btn-ghost" style={{ marginTop: 6 }}>Já confirmei, quero entrar</Link>
      </div>
    );
  }

  return (
    <form onSubmit={criar} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="kicker pink">Turma #4 · Bem-vindo</span>
        <h2 style={{ margin: 0, fontSize: 28, fontWeight: 600, letterSpacing: '-.01em' }}>Crie seu acesso</h2>
        <p className="muted" style={{ margin: 0, fontSize: 15 }}>Leva menos de um minuto. Depois é só entrar com e-mail e senha.</p>
      </div>
      <label className="field">Código da turma
        <span className="input-wrap"><span className="lead"><Icon name="users" size={18} /></span><input className="input" required autoCapitalize="characters" value={f.turma} onChange={(e) => setF({ ...f, turma: e.target.value.toUpperCase() })} placeholder="Ex.: AIMASTER4" style={{ fontFamily: 'var(--mono, ui-monospace, monospace)', letterSpacing: '.06em', fontWeight: 600, paddingRight: 48 }} />
          {f.turma.trim().toUpperCase() === turma ? <span aria-label="Código aplicado" style={{ position: 'absolute', right: 14, color: '#0f9d58', display: 'flex' }}><Icon name="check" size={18} stroke={2} /></span> : null}
        </span>
        <span className="muted" style={{ fontSize: 12.5, fontWeight: 400 }}>Já vem preenchido. É o código que identifica a sua turma.</span>
      </label>
      <label className="field">Seu nome
        <span className="input-wrap"><span className="lead"><Icon name="user" size={18} /></span><input className="input" required autoComplete="name" value={f.nome} onChange={set('nome')} placeholder="Como quer ser chamado" /></span>
      </label>
      <label className="field">E-mail
        <span className="input-wrap"><span className="lead"><Icon name="mail" size={18} /></span><input className="input" type="email" required autoComplete="email" inputMode="email" autoCapitalize="none" value={f.email} onChange={set('email')} placeholder="voce@email.com" /></span>
      </label>
      <label className="field">Crie uma senha
        <span className="input-wrap"><span className="lead"><Icon name="lock" size={18} /></span><input className="input" type={ver ? 'text' : 'password'} required autoComplete="new-password" minLength={8} value={f.senha} onChange={set('senha')} placeholder="Mínimo de 8 caracteres" style={{ paddingRight: 48 }} />
          <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? 'Esconder senha' : 'Mostrar senha'} style={{ position: 'absolute', right: 8, width: 36, height: 36, border: 0, background: 'transparent', color: 'var(--soft)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="eye" size={18} /></button>
        </span>
      </label>
      {msg ? <div className={`alert alert-${msg[0]}`} role="status">{msg[1]}{/já tem conta/.test(msg[1]) ? <> <Link href="/login" style={{ fontWeight: 600 }}>Entrar</Link></> : null}</div> : null}
      <button className="btn btn-primary btn-lg" type="submit" disabled={carregando}>{carregando ? 'Criando…' : 'Criar meu acesso'} <Icon name="arrow" size={18} color="#fff" stroke={2} /></button>
      <p style={{ margin: 0, fontSize: 14, textAlign: 'center' }}>Já tem senha? <Link href="/login" style={{ fontWeight: 600, textDecoration: 'none' }}>Entrar</Link></p>
    </form>
  );
}
