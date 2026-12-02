import { db, send, toGift } from './_lib.js';

export default async function handler(req, res) {
  try {
    const slug = String(req.query?.slug || new URL(req.url, 'http://x').searchParams.get('slug') || '');
    if (!/^[a-z0-9-]{3,60}$/.test(slug)) return send(res, 400, { error: 'inválido' });
    const { data, error } = await db().from('presentes').select('*').eq('slug', slug).maybeSingle();
    if (error) throw error;
    if (!data || data.status === 'cancelled') return send(res, 404, { error: 'não encontrado' });
    if (data.status !== 'paid') return send(res, 403, { status: 'pending' }, { 'Cache-Control': 'no-store' });
    return send(res, 200, { gift: toGift(data) }, { 'Cache-Control': 'public, max-age=60' });
  } catch (e) {
    console.error('public', e);
    return send(res, 500, { error: 'erro' });
  }
}
