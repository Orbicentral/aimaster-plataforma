'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { registrarAtividade } from '@/app/(app)/registrar';

export default function RegistrarVisita() {
  const path = usePathname() || '/';
  useEffect(() => {
    const aula = Number((path.match(/\/(?:aulas|tarefa|resumo|kit)\/(\d+)/) || [])[1]) || null;
    const tipo = path.startsWith('/resumo') ? 'resumo' : 'visita';
    registrarAtividade(tipo, aula, null);
  }, [path]);
  return null;
}
