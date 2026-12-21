export async function transcricaoArquivo(n) {
  if (n === 1) return (await import('./1.js')).default;
  if (n === 2) return (await import('./2.js')).default;
  return null;
}
