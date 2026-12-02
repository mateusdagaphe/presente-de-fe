(function () {
  const { OCC, esc } = window.Gift;
  const STEPS = {
    natal: ['Para quem é este presente de Natal?', 'Uma data especial de vocês (opcional)', 'Sem data, o contador mostra quanto falta para o Natal.'],
    batismo: ['De quem é o batismo?', 'Quando foi o batismo?', 'O dia em que Deus chamou pelo nome.'],
    casamento: ['Para quem é o presente?', 'Quando vocês se casaram na Igreja?', 'A data do sim diante do altar.'],
    comunhao: ['Quem fez a Primeira Comunhão?', 'Quando recebeu Jesus pela primeira vez?', 'A data da Primeira Comunhão.'],
    aniver: ['Quem está fazendo aniversário?', 'Quando nasceu?', 'Cada dia de vida é um presente de Deus.'],
    maes: ['Para qual mãe é o presente?', 'Uma data especial (opcional)', 'Por exemplo, o dia em que ela virou mãe.']
  };
  const OPTIONAL_DATE = ['natal', 'maes'];
  const TONES = {
    'Gratidão': n => `${n}, agradeço a Deus todos os dias por ter você na minha vida. Você é um presente que Ele me deu.`,
    'Bênção': n => `Que o Senhor te abençoe e te guarde, ${n}. Que Ele faça brilhar sobre você a sua face e te dê a paz.`,
    'Saudade': n => `Mesmo de longe, ${n}, você está em todas as minhas orações. Rezo por você todos os dias.`,
    'Orgulho': n => `${n}, ver você crescer na fé é uma das maiores alegrias da minha vida. Tenho muito orgulho de você.`,
    'Oração': n => `Senhor, eu te entrego a vida de ${n}. Guarda, protege e ilumina cada passo.`,
    'Para sempre': n => `O que Deus uniu, nada separa. Obrigado por cada dia ao seu lado, ${n}.`
  };
  const VS = [['Números 6,24', 'O Senhor te abençoe e te guarde.'], ['Lucas 2,11', 'Hoje nasceu para vós um Salvador, que é o Cristo Senhor.'], ['Salmo 23,1', 'O Senhor é meu pastor, nada me faltará.'], ['Isaías 43,4', 'Tu és precioso aos meus olhos, e eu te amo.'], ['Jeremias 29,11', 'Eu conheço os planos que tenho para vós: planos de paz.'], ['1 Coríntios 13,13', 'Permanecem a fé, a esperança e a caridade; a maior delas é a caridade.']];
  const SUGGEST = ['Noite Feliz', 'Ave Maria', 'Segura na Mão de Deus', 'A Barca'];
  const MES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const PRICE = 'R$ 19,90';
  const v = document.getElementById('v');
  const now = new Date();
  let D = { occ: 'natal', to: '', from: '', date: null, time: '', photos: [], song: null, message: '', tone: '', vs: 0, ownT: '', ownR: '', email: '' };
  let cal = { y: now.getFullYear(), m: now.getMonth() }, stop = () => {}, poll = null;
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, x) { try { localStorage.setItem(k, JSON.stringify(x)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };

  const xmas = () => { const y = now.getMonth() === 11 && now.getDate() > 25 ? now.getFullYear() + 1 : now.getFullYear(); return new Date(y, 11, 25); };
  const days = Math.ceil((xmas() - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
  document.getElementById('bar').innerHTML = days > 0 ? `Natal em <b>${days} dias</b> · crie hoje e receba o QR Code na hora` : 'Crie hoje e receba o QR Code na hora';
  const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const verse = () => D.vs === 'own' ? { ref: D.ownR.trim(), text: D.ownT.trim() } : { ref: VS[D.vs][0], text: VS[D.vs][1] };
  const gdata = () => ({ occ: D.occ, to: D.to.trim(), from: D.from.trim(), date: D.date, time: D.time, photos: D.photos, song: D.song, message: D.message.trim(), verse: verse() });
  const phone = (d, cover, embed) => `<div class="phone"><div class="screen"><div class="g-pg">${window.Gift.html(d, { embed })}</div>${cover ? window.Gift.cover(d) : ''}</div></div>`;
  const CHECK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B8873B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const DEMO = { occ: 'casamento', to: 'Lúcia e José', from: 'Seus filhos e netos', date: '1985-05-18', time: '', photos: [], song: { id: 'demo', name: 'Ave Maria', artist: 'Exemplo' }, message: 'Quarenta anos de sim, todos os dias. Obrigado por nos ensinarem que o amor de vocês sempre passou por Deus.', verse: { ref: '1 Coríntios 13,13', text: VS[5][1] } };

  function go(k) { stop(); clearInterval(poll); if (window.__pv) window.__pv.pause(); (R[k] || home)(); window.scrollTo(0, 0); const h = v.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  function bind() { v.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go)); }
  document.getElementById('home').onclick = () => go('home');
  document.getElementById('hcta').onclick = () => go('w1');

  function home() {
    const pend = store.get('presente_pendente');
    v.innerHTML = `${pend ? `<div style="max-width:1160px;margin:0 auto;padding:0 max(5vw,16px)"><div class="sum" style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between">Seu presente para <b>${esc(pend.to)}</b> está aguardando o pagamento. <button class="btn sm" id="resume">Ver meu presente</button></div></div>` : ''}
      <section class="hero"><div>
      <h1>Um presente de fé que se abre com o celular.</h1>
      <p class="lead">Foto, música, uma mensagem do coração, um versículo e uma bênção, numa página só de quem você ama. Entregue por QR Code, na hora.</p>
      <div class="ctas"><button class="btn" data-go="w1">Criar meu presente</button><span class="small">R$ 19,90 · pronto em 5 minutos</span></div>
      <div class="trust"><span>${CHECK}Veja como fica antes de pagar</span><span>${CHECK}Pix ou cartão</span><span>${CHECK}Fica no ar para sempre</span></div>
      </div><div class="stage">${phone(DEMO, false, false)}<p class="cap">Exemplo: presente de bodas</p></div></section>
      <section style="background:var(--soft)"><div class="band" style="padding-top:56px;padding-bottom:56px"><h2>Para cada momento da fé</h2><p class="sub2">Natal, batizado, casamento, Primeira Comunhão, aniversário e Dia das Mães.</p>
      <div class="chips">${Object.values(OCC).map(o => `<span class="chip">${o.t}</span>`).join('')}</div></div></section>
      <section class="band"><h2>Pronto em três passos</h2><p class="sub2">Sem aplicativo, sem cadastro. Você monta pelo celular e recebe na hora.</p><div class="steps">
      <div class="st"><b>1</b><h3>Você monta</h3><p>Nomes, data, fotos, música, mensagem e versículo. Leva menos de cinco minutos.</p></div>
      <div class="st"><b>2</b><h3>Confere tudo</h3><p>Você abre o presente do jeito que a pessoa vai ver e só então paga.</p></div>
      <div class="st"><b>3</b><h3>Entrega com o QR Code</h3><p>Cole num cartão, num terço ou numa caixinha. Ao escanear, o presente se abre.</p></div></div></section>
      <section class="band" style="max-width:760px;padding-top:24px"><h2>Perguntas frequentes</h2><div style="margin-top:24px">
      <details><summary>O presente fica no ar para sempre?</summary><p>Sim. Você paga uma vez e a página fica no ar, sem mensalidade.</p></details>
      <details><summary>Funciona em qualquer celular?</summary><p>Sim. É só apontar a câmera para o QR Code. Não precisa baixar aplicativo.</p></details>
      <details><summary>Em quanto tempo recebo?</summary><p>Assim que o pagamento é aprovado, o QR Code aparece na tela e chega no seu e-mail. No Pix, costuma levar poucos segundos.</p></details>
      <details><summary>Posso escolher qualquer música?</summary><p>Sim: um louvor, um canto da Missa ou a música de vocês. Você busca pelo nome e um trecho toca quando o presente é aberto. Também dá para colar um link do Spotify.</p></details>
      <details><summary>Posso escrever meu próprio versículo?</summary><p>Pode. Há sugestões prontas, mas você pode escrever o versículo que marcou a história de vocês.</p></details></div></section>
      <section class="band cta"><h2>O presente mais bonito é o que fala de Deus.</h2><p style="margin:12px 0 26px">Crie agora. Leva menos de cinco minutos.</p><button class="btn gold" data-go="w1">Criar meu presente</button></section>
      <footer class="foot"><span>Presente de Fé · um projeto do Teatro da Bíblia</span><span>Pagamento seguro pela Cakto</span></footer>`;
    bind(); stop = window.Gift.start(v, DEMO);
    const r = document.getElementById('resume'); if (r) r.onclick = () => wait(pend);
  }

  function wz(n, title, sub, body, ok) {
    v.innerHTML = `<div class="wzbg"><section class="wz"><div class="wtop"><button class="back" aria-label="Voltar" data-go="${n === 1 ? 'home' : 'w' + (n - 1)}">←</button><div class="dots">${[1, 2, 3, 4, 5].map(i => `<i class="${i < n ? 'done' : i === n ? 'on' : ''}"></i>`).join('')}</div><span class="small">${n} de 5</span></div>
      <div class="wcard"><h1>${title}</h1><p class="sub">${sub}</p>${body}<button class="btn w" id="nx" style="margin-top:28px">${n === 5 ? 'Ver como ficou' : 'Continuar'}</button></div></section></div>`;
    bind();
    const nx = document.getElementById('nx'); const chk = () => { nx.disabled = !ok(); }; chk();
    v.querySelector('.wcard').addEventListener('input', chk);
    nx.onclick = () => go(n === 5 ? 'prev' : 'w' + (n + 1));
    return chk;
  }
  function w1() {
    const chk = wz(1, STEPS[D.occ][0], 'Escolha a ocasião e os nomes. Apelidos funcionam.', `<div class="chips" id="oc">${Object.entries(OCC).map(([k, x]) => `<button class="chip" data-k="${k}" aria-pressed="${D.occ === k}">${x.t}</button>`).join('')}</div>
      <label for="to">Nome de quem vai receber</label><input id="to" value="${esc(D.to)}" maxlength="40" placeholder="Ex.: Mãe, Dona Lúcia, Miguel">
      <label for="fr">Assinado por</label><input id="fr" value="${esc(D.from)}" maxlength="60" placeholder="Ex.: Seu filho, Lucas">`, () => D.to.trim() && D.from.trim());
    v.querySelectorAll('#oc .chip').forEach(b => b.onclick = () => { D.occ = b.dataset.k; if (!OPTIONAL_DATE.includes(D.occ) && !D.date) cal = { y: now.getFullYear() - 10, m: now.getMonth() }; w1(); });
    document.getElementById('to').oninput = e => { D.to = e.target.value; chk(); };
    document.getElementById('fr').oninput = e => { D.from = e.target.value; chk(); };
  }
  function w2() {
    const opt = OPTIONAL_DATE.includes(D.occ);
    const first = new Date(cal.y, cal.m, 1).getDay(), n = new Date(cal.y, cal.m + 1, 0).getDate();
    let cells = '';
    for (let i = 0; i < first; i++) cells += '<i></i>';
    for (let d = 1; d <= n; d++) {
      const fut = new Date(cal.y, cal.m, d) > now, sel = D.date === iso(cal.y, cal.m, d), td = cal.y === now.getFullYear() && cal.m === now.getMonth() && d === now.getDate();
      cells += `<button data-d="${d}" class="${sel ? 'sel' : ''} ${td ? 'today' : ''}" ${fut ? 'disabled' : ''} aria-label="${d} de ${MES[cal.m]} de ${cal.y}">${d}</button>`;
    }
    const ys = []; for (let y = now.getFullYear(); y >= 1930; y--) ys.push(`<option ${y === cal.y ? 'selected' : ''}>${y}</option>`);
    const sd = D.date ? D.date.split('-').map(Number) : null;
    wz(2, STEPS[D.occ][1], STEPS[D.occ][2], `<div class="cal"><div class="calh"><button aria-label="Mês anterior" id="pm">‹</button><select id="ms" aria-label="Mês">${MES.map((m, i) => `<option value="${i}" ${i === cal.m ? 'selected' : ''}>${m}</option>`).join('')}</select><select id="ys" aria-label="Ano">${ys.join('')}</select><button aria-label="Próximo mês" id="nm">›</button></div>
      <div class="grid">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<span>${x}</span>`).join('')}${cells}</div></div>
      <label for="tm">Incluir horário exato (opcional)</label><input id="tm" type="time" value="${esc(D.time)}">
      <p class="small" style="margin-top:8px">${sd ? `Data escolhida: ${sd[2]} de ${MES[sd[1] - 1]} de ${sd[0]}` : 'Nenhuma data escolhida.'} ${opt && D.date ? '<button class="chip" id="clr" style="margin-left:6px">Limpar</button>' : ''}</p>`, () => opt || !!D.date);
    document.getElementById('pm').onclick = () => { cal.m--; if (cal.m < 0) { cal.m = 11; cal.y--; } w2(); };
    document.getElementById('nm').onclick = () => { if (new Date(cal.y, cal.m + 1, 1) > now) return; cal.m++; if (cal.m > 11) { cal.m = 0; cal.y++; } w2(); };
    document.getElementById('ms').onchange = e => { cal.m = +e.target.value; w2(); };
    document.getElementById('ys').onchange = e => { cal.y = +e.target.value; w2(); };
    document.getElementById('tm').onchange = e => { D.time = e.target.value; };
    const c = document.getElementById('clr'); if (c) c.onclick = () => { D.date = null; w2(); };
    v.querySelectorAll('.grid button').forEach(b => b.onclick = () => { D.date = iso(cal.y, cal.m, +b.dataset.d); w2(); });
  }
  function shrink(file) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => { const s = Math.min(1, 1280 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.82)); };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); };
      img.src = url;
    });
  }
  let sTimer = null;
  function w3() {
    wz(3, 'As fotos e a música', 'Fotos são opcionais (até 5). A música começa a tocar quando o presente é aberto.', `
      <label class="drop" for="pf">Escolher fotos<br><span class="small" style="font-weight:400">JPEG, PNG ou HEIC · até 5 fotos</span><input id="pf" type="file" accept="image/*" multiple></label>
      <p class="err" id="pe" role="alert"></p>
      <div class="thumbs">${D.photos.map((p, i) => `<div><img src="${p}" alt="Foto ${i + 1}"><button data-rm="${i}" aria-label="Remover foto ${i + 1}">×</button></div>`).join('')}</div>
      <label for="sq">Música (opcional)</label><input id="sq" type="search" placeholder="Buscar música ou artista — ex.: Noite Feliz" autocomplete="off">
      <div class="res" id="rs" aria-live="polite"></div><p class="small" style="margin:10px 0 4px">Sugestões de um toque:</p>
      <div class="chips" style="justify-content:flex-start">${SUGGEST.map(s => `<button class="chip" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <label for="sl">Ou cole o link de uma música do Spotify</label><input id="sl" inputmode="url" placeholder="https://open.spotify.com/track/..." autocomplete="off"><p class="small" id="sm" aria-live="polite" style="min-height:20px;margin:6px 0 0"></p>
      ${D.song ? `<p class="small" style="margin-top:14px">Escolhida: <b>${esc(D.song.name)}</b>${D.song.artist ? ' · ' + esc(D.song.artist) : ''}${D.song.src === 'spotify' ? ' (Spotify)' : ''} <button class="chip" id="ns">Tirar música</button></p>` : ''}`, () => true);
    document.getElementById('pf').onchange = async e => {
      const fs = [...e.target.files].slice(0, 5 - D.photos.length);
      for (const f of fs) { try { D.photos.push(await shrink(f)); } catch (err) { document.getElementById('pe').textContent = 'Não consegui abrir uma das fotos. Tente outra (JPEG ou PNG).'; } }
      w3();
    };
    v.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { D.photos.splice(+b.dataset.rm, 1); w3(); });
    const ns = document.getElementById('ns'); if (ns) ns.onclick = () => { D.song = null; w3(); };
    const sq = document.getElementById('sq'), rs = document.getElementById('rs');
    const search = async q => {
      if (!q) { rs.innerHTML = ''; return; }
      rs.innerHTML = '<p class="small" style="margin:0">Buscando…</p>';
      try {
        const r = await fetch('/api/music?q=' + encodeURIComponent(q)); const j = await r.json();
        if (!r.ok) throw new Error(j.error || 'erro');
        rs.innerHTML = j.tracks.length ? j.tracks.map((t, i) => `<button data-i="${i}">${t.image ? `<img src="${esc(t.image)}" alt="">` : ''}<span>${esc(t.name)}<small>${esc(t.artist)}</small></span></button>`).join('') : '<p class="small" style="margin:0">Nenhuma música encontrada. Tente outro nome.</p>';
        rs.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { D.song = j.tracks[+b.dataset.i]; w3(); });
        rs.querySelectorAll('[data-i]').forEach((b, i) => { const t = j.tracks[i]; if (!t.preview) return; const pv = document.createElement('button'); pv.type = 'button'; pv.className = 'chip'; pv.textContent = 'Ouvir'; pv.setAttribute('aria-label', 'Ouvir trecho de ' + t.name); pv.onclick = ev => { ev.stopPropagation(); const a = window.__pv || (window.__pv = new Audio()); if (a.src === t.preview && !a.paused) { a.pause(); pv.textContent = 'Ouvir'; return; } a.src = t.preview; a.play().catch(() => {}); pv.textContent = 'Pausar'; }; b.after(pv); });
      } catch (e) { rs.innerHTML = '<p class="small" style="margin:0">A busca de músicas não respondeu agora. Tente de novo em instantes.</p>'; }
    };
    sq.oninput = () => { clearTimeout(sTimer); sTimer = setTimeout(() => search(sq.value.trim()), 350); };
    v.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sq.value = b.dataset.s; search(b.dataset.s); });
    const sl = document.getElementById('sl'), sm = document.getElementById('sm');
    sl.oninput = async () => {
      const val = sl.value.trim(); if (!val) { sm.textContent = ''; return; }
      if (!/open\.spotify\.com\/(intl-[a-z-]+\/)?track\//.test(val)) { sm.textContent = 'Cole o link de uma música (no Spotify: Compartilhar › Copiar link da música).'; return; }
      sm.textContent = 'Buscando a música…';
      try { const r = await fetch('/api/music?url=' + encodeURIComponent(val)); const j = await r.json(); if (!r.ok) throw new Error(j.error); D.song = j.track; w3(); }
      catch (e) { sm.textContent = (e && e.message) || 'Não encontrei essa música.'; }
    };
  }
  function w4() {
    const n = D.to.trim() || 'você';
    wz(4, 'Uma mensagem do coração', 'Escreva com suas palavras ou comece por uma sugestão.', `<textarea id="mg" maxlength="500" placeholder="Querida ${esc(n)}, …">${esc(D.message)}</textarea><div class="small" style="text-align:right"><span id="cc">${D.message.length}</span> / 500</div>
      <p class="small" style="text-align:center;font-weight:800;margin:14px 0 8px">Sugestões de início</p><div class="chips">${Object.keys(TONES).map(t => `<button class="chip" data-t="${t}" aria-pressed="${D.tone === t}">${t}</button>`).join('')}</div>`, () => D.message.trim().length > 0);
    const mg = document.getElementById('mg'); mg.oninput = () => { D.message = mg.value; document.getElementById('cc').textContent = D.message.length; };
    v.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { D.tone = b.dataset.t; D.message = TONES[D.tone](n); w4(); });
  }
  function w5() {
    wz(5, 'Um versículo para guardar', 'Escolha um da lista ou escreva o que marcou a história de vocês.', VS.map((x, i) => `<label class="opt"><input type="radio" name="vs" value="${i}" ${D.vs === i ? 'checked' : ''}><span><b>"${x[1]}"</b><br><span class="small">${x[0]}</span></span></label>`).join('') +
      `<label class="opt"><input type="radio" name="vs" value="own" ${D.vs === 'own' ? 'checked' : ''}><span><b>Escrever o versículo de vocês</b></span></label>
      <div id="ow" ${D.vs === 'own' ? '' : 'hidden'}><label for="ot">O versículo</label><textarea id="ot" style="min-height:90px" maxlength="280">${esc(D.ownT)}</textarea><label for="or">Onde está na Bíblia (opcional)</label><input id="or" value="${esc(D.ownR)}" maxlength="40" placeholder="Ex.: 1 Coríntios 13,7"></div>`, () => D.vs !== 'own' || D.ownT.trim().length > 0);
    v.querySelectorAll('input[name=vs]').forEach(r => r.onchange = () => { D.vs = r.value === 'own' ? 'own' : +r.value; document.getElementById('ow').hidden = D.vs !== 'own'; v.querySelector('.wcard').dispatchEvent(new Event('input')); });
    document.getElementById('ot').oninput = e => { D.ownT = e.target.value; };
    document.getElementById('or').oninput = e => { D.ownR = e.target.value; };
  }
  function prev() {
    const d = gdata();
    v.innerHTML = `<div class="wzbg"><section class="wz" style="text-align:center"><h1>Ficou assim</h1><p class="sub">Toque em “Abrir presente”, do jeito que ${esc(d.to)} vai ver.</p><div class="stage" style="padding:24px 12px">${phone(d, true, true)}</div>
      <button class="btn w" style="margin-top:22px" data-go="pay">Liberar meu QR Code · ${PRICE}</button><button class="btn sm w" style="margin-top:10px" data-go="w1">Editar</button></section></div>`;
    bind(); stop = window.Gift.start(v, d);
  }
  function pay() {
    const o = OCC[D.occ];
    v.innerHTML = `<div class="wzbg"><section class="wz"><div class="wtop"><button class="back" aria-label="Voltar" data-go="prev">←</button><h2 style="font-size:28px">Finalizar pedido</h2></div><div class="wcard">
      <div class="sum"><div class="row"><b>Presente de fé para ${esc(D.to)}</b><b>${PRICE}</b></div><div class="small">${o.t} · fica no ar para sempre</div></div>
      <form id="pf2"><label for="em">Seu e-mail (para receber o QR Code)</label><input id="em" type="email" required autocomplete="email" value="${esc(D.email)}" placeholder="voce@email.com">
      <p class="small">Use o mesmo e-mail no pagamento. O QR Code aparece aqui na tela e também chega no seu e-mail.</p>
      <p class="err" id="pe" role="alert"></p>
      <button class="btn w" id="go" type="submit">Ir para o pagamento</button></form>
      </div><p class="small" style="text-align:center;margin-top:14px">Pagamento seguro pela Cakto · Pix ou cartão</p></section></div>`;
    bind();
    document.getElementById('pf2').onsubmit = async e => {
      e.preventDefault();
      D.email = document.getElementById('em').value.trim();
      const b = document.getElementById('go'), pe = document.getElementById('pe');
      b.disabled = true; b.textContent = 'Salvando seu presente…'; pe.textContent = '';
      try {
        const r = await fetch('/api/gifts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...gdata(), email: D.email }) });
        const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Não foi possível salvar.');
        const pend = { id: j.id, slug: j.slug, checkout: j.checkout, to: D.to.trim() };
        store.set('presente_pendente', pend); wait(pend);
      } catch (err) { pe.textContent = err.message || 'Não foi possível salvar. Tente de novo.'; b.disabled = false; b.textContent = 'Ir para o pagamento'; }
    };
  }
  function wait(p) {
    stop(); clearInterval(poll);
    v.innerHTML = `<div class="wzbg"><section class="wz" style="text-align:center"><div class="wcard"><h1>Falta só o pagamento</h1>
      <p class="sub">Seu presente para <b>${esc(p.to)}</b> está salvo. Pague no botão abaixo, que abre em outra aba. Assim que for aprovado, o QR Code aparece aqui sozinho.</p>
      <a class="btn w" href="${esc(p.checkout)}" target="_blank" rel="noopener">Pagar ${PRICE} com Pix ou cartão</a>
      <div class="spin" aria-hidden="true"></div><p class="small" aria-live="polite" id="ws">Aguardando a confirmação do pagamento…</p>
      <p class="small">Se fechar esta página, o QR Code chega no seu e-mail assim que o pagamento for aprovado.</p></div></section></div>`;
    const check = async () => {
      try { const r = await fetch('/api/gifts?id=' + encodeURIComponent(p.id)); const j = await r.json(); if (j.status === 'paid') { clearInterval(poll); store.del('presente_pendente'); done(p); } } catch (e) {}
    };
    poll = setInterval(check, 4000); check();
  }
  function done(p) {
    const url = location.origin + '/p/' + p.slug;
    v.innerHTML = `<div class="wzbg"><section class="wz" style="text-align:center"><div class="wcard"><h1>Seu presente está pronto</h1><p class="sub">Imprima o QR Code e coloque no cartão, no terço ou na caixinha. Ele também foi para o seu e-mail.</p>
      <div class="qr"><img src="/api/qr?slug=${encodeURIComponent(p.slug)}" alt="QR Code do presente"><b style="font:600 20px 'Cormorant Garamond',serif">Aponte a câmera e abra o presente</b><span class="small" style="word-break:break-all">${esc(url)}</span></div>
      <a class="btn w" style="margin-top:16px" href="/api/qr?slug=${encodeURIComponent(p.slug)}&download=1">Baixar o QR Code</a>
      <a class="btn sm w" style="margin-top:10px" href="/cartao.html?s=${encodeURIComponent(p.slug)}" target="_blank" rel="noopener">Imprimir cartão com o QR</a>
      <button class="btn sm w" style="margin-top:10px" id="cp">Copiar o link do presente</button><p class="small" id="cm" style="min-height:20px"></p>
      <a class="btn sm w" href="${esc(url)}" target="_blank" rel="noopener">Abrir o presente</a></div></section></div>`;
    document.getElementById('cp').onclick = async () => { const m = document.getElementById('cm'); try { await navigator.clipboard.writeText(url); m.textContent = 'Link copiado.'; } catch (e) { m.textContent = url; } };
  }
  const R = { home, w1, w2, w3, w4, w5, prev, pay };
  home();
})();
