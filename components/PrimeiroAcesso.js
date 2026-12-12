'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Icon from './Icon';
import { createClient } from '@/lib/supabase/client';

export default function PrimeiroAcesso() {
  const router = useRouter();
  const [f, setF] = useState({ nome: '', email: '', senha: '', codigo: '' });
  const [msg, setMsg] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function criar(e) {
    e.preventDefault();
    setMsg(null);
    if (f.senha.length < 8) { setMsg(['err', 'Use uma senha com pelo menos 8 caracteres.']); return; }
    setCarregando(true);
    const supabase = createClient();
    const email = f.email.trim().toLowerCase();
    let convidado = false;
    if (f.codigo.trim()) {
      const { data: ok } = await supabase.rpc('am_entrar_turma', { p_codigo: f.codigo, p_email: email, p_nome: f.nome });
      if (!ok) { setMsg(['err', 'Código da turma inválido. Confira o código que o Edu mandou no grupo.']); setCarregando(false); return; }
      convidado = true;
    } else {
      const { data } = await supabase.rpc('am_email_convidado', { e: email });
      convidado = !!data;
    }
    if (!convidado) { setMsg(['err', 'Digite o código da turma que o Edu mandou no grupo.']); setCarregando(false); return; }
    const { data, error } = await supabase.auth.signUp({ email, password: f.senha, options: { data: { nome: f.nome.trim() }, emailRedirectTo: `${window.location.origin}/auth/callback` } });
    if (error) {
      setMsg(['err', /registered|exists/i.test(error.message) ? 'Você já tem conta. Volte e entre com sua senha.' : 'Não foi possível criar sua conta agora. Tente de novo em instantes.']);
      setCarregando(false); return;
    }
    if (data.session) { router.replace('/'); router.refresh(); return; }
    setMsg(['ok', 'Conta criada. Enviamos um e-mail de confirmação: clique no link para entrar.']);
    setCarregando(false);
  }

  return (
    <form onSubmit={criar} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="kicker pink">Primeiro acesso</span>
        <h2 style={{ margin: 0, fontSize: 28, fontWeight: 600, letterSpacing: '-.01em' }}>Crie sua senha</h2>
        <p className="muted" style={{ margin: 0, fontSize: 15 }}>Use o código da turma que o Edu mandou no grupo.</p>
      </div>
      <label className="field">Código da turma
        <span className="input-wrap"><span className="lead"><Icon name="key" size={18} /></span><input className="input" autoComplete="off" autoCapitalize="characters" value={f.codigo} onChange={set('codigo')} placeholder="Ex.: AIMASTER4" style={{ textTransform: 'uppercase', letterSpacing: '.06em' }} /></span>
      </label>
      <label className="field">Seu nome
        <span className="input-wrap"><span className="lead"><Icon name="user" size={18} /></span><input className="input" required autoComplete="name" value={f.nome} onChange={set('nome')} placeholder="Como quer ser chamado" /></span>
      </label>
      <label className="field">E-mail
        <span className="input-wrap"><span className="lead"><Icon name="mail" size={18} /></span><input className="input" type="email" required autoComplete="email" value={f.email} onChange={set('email')} placeholder="voce@email.com" /></span>
      </label>
      <label className="field">Senha
        <span className="input-wrap"><span className="lead"><Icon name="lock" size={18} /></span><input className="input" type="password" required autoComplete="new-password" minLength={8} value={f.senha} onChange={set('senha')} placeholder="Mínimo de 8 caracteres" /></span>
      </label>
      {msg ? <div className={`alert alert-${msg[0]}`} role="status">{msg[1]}</div> : null}
      <button className="btn btn-primary btn-lg" type="submit" disabled={carregando}>{carregando ? 'Criando…' : 'Criar acesso'} <Icon name="arrow" size={18} color="#fff" stroke={2} /></button>
      <p style={{ margin: 0, fontSize: 14, textAlign: 'center' }}>Já tem senha? <Link href="/login" style={{ fontWeight: 600, textDecoration: 'none' }}>Entrar</Link></p>
    </form>
  );
}
