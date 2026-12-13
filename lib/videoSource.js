// Fonte do vídeo em am_aula_conteudo.video_youtube_id (o campo não muda).
//
// - YouTube não listado (capítulos pulam e acompanham a reprodução):
//   só o id, yt:<id>, youtube:<id>, ou a URL do vídeo.
//   Ex.: dQw4w9WgXcQ
// - Google Drive (capítulos recarregam o preview em ?t=<segundos>s&autoplay=1;
//   o player do Drive não informa o tempo, então o destaque fica no capítulo clicado):
//   drive:<id do arquivo>
//   Ex.: drive:1yZbDRGWQxTM5oenb_U6RI9a0bJFVnpuT
// - Arquivo direto, player HTML5 (capítulos usam currentTime e acompanham o play).
//   A URL precisa responder com Range (Supabase Storage, Vercel Blob, MP4 estático do Mux):
//   mp4:<url>   video:<url>   file:<url>   ou a própria URL https
//   Ex.: mp4:https://<projeto>.supabase.co/storage/v1/object/public/aulas/aula-1.mp4
//   Mux: mp4:https://stream.mux.com/<PLAYBACK_ID>/high.mp4

const YT_ID = /^[A-Za-z0-9_-]{11}$/;

function httpUrl(value) {
  try {
    const url = new URL(String(value).trim());
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return url.href;
  } catch {
    return null;
  }
}

export function extractYouTubeId(value) {
  const raw = String(value || '').trim();
  if (YT_ID.test(raw)) return raw;
  let url;
  try { url = new URL(raw); } catch { return null; }
  const host = url.hostname.replace(/^www\./, '');
  if (host === 'youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0] || '';
    return YT_ID.test(id) ? id : null;
  }
  if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'm.youtube.com') {
    const fromQuery = url.searchParams.get('v') || '';
    if (YT_ID.test(fromQuery)) return fromQuery;
    const parts = url.pathname.split('/').filter(Boolean);
    if (['embed', 'shorts', 'live', 'v'].includes(parts[0]) && YT_ID.test(parts[1] || '')) return parts[1];
  }
  return null;
}

function asYouTube(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) {
    const id = extractYouTubeId(raw);
    return id ? { type: 'youtube', id } : { type: 'invalid' };
  }
  return { type: 'youtube', id: raw };
}

export function parseVideoSource(videoId) {
  if (videoId == null) return null;
  const raw = String(videoId).trim();
  if (!raw) return null;

  if (raw.startsWith('drive:')) {
    const id = raw.slice('drive:'.length).trim();
    return id ? { type: 'drive', id } : null;
  }

  const filePrefix = raw.match(/^(?:mp4|video|file):(.*)$/);
  if (filePrefix) {
    const url = httpUrl(filePrefix[1]);
    return url ? { type: 'file', url } : { type: 'invalid' };
  }

  const ytPrefix = raw.match(/^(?:yt|youtube):(.*)$/);
  if (ytPrefix) return asYouTube(ytPrefix[1]);

  if (/^https?:\/\//i.test(raw)) {
    const id = extractYouTubeId(raw);
    if (id) return { type: 'youtube', id };
    const url = httpUrl(raw);
    return url ? { type: 'file', url } : { type: 'invalid' };
  }

  return { type: 'youtube', id: raw };
}

// O preview do Drive não tem API de seek. Recarregar com t=<segundos>s
// (testado neste arquivo da aula 1) começa a reprodução naquele ponto.
export function drivePreviewSrc(fileId, seconds = 0) {
  const t = Math.max(0, Math.floor(Number(seconds) || 0));
  const id = encodeURIComponent(String(fileId).trim());
  return `https://drive.google.com/file/d/${id}/preview?t=${t}s&autoplay=1`;
}

export function indiceCapitulo(capitulos, segundos) {
  if (!capitulos?.length) return -1;
  const t = Number(segundos) || 0;
  let idx = -1;
  let melhor = -Infinity;
  capitulos.forEach((c, i) => {
    const s = Number(c?.segundos) || 0;
    if (s <= t + 0.25 && s >= melhor) {
      melhor = s;
      idx = i;
    }
  });
  return idx;
}
