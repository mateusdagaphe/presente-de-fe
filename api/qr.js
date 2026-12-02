import QRCode from 'qrcode';
import { SITE } from './_lib.js';

export default async function handler(req, res) {
  const u = new URL(req.url, 'http://x');
  const slug = String(req.query?.slug || u.searchParams.get('slug') || '');
  if (!/^[a-z0-9-]{3,60}$/.test(slug)) { res.statusCode = 400; return res.end('slug inválido'); }
  const png = await QRCode.toBuffer(`${SITE()}/p/${slug}`, { width: 1024, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#1E1230', light: '#FFFFFF' } });
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  if (req.query?.download || u.searchParams.get('download')) res.setHeader('Content-Disposition', `attachment; filename="presente-de-fe-${slug}.png"`);
  res.end(png);
}
