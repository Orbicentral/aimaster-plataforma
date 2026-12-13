'use client';
import { useEffect } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { clarityId } from '@/lib/analytics';

export default function Clarity() {
  const id = clarityId();
  if (!id) return null;
  return (
    <Script id="clarity" strategy="afterInteractive">{`
      (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", "${id}");
    `}</Script>
  );
}

export function ClarityIdentidade({ id, papel, turma }) {
  const path = usePathname() || '/';
  useEffect(() => {
    if (!id) return undefined;
    const numero = String(turma || '4').match(/\d+/)?.[0] || '4';
    let tentativas = 0;
    const timer = setInterval(() => {
      tentativas += 1;
      if (typeof window.clarity !== 'function') {
        if (tentativas > 20) clearInterval(timer);
        return;
      }
      clearInterval(timer);
      window.clarity('identify', id, undefined, path.split('?')[0]);
      window.clarity('set', 'turma', `T${numero}`);
      window.clarity('set', 'papel', papel === 'admin' ? 'admin' : 'aluno');
    }, 400);
    return () => clearInterval(timer);
  }, [id, papel, turma, path]);
  return null;
}
