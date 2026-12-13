const NOMES_PDF = {
  '/materiais/aula-1/tarefa-aula-1.pdf': 'AI Master #T4 · Aula 1 · Tarefa - Documento do problema.pdf',
  '/materiais/aula-1/exemplo-documento-do-problema.pdf': 'AI Master #T4 · Aula 1 · Exemplo preenchido.pdf',
};

function contentDisposition(nome) {
  return `inline; filename*=UTF-8''${encodeURIComponent(nome)}`;
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() {
    const seguranca = [
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    ];
    return [
      ...Object.entries(NOMES_PDF).map(([source, nome]) => ({
        source,
        headers: [{ key: 'Content-Disposition', value: contentDisposition(nome) }],
      })),
      { source: '/:path*', headers: seguranca },
    ];
  },
};

export default nextConfig;
export { NOMES_PDF, contentDisposition };
