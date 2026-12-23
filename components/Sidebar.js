'use client';
import Link from 'next/link';
import Selo from '@/components/Selo';
import { usePathname } from 'next/navigation';
import Icon from './Icon';

const ITEMS = [
  { href: '/', label: 'Início', short: 'Início', icon: 'home' },
  { href: '/aulas', label: 'Aulas', short: 'Aulas', icon: 'play' },
  { href: '/biblioteca', label: 'Biblioteca', short: 'Biblioteca', icon: 'library' },
  { href: '/posts', label: 'Posta e marca :)', short: 'Posts', icon: 'share' },
  { href: '/indicacoes', label: 'Indicações', short: 'Indicar', icon: 'handshake' },
  { href: '/meu-espaco', label: 'Meu espaço', short: 'Espaço', icon: 'user' },
];

export default function Sidebar({ nome, turma, whatsapp, admin }) {
  const path = usePathname();
  const inicial = (nome || '?').trim().charAt(0).toUpperCase();
  const itens = admin ? [...ITEMS, { href: '/admin', label: 'Alunos', short: 'Alunos', icon: 'users' }] : ITEMS;
  const ativo = (href) => (href === '/' ? path === '/' : path.startsWith(href));
  return (
    <>
    <nav aria-label="Menu principal" className="sidenav glass">
      <Link href="/" className="brand">
        <Selo size={52} />
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <strong style={{ fontSize: 15, letterSpacing: '.02em' }}>AI MASTER</strong>
          <span className="kicker" style={{ fontSize: 10 }}>Turma #{turma || '4'}</span>
        </span>
      </Link>
      <a href="/sair" className="nav-sair">Sair</a>
      <div className="navgroup" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {itens.map((it) => (
          <Link key={it.href} href={it.href} className={`navlink${ativo(it.href) ? ' active' : ''}`} aria-current={ativo(it.href) ? 'page' : undefined}>
            <Icon name={it.icon} size={19} />
            {it.label}
          </Link>
        ))}
      </div>
      <div className="navfoot" style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {whatsapp ? (
          <a href={whatsapp} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, background: 'rgba(8,22,81,.04)', textDecoration: 'none', color: 'var(--navy)', fontSize: 13.5 }}>
            <Icon name="chat" size={18} color="#CB0269" />
            <span style={{ display: 'flex', flexDirection: 'column' }}><strong>Grupo da turma</strong><span className="muted" style={{ fontSize: 12 }}>WhatsApp</span></span>
          </a>
        ) : null}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 6 }}>
          <div aria-hidden="true" style={{ width: 34, height: 34, borderRadius: 999, background: 'linear-gradient(135deg,#86A0FF,#FF5AA8)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600 }}>{inicial}</div>
          <span style={{ display: 'flex', flexDirection: 'column', fontSize: 13, minWidth: 0 }}>
            <strong style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nome || 'Aluno'}</strong>
            <a href="/sair" className="muted" style={{ fontSize: 12, textDecoration: 'none' }}>Sair</a>
          </span>
        </div>
      </div>
    </nav>
    <nav className={`tabbar${admin ? ' admin' : ''}`} aria-label="Menu">
      {itens.map((it) => (
        <Link key={it.href} href={it.href} aria-current={ativo(it.href) ? 'page' : undefined}>
          <Icon name={it.icon} size={20} />
          <span>{it.short}</span>
        </Link>
      ))}
    </nav>
    </>
  );
}
