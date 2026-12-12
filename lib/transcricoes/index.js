export async function transcricaoArquivo(n) {
  if (n === 1) return (await import('./1.js')).default;
  return null;
}
