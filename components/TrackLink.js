'use client';
import Link from 'next/link';
import { track } from '@/lib/analytics';

export default function TrackLink({ evento, aula, children, ...props }) {
  return (
    <Link {...props} data-track={evento} onClick={() => track(evento, aula ? { aula } : undefined)}>
      {children}
    </Link>
  );
}
