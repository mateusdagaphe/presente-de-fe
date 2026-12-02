// Renderização da página do presente (usada na prévia e na página pública).
(function () {
  const OCC = {
    natal: { t: 'Natal', head: 'Feliz e santo Natal', c: 'de bênçãos juntos', bless: n => `Que o Menino Jesus nasça de novo no seu coração, ${n}, e encha a sua casa de paz.` },
    batismo: { t: 'Batismo', head: 'Você é filho(a) amado(a) de Deus', c: 'como filho(a) de Deus', bless: n => `Que a graça do seu batismo te acompanhe todos os dias, ${n}.` },
    casamento: { t: 'Casamento', head: 'O que Deus uniu', c: 'unidos diante de Deus', bless: n => `Que Deus abençoe a nossa família, ${n}, hoje e sempre.` },
    comunhao: { t: '1ª Comunhão', head: 'Jesus mora em você', c: 'desde que recebeu Jesus', bless: n => `Que Jesus Eucarístico te guarde no caminho, ${n}.` },
    aniver: { t: 'Aniversário', head: 'Feliz aniversário', c: 'de vida, presente de Deus', bless: n => `Que Deus te dê muitos anos de vida e de fé, ${n}.` },
    maes: { t: 'Dia das Mães', head: 'Obrigado por tudo, mãe', c: 'de amor de mãe', bless: n => `Que Nossa Senhora cubra você com o seu manto, ${n}.` }
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const xmas = () => { const n = new Date(); const y = n.getMonth() === 11 && n.getDate() > 25 ? n.getFullYear() + 1 : n.getFullYear(); return new Date(y, 11, 25); };
  const CROSS = (c, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 3v18M7 8.5h10"/></svg>`;
  const PLAY = '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>';
  const PAUSE = '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h4v16H7zM13 4h4v16h-4z" fill="currentColor"/></svg>';

  function since(dateStr, time) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const a = new Date(y, m - 1, d);
    if (time && /^\d{2}:\d{2}$/.test(time)) { const [h, mi] = time.split(':'); a.setHours(+h, +mi); }
    const n = new Date();
    let yy = n.getFullYear() - a.getFullYear(), mm = n.getMonth() - a.getMonth(), dd = n.getDate() - a.getDate();
    if (dd < 0) { mm--; dd += new Date(n.getFullYear(), n.getMonth(), 0).getDate(); }
    if (mm < 0) { yy--; mm += 12; }
    const ms = Math.max(0, n - a) % 864e5;
    return [[yy, 'anos'], [mm, 'meses'], [dd, 'dias'], [Math.floor(ms / 36e5), 'horas'], [Math.floor(ms % 36e5 / 6e4), 'minutos'], [Math.floor(ms % 6e4 / 1e3), 'segundos']];
  }
  function until() {
    const t = Math.max(0, xmas() - new Date());
    return [[Math.floor(t / 864e5), 'dias'], [Math.floor(t % 864e5 / 36e5), 'horas'], [Math.floor(t % 36e5 / 6e4), 'minutos'], [Math.floor(t % 6e4 / 1e3), 'segundos']];
  }
  function counter(d) {
    const o = OCC[d.occ] || OCC.natal;
    const arr = d.date ? since(d.date, d.time) : (d.occ === 'natal' ? until() : null);
    if (!arr) return '';
    const pad = x => String(x).padStart(2, '0');
    const six = arr.length === 6;
    return `<div class="g-cnt${six ? ' six' : ''}" style="grid-template-columns:repeat(${six ? 3 : 4},minmax(0,1fr))">${arr.map(([n, l]) => `<div><b>${['anos', 'meses', 'dias'].includes(l) ? n : pad(n)}</b><span>${l}</span></div>`).join('')}</div><div class="g-cl">${d.date ? o.c : 'para o Natal'}</div>`;
  }
  function html(d, opts = {}) {
    const o = OCC[d.occ] || OCC.natal, to = d.to || 'você';
    const v = d.verse || {};
    const photos = d.photos || [];
    const song = d.song && d.song.id ? d.song : null;
    let player = '';
    if (song && song.src === 'spotify' && opts.embed !== false) {
      player = `<iframe class="g-sp" title="Música: ${esc(song.name)}" src="https://open.spotify.com/embed/track/${encodeURIComponent(song.id)}?utm_source=generator" height="80" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
    } else if (song) {
      const canPlay = song.src === 'apple' && song.preview && opts.embed !== false;
      player = `<div class="g-pl">${song.image ? `<img src="${esc(song.image)}" alt="">` : '<i></i>'}<div style="flex:1;min-width:0"><b>${esc(song.name)}</b><span>${esc(song.artist || '')}${canPlay ? ' · trecho de 30 s' : ''}</span></div>
        ${canPlay ? `<button type="button" class="g-play" aria-label="Tocar a música">${PLAY}</button><audio preload="none" src="${esc(song.preview)}"></audio>` : ''}</div>
        ${canPlay && song.link ? `<a class="g-am" href="${esc(song.link)}" target="_blank" rel="noopener">Ouvir completa no Apple Music</a>` : ''}`;
    }
    const pic = photos.length
      ? `<div class="g-ph"><img src="${esc(photos[0])}" alt="Foto do presente"></div>${photos.length > 1 ? `<div class="g-dots" aria-hidden="true">${photos.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}`
      : `<div class="g-ph" style="aspect-ratio:16/10">${CROSS('#E8C88C', 54)}</div>`;
    return `<div class="g-k">Um presente de fé para</div><h2 class="g-to">${esc(to)}</h2>
    ${pic}
    <h3 class="g-h">${o.head}</h3><div class="g-live">${counter(d)}</div>
    ${d.message ? `<p class="g-msg">${esc(d.message)}</p>` : ''}
    <div class="g-from">${esc(d.from)}</div>
    ${v.text ? `<div class="g-vs">${CROSS('#B8873B', 18)}<div>${esc(v.text)}</div>${v.ref ? `<small>${esc(v.ref)}</small>` : ''}</div>` : ''}
    <p class="g-bl">${esc(o.bless(to))}</p>
    ${player}
    <p class="g-ft">Presente de Fé · <a href="https://presente.teatrodabiblia.online/" target="_blank" rel="noopener">crie um para quem você ama</a></p>`;
  }
  function cover(d) {
    return `<div class="g-cover">${'<div class="g-seal">' + CROSS('#E8C88C', 30) + '</div>'}<p>Você recebeu um presente de fé</p><h2>${esc(d.to || 'Para você')}</h2><button type="button" class="g-open">Abrir presente</button></div>`;
  }
  function start(root, d) {
    const timers = [];
    timers.push(setInterval(() => { const el = root.querySelector('.g-live'); if (el) el.innerHTML = counter(d); }, 1000));
    const photos = d.photos || [];
    if (photos.length > 1) {
      let i = 0;
      timers.push(setInterval(() => {
        const img = root.querySelector('.g-ph img'); if (!img) return;
        i = (i + 1) % photos.length; img.style.opacity = 0;
        setTimeout(() => { img.src = photos[i]; img.style.opacity = 1; }, 300);
        root.querySelectorAll('.g-dots i').forEach((dot, k) => dot.classList.toggle('on', k === i));
      }, 3500));
    }
    const audio = root.querySelector('audio'), btn = root.querySelector('.g-play');
    const sync = () => { if (btn) { btn.innerHTML = audio.paused ? PLAY : PAUSE; btn.setAttribute('aria-label', audio.paused ? 'Tocar a música' : 'Pausar a música'); } };
    const play = () => { if (audio) audio.play().then(sync).catch(sync); };
    if (audio && btn) {
      btn.addEventListener('click', () => { if (audio.paused) play(); else { audio.pause(); sync(); } });
      audio.addEventListener('ended', sync); audio.addEventListener('pause', sync);
    }
    const c = root.querySelector('.g-cover');
    if (c) { const b = c.querySelector('.g-open'); b.addEventListener('click', () => { c.classList.add('open'); play(); }); }
    return () => { timers.forEach(clearInterval); if (audio) audio.pause(); };
  }
  window.Gift = { OCC, html, cover, start, esc };
})();
