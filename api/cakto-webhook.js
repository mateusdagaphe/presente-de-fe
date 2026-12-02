import { timingSafeEqual } from 'node:crypto';
import { db, send, readJson, SITE } from './_lib.js';

const APPROVED = ['purchase_approved'];
const CANCELLED = ['refund', 'chargeback', 'purchase_refunded', 'purchase_chargeback'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function same(a, b) {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length > 0 && x.length === y.length && timingSafeEqual(x, y);
}

async function emailBuyer(row) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !row.buyer_email) return false;
  const url = `${SITE()}/p/${row.slug}`, qr = `${SITE()}/api/qr?slug=${row.slug}`;
  const card = `${SITE()}/cartao.html?s=${row.slug}`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;color:#17132A;line-height:1.55">
    <h2 style="font-family:Georgia,serif;font-weight:normal;font-size:26px;color:#17132A">Seu presente de fé para ${esc(row.to_name)} está pronto</h2>
    <p>Imprima o QR Code abaixo e coloque no cartão, no terço ou na caixinha. Quando ${esc(row.to_name)} apontar a câmera, o presente se abre.</p>
    <p style="text-align:center"><img src="${qr}" alt="QR Code do presente" width="240" height="240"></p>
    <p style="text-align:center"><a href="${url}" style="background:#17132A;color:#fff;padding:13px 24px;border-radius:999px;text-decoration:none;font-weight:bold">Abrir o presente</a></p>
    <p>Link do presente: <a href="${url}">${url}</a><br>Baixar o QR Code: <a href="${qr}&download=1">clique aqui</a><br>Cartão pronto para imprimir: <a href="${card}">clique aqui</a></p>
    <p style="color:#6B6680;font-size:13px">Presente de Fé · um projeto do Teatro da Bíblia.</p></div>`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.EMAIL_FROM || 'Presente de Fé <nao-responda@teatrodabiblia.online>', to: [row.buyer_email], subject: `Seu presente de fé para ${row.to_name} está pronto`, html })
  });
  if (!r.ok) { console.error('resend', r.status, await r.text()); return false; }
  return true;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Método não permitido' });
  let body;
  try { body = await readJson(req); } catch (e) { return send(res, 400, { error: 'JSON inválido' }); }

  const secret = process.env.CAKTO_WEBHOOK_SECRET;
  const given = body.secret || req.headers['x-cakto-secret'] || new URL(req.url, 'http://x').searchParams.get('secret');
  if (!secret || !same(given, secret)) return send(res, 401, { error: 'não autorizado' });

  const event = body.event || body.type || '';
  const data = body.data || {};
  const email = String(data.customer?.email || data.email || '').trim().toLowerCase();
  // A Cakto devolve o link usado na compra em data.checkoutUrl, com os parâmetros que mandamos (?callback=<id>)
  let callback = String(data.callback || '');
  if (!UUID.test(callback) && data.checkoutUrl) {
    try { const p = new URL(data.checkoutUrl).searchParams; callback = p.get('callback') || p.get('sck') || ''; } catch (e) {}
  }
  if (!UUID.test(callback) && UUID.test(String(data.sck || ''))) callback = String(data.sck);
  const orderId = String(data.id || data.refId || '');
  const sb = db();

  // Só a oferta principal libera um presente (adicionais/order bumps chegam como eventos separados)
  if (data.offer_type && data.offer_type !== 'main') return send(res, 200, { ok: true, ignored: 'offer_type' });
  const productId = process.env.CAKTO_PRODUCT_ID;
  if (productId && data.product && data.product.id && ![data.product.id, data.product.short_id].includes(productId)) {
    return send(res, 200, { ok: true, ignored: 'product' });
  }

  try {
    // 1) pelo código do presente que vai no link de pagamento; 2) se não vier, pelo e-mail do comprador
    let row = null;
    if (UUID.test(callback)) {
      ({ data: row } = await sb.from('presentes').select('*').eq('id', callback).maybeSingle());
    }
    if (!row && email && APPROVED.includes(event)) {
      ({ data: row } = await sb.from('presentes').select('*').eq('buyer_email', email).eq('status', 'pending')
        .order('created_at', { ascending: false }).limit(1).maybeSingle());
    }
    if (!row && orderId && CANCELLED.includes(event)) {
      ({ data: row } = await sb.from('presentes').select('*').eq('order_id', orderId).maybeSingle());
    }
    if (!row) { console.warn('webhook sem presente', event, callback, email); return send(res, 200, { ok: true, matched: false }); }

    if (APPROVED.includes(event)) {
      let paid = row;
      if (row.status !== 'paid') {
        const { data: upd, error } = await sb.from('presentes').update({ status: 'paid', paid_at: new Date().toISOString(), order_id: orderId || null })
          .eq('id', row.id).neq('status', 'paid').select('*').maybeSingle();
        if (error) throw error;
        paid = upd;
      }
      // Envia o e-mail uma vez; se falhou antes, um reenvio do webhook pela Cakto tenta de novo
      if (paid && paid.status === 'paid' && !paid.email_sent_at) {
        const ok = await emailBuyer(paid).catch(e => { console.error('email', e); return false; });
        if (ok) await sb.from('presentes').update({ email_sent_at: new Date().toISOString() }).eq('id', paid.id);
      }
    } else if (CANCELLED.includes(event)) {
      await sb.from('presentes').update({ status: 'cancelled' }).eq('id', row.id);
    }
    return send(res, 200, { ok: true, matched: true });
  } catch (e) {
    console.error('webhook', e);
    return send(res, 500, { error: 'erro' });
  }
}
