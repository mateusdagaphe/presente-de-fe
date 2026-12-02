// Renderização da página do presente (usada na prévia e na página pública).
(function () {
  const OCC = {
    natal: { t: 'Natal', head: 'Feliz Natal', c: 'dias de bênçãos juntos', bless: n => `Que o Menino Jesus nasça de novo no seu coração, ${n}, e encha a sua casa de paz.` },
    batismo: { t: 'Batismo', head: 'Você é filho(a) de Deus', c: 'como filho(a) de Deus', bless: n => `Que a graça do seu batismo te acompanhe todos os dias, ${n}.` },
    casamento: { t: 'Casamento', head: 'O que Deus uniu', c: 'unidos diante de Deus', bless: n => `Que Deus abençoe a nossa família, ${n}, hoje e sempre.` },
    comunhao: { t: '1ª Comunhão', head: 'Jesus mora em você', c: 'desde que recebeu Jesus', bless: n => `Que Jesus Eucarístico te guarde no caminho, ${n}.` },
    aniver: { t: 'Aniversário', head: 'Feliz aniversário', c: 'de vida, presente de Deus', bless: n => `Que Deus te dê muitos anos de vida e de fé, ${n}.` },
    maes: { t: 'Dia das Mães', head: 'Obrigado, mãe', c: 'de amor de mãe', bless: n => `Que Nossa Senhora cubra você com o seu manto, ${n}.` }
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const xmas = () => { const n = new Date(); const y = n.getMonth() === 11 && n.getDate() > 25 ? n.getFullYear() + 1 : n.getFullYear(); return new Date(y, 11, 25); };

  function since(dateStr, time) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const a = new Date(y, m - 1, d);
    if (time && /^\d{2}:\d{2}$/.test(time)) { const [h, mi] = time.split(':'); a.setHours(+h, +mi); }
    const n = new Date();
    let yy = n.getFullYear() - a.getFullYear(), mm = n.getMonth() - a.getMonth(), dd = n.getDate() - a.getDate();
    if (dd < 0) { mm--; dd += new Date(n.getFullYear(), n.getMonth(), 0).getDate(); }
    if (mm < 0) { yy--; mm += 12; }
    const ms = Math.max(0, n - a) % 864e5;
    return [[yy, 'anos'], [mm, 'meses'], [dd, 'dias'], [Math.floor(ms / 36e5), 'horas'], [Math.floor(ms % 36e5 / 6e4), 'min'], [Math.floor(ms % 6e4 / 1e3), 'seg']];
  }
  function until() {
    const t = Math.max(0, xmas() - new Date());
    return [[Math.floor(t / 864e5), 'dias'], [Math.floor(t % 864e5 / 36e5), 'horas'], [Math.floor(t % 36e5 / 6e4), 'min'], [Math.floor(t % 6e4 / 1e3), 'seg']];
  }
  function counter(d) {
    const o = OCC[d.occ] || OCC.natal;
    const arr = d.date ? since(d.date, d.time) : (d.occ === 'natal' ? until() : null);
    if (!arr) return '';
    const pad = x => String(x).padStart(2, '0');
    const cols = arr.length === 6 ? 3 : 4;
    return `<div class="g-cnt" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${arr.map(([n, l]) => `<div><b>${['anos', 'meses', 'dias'].includes(l) ? n : pad(n)}</b><span>${l}</span></div>`).join('')}</div><div class="g-cl">${d.date ? o.c : 'para o Natal'}</div>`;
  }
  function html(d, opts = {}) {
    const o = OCC[d.occ] || OCC.natal, to = d.to || 'você';
    const v = d.verse || {};
    const star = '<svg width="84" height="84" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6l9 33 33 11-33 11-9 33-9-33L8 50l33-11z" fill="#E9B949"/></svg>';
    const photos = d.photos || [];
    const song = d.song && d.song.id ? d.song : null;
    let player = '';
    if (song && song.src === 'spotify' && opts.embed !== false) {
      player = `<iframe class="g-sp" title="Música: ${esc(song.name)}" src="https://open.spotify.com/embed/track/${encodeURIComponent(song.id)}?utm_source=generator&theme=0" height="80" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
    } else if (song) {
      const canPlay = song.src === 'apple' && song.preview && opts.embed !== false;
      player = `<div class="g-pl">${song.image ? `<img src="${esc(song.image)}" alt="">` : ''}<div style="flex:1"><b>${esc(song.name)}</b><span>${esc(song.artist || '')}${canPlay ? ' · trecho de 30 s' : ''}</span></div>
        ${canPlay ? `<button type="button" class="g-play" aria-label="Tocar a música">▶</button><audio preload="none" src="${esc(song.preview)}"></audio>` : '<i></i>'}</div>
        ${canPlay && song.link ? `<a class="g-am" href="${esc(song.link)}" target="_blank" rel="noopener">Ouvir completa no Apple Music</a>` : ''}`;
    }
    return `<div class="g-k">Um presente de fé para</div><h2 class="g-to">${esc(to)}</h2>
    <div class="g-ph">${photos.length ? `<img src="${esc(photos[0])}" alt="Foto do presente">` : star}</div>
    <h3 class="g-h">${o.head}</h3><div class="g-live">${counter(d)}</div>
    ${d.message ? `<p class="g-msg">"${esc(d.message)}"</p>` : ''}
    <div class="g-from">${esc(d.from)}</div>
    ${v.text ? `<div class="g-vs"><div>"${esc(v.text)}"</div>${v.ref ? `<small>${esc(v.ref)}</small>` : ''}</div>` : ''}
    <p class="g-bl">${esc(o.bless(to))}</p>
    ${player}
    <p class="g-ft">Feito com carinho no <b>@teatrodabiblia</b><br><a href="https://presente.teatrodabiblia.online/" target="_blank" rel="noopener">Crie um presente de fé</a></p>`;
  }
  function start(root, d) {
    const timers = [];
    timers.push(setInterval(() => { const el = root.querySelector('.g-live'); if (el) el.innerHTML = counter(d); }, 1000));
    const photos = d.photos || [];
    if (photos.length > 1) {
      let i = 0;
      timers.push(setInterval(() => { const img = root.querySelector('.g-ph img'); if (!img) return; i = (i + 1) % photos.length; img.src = photos[i]; }, 3000));
    }
    const audio = root.querySelector('audio'), btn = root.querySelector('.g-play');
    const sync = () => { if (btn) { btn.textContent = audio.paused ? '▶' : '❚❚'; btn.setAttribute('aria-label', audio.paused ? 'Tocar a música' : 'Pausar a música'); } };
    const play = () => { if (audio) audio.play().then(sync).catch(sync); };
    if (audio && btn) {
      btn.addEventListener('click', () => { if (audio.paused) play(); else { audio.pause(); sync(); } });
      audio.addEventListener('ended', sync); audio.addEventListener('pause', sync);
    }
    const c = root.querySelector('.curt');
    if (c) c.addEventListener('click', () => { c.classList.add('open'); play(); });
    timers.push(null);
    const cleanup = () => { if (audio) audio.pause(); };
    root.__giftCleanup = cleanup;
    return () => { timers.forEach(t => t && clearInterval(t)); cleanup(); };
  }
  window.Gift = { OCC, html, start, esc };
})();
