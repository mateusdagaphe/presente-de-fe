import { send } from './_lib.js';

let token = null, exp = 0;
async function getToken() {
  if (token && Date.now() < exp - 60_000) return token;
  const id = process.env.SPOTIFY_CLIENT_ID, secret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!id || !secret) throw new Error('Spotify não configurado');
  const r = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64') },
    body: 'grant_type=client_credentials'
  });
  if (!r.ok) throw new Error('token ' + r.status);
  const j = await r.json();
  token = j.access_token; exp = Date.now() + j.expires_in * 1000;
  return token;
}

export default async function handler(req, res) {
  try {
    const q = String(req.query?.q || new URL(req.url, 'http://x').searchParams.get('q') || '').trim().slice(0, 100);
    if (!q) return send(res, 200, { tracks: [] });
    const t = await getToken();
    const r = await fetch(`https://api.spotify.com/v1/search?type=track&market=BR&limit=6&q=${encodeURIComponent(q)}`, { headers: { Authorization: 'Bearer ' + t } });
    if (!r.ok) throw new Error('search ' + r.status);
    const j = await r.json();
    const tracks = (j.tracks?.items || []).map(it => ({
      id: it.id, name: it.name,
      artist: (it.artists || []).map(a => a.name).join(', '),
      image: (it.album?.images || []).slice(-1)[0]?.url || null
    }));
    return send(res, 200, { tracks }, { 'Cache-Control': 'public, max-age=300' });
  } catch (e) {
    console.error('spotify', e);
    return send(res, 502, { error: 'A busca do Spotify não respondeu.' });
  }
}
