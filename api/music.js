import { send } from './_lib.js';

// Busca de músicas sem chave: Apple (iTunes Search API) para buscar e tocar um trecho de 30 s,
// e oEmbed do Spotify para quem colar o link de uma música do Spotify.
export default async function handler(req, res) {
  const u = new URL(req.url, 'http://x');
  const q = String(req.query?.q || u.searchParams.get('q') || '').trim().slice(0, 100);
  const link = String(req.query?.url || u.searchParams.get('url') || '').trim();
  try {
    if (link) {
      const m = link.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]{22})/);
      if (!m) return send(res, 400, { error: 'Esse não é um link de música do Spotify.' });
      const r = await fetch('https://open.spotify.com/oembed?url=' + encodeURIComponent(`https://open.spotify.com/track/${m[1]}`));
      if (!r.ok) return send(res, 404, { error: 'Não encontrei essa música no Spotify.' });
      const j = await r.json();
      return send(res, 200, { track: { src: 'spotify', id: m[1], name: j.title || 'Música do Spotify', artist: '', image: j.thumbnail_url || null } }, { 'Cache-Control': 'public, max-age=86400' });
    }
    if (!q) return send(res, 200, { tracks: [] });
    const r = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&country=BR&media=music&entity=song&limit=8`);
    if (!r.ok) throw new Error('itunes ' + r.status);
    const j = await r.json();
    const tracks = (j.results || []).filter(t => t.previewUrl && t.trackId).slice(0, 6).map(t => ({
      src: 'apple', id: String(t.trackId), name: t.trackName, artist: t.artistName,
      image: t.artworkUrl100 || null, preview: t.previewUrl, link: t.trackViewUrl || null
    }));
    return send(res, 200, { tracks }, { 'Cache-Control': 'public, max-age=3600' });
  } catch (e) {
    console.error('music', e);
    return send(res, 502, { error: 'A busca de músicas não respondeu.' });
  }
}
