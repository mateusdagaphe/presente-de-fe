import { randomUUID } from 'node:crypto';
import { db, send, readJson, slugify, BUCKET } from './_lib.js';

const OCCASIONS = ['natal', 'batismo', 'casamento', 'comunhao', 'aniver', 'maes'];
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function clean(b) {
  const occasion = OCCASIONS.includes(b.occ) ? b.occ : null;
  if (!occasion) throw new Error('Ocasião inválida.');
  const to_name = str(b.to, 40), from_name = str(b.from, 60);
  if (!to_name || !from_name) throw new Error('Preencha o nome de quem recebe e quem assina.');
  let special_date = null;
  if (b.date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date)) throw new Error('Data inválida.');
    const d = new Date(b.date + 'T12:00:00');
    if (isNaN(d) || d > new Date(Date.now() + 864e5) || d.getFullYear() < 1900) throw new Error('Data inválida.');
    special_date = b.date;
  }
  if (!special_date && !['natal', 'maes'].includes(occasion)) throw new Error('Escolha a data.');
  const special_time = /^\d{2}:\d{2}$/.test(b.time || '') ? b.time : null;
  const message = str(b.message, 500);
  if (!message) throw new Error('Escreva a mensagem.');
  const vt = str(b.verse && b.verse.text, 280), vr = str(b.verse && b.verse.ref, 40);
  const verse = vt ? { text: vt, ref: vr } : null;
  let song = null;
  const s = b.song || {};
  const httpsFrom = (url, re) => (typeof url === 'string' && re.test(url) ? url.slice(0, 500) : null);
  if (s.src === 'apple' && /^\d{1,15}$/.test(s.id || '')) {
    const preview = httpsFrom(s.preview, /^https:\/\/[a-z0-9.-]+\.(?:apple|mzstatic)\.com\//);
    if (preview) song = { src: 'apple', id: s.id, name: str(s.name, 200), artist: str(s.artist, 200),
      image: httpsFrom(s.image, /^https:\/\/[a-z0-9.-]+\.mzstatic\.com\//), preview,
      link: httpsFrom(s.link, /^https:\/\/music\.apple\.com\//) };
  } else if (s.src === 'spotify' && /^[A-Za-z0-9]{22}$/.test(s.id || '')) {
    song = { src: 'spotify', id: s.id, name: str(s.name, 200), artist: str(s.artist, 200),
      image: httpsFrom(s.image, /^https:\/\/[a-z0-9.-]*(?:scdn\.co|spotifycdn\.com)\//) };
  }
  const email = str(b.email, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Informe um e-mail válido.');
  const photos = Array.isArray(b.photos) ? b.photos.slice(0, 5) : [];
  for (const p of photos) {
    if (typeof p !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/.test(p)) throw new Error('Foto em formato inválido.');
    if (p.length > 2_000_000) throw new Error('Uma das fotos é grande demais.');
  }
  return { occasion, to_name, from_name, special_date, special_time, message, verse, song, buyer_email: email, photos };
}

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const id = String(req.query?.id || new URL(req.url, 'http://x').searchParams.get('id') || '');
      if (!UUID.test(id)) return send(res, 400, { error: 'id inválido' });
      const { data, error } = await db().from('presentes').select('status, slug').eq('id', id).maybeSingle();
      if (error) throw error;
      if (!data) return send(res, 404, { error: 'não encontrado' });
      return send(res, 200, data, { 'Cache-Control': 'no-store' });
    }
    if (req.method !== 'POST') return send(res, 405, { error: 'Método não permitido' });
    const checkoutBase = process.env.CAKTO_CHECKOUT_URL;
    if (!checkoutBase) return send(res, 500, { error: 'Pagamento ainda não configurado.' });

    let g;
    try { g = clean(await readJson(req)); } catch (e) { return send(res, 400, { error: e.message }); }

    const id = randomUUID(), slug = slugify(g.to_name), sb = db();
    const urls = [];
    for (let i = 0; i < g.photos.length; i++) {
      const [, mime, b64] = g.photos[i].match(/^data:(image\/\w+);base64,(.+)$/);
      const ext = mime.split('/')[1].replace('jpeg', 'jpg');
      const path = `${id}/${i + 1}.${ext}`;
      const { error } = await sb.storage.from(BUCKET).upload(path, Buffer.from(b64, 'base64'), { contentType: mime, upsert: true });
      if (error) throw error;
      urls.push(sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
    }
    const { error } = await sb.from('presentes').insert({ id, slug, status: 'pending', ...g, photos: urls });
    if (error) throw error;

    const checkout = checkoutBase + (checkoutBase.includes('?') ? '&' : '?') + 'callback=' + id + '&sck=' + id + '&email=' + encodeURIComponent(g.buyer_email);
    return send(res, 201, { id, slug, checkout });
  } catch (e) {
    console.error('gifts', e);
    return send(res, 500, { error: 'Não foi possível salvar o presente agora. Tente de novo.' });
  }
}
