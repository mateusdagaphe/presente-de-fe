import { createClient } from '@supabase/supabase-js';

let client = null;
export function db() {
  if (!client) {
    const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error('Supabase não configurado (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).');
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}

export const SITE = () => (process.env.SITE_URL || 'https://presente.teatrodabiblia.online').replace(/\/$/, '');
export const BUCKET = 'presentes';

export function send(res, status, body, headers = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(body));
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

// Converte o registro do banco para o formato que a página do presente usa.
export function toGift(row) {
  return {
    occ: row.occasion, to: row.to_name, from: row.from_name,
    date: row.special_date, time: row.special_time || '',
    photos: row.photos || [], song: row.song || null,
    message: row.message || '', verse: row.verse || null
  };
}

export function slugify(name) {
  const base = String(name || 'presente').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'presente';
  const rnd = Array.from({ length: 6 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('');
  return `${base}-${rnd}`;
}
