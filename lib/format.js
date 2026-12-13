import { TZ } from './config.js';
const fmt = (opts) => new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, ...opts });
export const diaCurto = (d) => fmt({ weekday: 'short', day: '2-digit', month: '2-digit' }).format(new Date(d)).replace('.', '');
export const hora = (d) => fmt({ hour: '2-digit', minute: '2-digit' }).format(new Date(d)).replace(':00', 'h').replace(':', 'h');
export const dataLonga = (d) => fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(d));
export const dataCurta = (d) => fmt({ day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(d));
export const pad = (n) => String(n).padStart(2, '0');

export function statusAula(aula, now = new Date()) {
  const ini = new Date(aula.inicio).getTime();
  const fim = ini + (aula.duracao_min || 90) * 60000;
  const t = now.getTime();
  if (t < new Date(aula.liberada_em).getTime()) return 'bloqueada';
  if (t < ini) return 'hoje';
  if (t <= fim) return 'ao-vivo';
  return 'gravada';
}

export function faltam(aula, now = new Date()) {
  const ms = new Date(aula.inicio).getTime() - now.getTime();
  if (ms <= 0) return null;
  const min = Math.floor(ms / 60000);
  return { d: Math.floor(min / 1440), h: Math.floor((min % 1440) / 60), m: min % 60 };
}

export function restam(ate, now = new Date()) {
  const fim = new Date(ate).getTime();
  if (Number.isNaN(fim)) return null;
  const ms = fim - now.getTime();
  if (ms <= 0) return { atrasado: true, d: 0, h: 0, m: 0 };
  const min = Math.floor(ms / 60000);
  return { atrasado: false, d: Math.floor(min / 1440), h: Math.floor((min % 1440) / 60), m: min % 60 };
}

export function textoRestam(r) {
  if (!r) return null;
  if (r.atrasado) return 'Prazo encerrado';
  if (r.d > 1) return `Faltam ${r.d} dias`;
  if (r.d === 1) return 'Falta 1 dia';
  if (r.h > 1) return `Faltam ${r.h} horas`;
  if (r.h === 1) return 'Falta 1 hora';
  if (r.m === 1) return 'Falta 1 minuto';
  return `Faltam ${r.m} minutos`;
}
