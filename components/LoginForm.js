'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Icon from './Icon';
import { createClient } from '@/lib/supabase/client';

export default function LoginForm({ aviso }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [modo, setModo] = useState('senha');
  const [msg, setMsg] = useState(aviso ? ['err', aviso] : null);
  const [carregando, setCarregando] = useState(false);

  async function entrar(e) {
    e.preventDefault();
    setCarregando(true); setMsg(null);
    const supabase = createClient();
    if (modo === 'senha') {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
      if (error) { setMsg(['err', /confirm/i.test(error.message) ? 'Confirme seu e-mail primeiro: abra a mensagem que enviamos e toque em Confirmar e entrar.' : 'E-mail ou senha incorretos. Primeira vez aqui? Crie seu acesso abaixo.']); setCarregando(false); return; }
      router.replace('/'); router.refresh();
    } else if (modo === 'recuperar') {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/auth/callback` });
      setMsg(error ? ['err', /rate|limit/i.test(error.message) ? 'Muitos pedidos seguidos. Espere alguns minutos e tente de novo.' : 'Não foi possível enviar agora. Tente de novo em instantes.'] : ['ok', 'Se esse e-mail tiver conta, você vai receber um link para criar uma senha nova.']);
      setCarregando(false);
    } else {
      const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/auth/callback` } });
      setMsg(error ? ['err', 'Não encontramos uma conta com esse e-mail. Crie seu acesso abaixo.'] : ['ok', 'Pronto. Confira seu e-mail e clique no link para entrar.']);
      setCarregando(false);
    }
  }

  return (
    <form onSubmit={entrar} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="kicker pink">Área do aluno</span>
        <h2 style={{ margin: 0, fontSize: 28, fontWeight: 600, letterSpacing: '-.01em' }}>Bem-vindo de volta</h2>
        <p className="muted" style={{ margin: 0, fontSize: 15 }}>{modo === 'recuperar' ? 'Digite seu e-mail e enviamos um link para criar uma senha nova.' : 'Entre com seu e-mail e senha.'}</p>
      </div>
      <label className="field">E-mail
        <span className="input-wrap"><span className="lead"><Icon name="mail" size={18} /></span>
          <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" /></span>
      </label>
      {modo === 'senha' ? (
        <div className="field"><span style={{ display: 'flex', justifyContent: 'space-between' }}><label htmlFor="senha" style={{ cursor: 'pointer' }}>Senha</label><button type="button" onClick={() => { setModo('recuperar'); setMsg(null); }} style={{ border: 0, background: 'none', padding: 0, color: '#CB0269', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Esqueci minha senha</button></span>
          <span className="input-wrap"><span className="lead"><Icon name="key" size={18} /></span>
            <input id="senha" className="input" type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Sua senha" /></span>
        </div>
      ) : null}
      {msg ? <div className={`alert alert-${msg[0]}`} role="status">{msg[1]}</div> : null}
      <button className="btn btn-primary btn-lg" type="submit" disabled={carregando}>
        {carregando ? (modo === 'senha' ? 'Entrando…' : 'Enviando…') : modo === 'senha' ? 'Entrar' : modo === 'recuperar' ? 'Enviar link de nova senha' : 'Enviar link de acesso'} <Icon name="arrow" size={18} color="#fff" stroke={2} />
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--soft)', fontSize: 12 }}><span style={{ flex: 1, height: 1, background: 'var(--line)' }} />ou<span style={{ flex: 1, height: 1, background: 'var(--line)' }} /></div>
      <button type="button" className="btn btn-ghost" onClick={() => { setModo(modo === 'senha' ? 'link' : 'senha'); setMsg(null); }}>
        <Icon name={modo === 'senha' ? 'mail' : 'key'} size={18} color="#CB0269" />{modo === 'senha' ? 'Entrar com link por e-mail' : 'Voltar para entrar com senha'}
      </button>
      <p style={{ margin: 0, fontSize: 14, textAlign: 'center' }}>Primeira vez? <Link href="/primeiro-acesso" style={{ fontWeight: 600, textDecoration: 'none' }}>Criar meu acesso</Link></p>
    </form>
  );
}
