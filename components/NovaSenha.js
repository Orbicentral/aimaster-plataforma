'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from './Icon';
import { createClient } from '@/lib/supabase/client';

export default function NovaSenha({ email }) {
  const router = useRouter();
  const [senha, setSenha] = useState('');
  const [ver, setVer] = useState(false);
  const [msg, setMsg] = useState(null);
  const [carregando, setCarregando] = useState(false);
  async function salvar(e) {
    e.preventDefault();
    if (senha.length < 8) { setMsg(['err', 'Use uma senha com pelo menos 8 caracteres.']); return; }
    setCarregando(true); setMsg(null);
    const { error } = await createClient().auth.updateUser({ password: senha });
    if (error) { setMsg(['err', /different|same/i.test(error.message) ? 'Escolha uma senha diferente da anterior.' : 'Não foi possível salvar agora. Tente de novo.']); setCarregando(false); return; }
    router.replace('/'); router.refresh();
  }
  return (
    <form onSubmit={salvar} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="kicker pink">Área do aluno</span>
        <h2 style={{ margin: 0, fontSize: 28, fontWeight: 600, letterSpacing: '-.01em' }}>Crie uma senha nova</h2>
        <p className="muted" style={{ margin: 0, fontSize: 15 }}>Para <strong style={{ color: 'var(--navy)' }}>{email}</strong>.</p>
      </div>
      <label className="field">Nova senha
        <span className="input-wrap"><span className="lead"><Icon name="lock" size={18} /></span><input className="input" type={ver ? 'text' : 'password'} required autoComplete="new-password" minLength={8} value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Mínimo de 8 caracteres" style={{ paddingRight: 48 }} />
          <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? 'Esconder senha' : 'Mostrar senha'} style={{ position: 'absolute', right: 8, width: 36, height: 36, border: 0, background: 'transparent', color: 'var(--soft)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="eye" size={18} /></button>
        </span>
      </label>
      {msg ? <div className={`alert alert-${msg[0]}`} role="status">{msg[1]}</div> : null}
      <button className="btn btn-primary btn-lg" type="submit" disabled={carregando}>{carregando ? 'Salvando…' : 'Salvar e entrar'} <Icon name="arrow" size={18} color="#fff" stroke={2} /></button>
    </form>
  );
}
