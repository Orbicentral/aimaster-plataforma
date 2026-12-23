'use client';
import { useActionState, useEffect, useMemo, useState } from 'react';
import Icon from './Icon';
import { parseContatosColados } from '@/lib/indicacoes';
import { enviarIndicacoes, salvarPix } from '@/app/(app)/indicacoes/actions';

function mascara(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

const VAZIO = { nome: '', email: '', whatsapp: '', observacao: '' };
const TIPOS = [['', 'Tipo (opcional)'], ['cpf', 'CPF'], ['cnpj', 'CNPJ'], ['email', 'E-mail'], ['telefone', 'Telefone'], ['aleatoria', 'Chave aleatória']];

export function PixForm({ pix }) {
  const [estado, acao, pendente] = useActionState(salvarPix, null);
  return (
    <form action={acao} className="glass" style={{ borderRadius: 24, padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <span className="kicker pink">Sua chave Pix</span>
      <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>Quando uma indicação fechar, a comissão de R$ 500 cai nesta chave. Você pode atualizar quando quiser.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
        <label className="field">Chave
          <input className="input" name="chave" defaultValue={pix?.chave || ''} maxLength={140} placeholder="CPF, e-mail, telefone ou chave aleatória" required />
        </label>
        <label className="field">Tipo
          <select className="input" name="tipo" defaultValue={pix?.tipo || ''}>
            {TIPOS.map(([v, t]) => <option key={v || 'x'} value={v}>{t}</option>)}
          </select>
        </label>
      </div>
      {estado?.erro ? <div className="alert alert-err" role="alert">{estado.erro}</div> : null}
      {estado?.ok ? <div className="alert alert-ok" role="status">Chave Pix salva.</div> : null}
      <button className="btn btn-ghost" type="submit" disabled={pendente} style={{ alignSelf: 'flex-start' }}>{pendente ? 'Salvando…' : pix?.chave ? 'Atualizar chave' : 'Salvar chave'}</button>
    </form>
  );
}

export default function IndicacoesForm() {
  const [linhas, setLinhas] = useState([{ ...VAZIO }]);
  const [cola, setCola] = useState('');
  const [mostrarCola, setMostrarCola] = useState(false);
  const [estado, acao, pendente] = useActionState(enviarIndicacoes, null);
  const extras = useMemo(() => parseContatosColados(cola).length, [cola]);
  useEffect(() => {
    if (estado?.ok) { setLinhas([{ ...VAZIO }]); setCola(''); setMostrarCola(false); }
  }, [estado]);

  function mudar(i, k, v) {
    setLinhas((atual) => atual.map((l, idx) => idx === i ? { ...l, [k]: k === 'whatsapp' ? mascara(v) : v } : l));
  }

  return (
    <form action={acao} className="glass" style={{ borderRadius: 24, padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span className="kicker pink">Indicar alguém</span>
        <p className="muted" style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55 }}>Passe o nome, o e-mail e o WhatsApp. Dá para indicar uma pessoa ou várias de uma vez. Se fechar, você recebe R$ 500.</p>
      </div>

      {linhas.map((l, i) => (
        <fieldset key={i} style={{ border: '1px solid var(--line)', borderRadius: 18, padding: 16, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <legend className="kicker" style={{ fontSize: 10, padding: 0 }}>Pessoa {i + 1}</legend>
            {linhas.length > 1 ? (
              <button type="button" className="btn btn-ghost" onClick={() => setLinhas((a) => a.filter((_, idx) => idx !== i))} style={{ height: 36, padding: '0 12px' }}>
                <Icon name="trash" size={15} />Tirar
              </button>
            ) : null}
          </div>
          <label className="field">Nome
            <input className="input" name="nome" value={l.nome} onChange={(e) => mudar(i, 'nome', e.target.value)} maxLength={120} placeholder="Nome completo" autoComplete="off" />
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            <label className="field">E-mail
              <input className="input" name="email" type="email" inputMode="email" autoCapitalize="none" value={l.email} onChange={(e) => mudar(i, 'email', e.target.value)} maxLength={200} placeholder="pessoa@email.com" />
            </label>
            <label className="field">WhatsApp
              <input className="input" name="whatsapp" type="tel" inputMode="tel" value={l.whatsapp} onChange={(e) => mudar(i, 'whatsapp', e.target.value)} placeholder="(51) 99999-0000" />
            </label>
          </div>
          <label className="field">Observação (opcional)
            <textarea className="input" name="observacao" rows={2} maxLength={500} value={l.observacao} onChange={(e) => mudar(i, 'observacao', e.target.value)} placeholder="Como você conhece essa pessoa, ou por que ela combina com a formação" />
          </label>
        </fieldset>
      ))}

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-ghost" onClick={() => setLinhas((a) => [...a, { ...VAZIO }])}>
          <Icon name="plus" size={16} />Adicionar outra pessoa
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setMostrarCola((v) => !v)}>
          {mostrarCola ? 'Fechar lista colada' : 'Colar vários contatos'}
        </button>
      </div>

      {mostrarCola ? (
        <label className="field">Uma pessoa por linha: nome, e-mail, WhatsApp
          <textarea className="input" name="colados" rows={5} value={cola} onChange={(e) => setCola(e.target.value)} placeholder={'Maria Silva, maria@email.com, (51) 99999-0000\nJoão Souza | joao@email.com | 51988880000 | colega'} />
          <span className="muted" style={{ fontWeight: 400 }}>{extras ? `${extras} contato${extras === 1 ? '' : 's'} reconhecido${extras === 1 ? '' : 's'} na lista.` : 'Pode separar por vírgula, ponto e vírgula ou barra.'}</span>
        </label>
      ) : <input type="hidden" name="colados" value="" />}

      {estado?.erro ? <div className="alert alert-err" role="alert">{estado.erro}</div> : null}
      {estado?.ok ? <div className="alert alert-ok" role="status">{estado.n === 1 ? 'Indicação enviada. A gente acompanha daqui.' : `${estado.n} indicações enviadas. A gente acompanha daqui.`}</div> : null}

      <button className="btn btn-primary btn-lg" type="submit" disabled={pendente}>
        {pendente ? 'Enviando…' : 'Enviar indicação'} <Icon name="arrow" size={18} color="#fff" stroke={2} />
      </button>
    </form>
  );
}
