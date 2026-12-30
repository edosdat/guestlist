/* Enregistreur de boucles partagé par les deux applis.
   L'appli hôte appelle pass(T, durée) à chaque début de tour ; les prises sont calées sur cette horloge,
   latence compensée, puis rejouées à l'échantillon près. */
{
const COLS = ['#d9531e', '#e3a62f', '#58a884', '#f3e9d7'], MAX = 8, BINS = 360;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

window.Looper = class {
  // host : { id, open(), start(), playing(), pos() -> 0..1, changed(), say(texte), secs() }
  constructor(root, host) {
    this.h = host; this.root = root; this.layers = []; this.trash = []; this.state = 'idle';
    this.chunks = []; this.last = 0; this.wait = []; this.peak = 0; this.chain = false; this.num = 0;
    this.lat = null; try { this.lat = JSON.parse(localStorage.getItem('looper.lat')); } catch {}
    root.innerHTML = `<div class="lp"><div class="disc"><canvas></canvas><button type="button" class="rec" aria-live="polite">Enregistrer</button></div>
    <div class="lpr">
      <div class="lvl" title="Niveau du micro"><i></i></div>
      <p class="hint"></p>
      <div class="lays"></div>
      <div class="row">
        <button type="button" data-a="undo">Annuler la dernière prise</button><button type="button" data-a="redo">Rétablir</button>
        <button type="button" data-a="chain" aria-pressed="false">Enchaîner les prises</button>
        <button type="button" data-a="wav">Télécharger en WAV</button><button type="button" data-a="clear">Tout effacer</button>
      </div>
      <details><summary>Réglages du micro</summary>
        <label class="lab">Entrée<br><select class="dev" id="lp-dev"><option value="">Micro par défaut</option></select></label>
        <label class="lab">Décalage compensé : <span class="ms"></span><input type="range" class="lat" id="lp-lat" min="0" max="500"></label>
        <p>Si ta guitare revient en retard sur le beat, augmente. Si elle revient en avance, diminue. Ou laisse l’appli mesurer : son sur haut-parleur, micro ouvert, sans jouer.</p>
        <button type="button" data-a="cal" style="margin-top:10px">Mesurer le décalage</button>
      </details>
    </div></div>`;
    this.q = s => root.querySelector(s);
    this.q('.rec').onclick = () => this.rec();
    root.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b) this.act(b.dataset.a, +b.dataset.i); });
    root.addEventListener('input', e => {
      const t = e.target;
      if (t.dataset.vol != null) { const l = this.layers[t.dataset.vol]; l.vol = +t.value; this.gain(l); }
      if (t.className === 'lat') { this.setLat(+t.value / 1000); }
    });
    root.addEventListener('change', e => { if (e.target.className === 'dev') { this.closeMic(); this.dev = e.target.value; this.mic().catch(x => this.fail(x)); } else if (e.target.dataset.vol != null) this.save(); });
    this.cv = this.q('canvas'); this.ro = new ResizeObserver(() => this.disc()); this.ro.observe(this.cv);
    this.draw(); this.restore();
  }
  get busy() { return this.layers.length > 0 || this.state !== 'idle' || this.wait.length > 0; }

  /* ----- Micro ----- */
  async mic() {
    if (this.stream && this.stream.active) return;
    this.closeMic();
    const ac = this.ac = this.h.open(); ac.resume();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw { name: 'NotAllowedError' };
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch {}
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, ...(this.dev ? { deviceId: { exact: this.dev } } : {}) } });
    this.stream = st; const src = this.src = ac.createMediaStreamSource(st);
    const mute = ac.createGain(); mute.gain.value = 0; mute.connect(ac.destination);
    try {
      if (!this.wl) { await ac.audioWorklet.addModule('rec-worklet.js'); this.wl = true; }
      this.node = new AudioWorkletNode(ac, 'rec', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' });
      this.node.port.onmessage = e => this.data(e.data.f, e.data.d);
    } catch {
      this.node = ac.createScriptProcessor(1024, 1, 1); let f = null;
      this.node.onaudioprocess = e => { const n = Math.round(ac.currentTime * ac.sampleRate) - 1024; if (f == null || Math.abs(n - f) > 8192) f = n; this.data(f, new Float32Array(e.inputBuffer.getChannelData(0))); f += 1024; };
    }
    src.connect(this.node); this.node.connect(mute);
    const tr = st.getAudioTracks()[0], s = tr.getSettings ? tr.getSettings() : {};
    tr.onended = () => { this.closeMic(); if (this.state !== 'idle') this.cancel('Le micro a été débranché.'); };
    this.guess = (ac.outputLatency || ac.baseLatency || .02) + (s.latency || .01); if (this.lat == null) this.showLat();
    navigator.mediaDevices.enumerateDevices().then(d => {
      const o = d.filter(x => x.kind === 'audioinput'); if (!o.length) return;
      this.q('.dev').innerHTML = o.map((x, i) => `<option value="${esc(x.deviceId)}" ${x.deviceId === s.deviceId ? 'selected' : ''}>${esc(x.label || 'Entrée ' + (i + 1))}</option>`).join('');
    }).catch(() => {});
    this.draw();
  }
  closeMic() {
    if (this.stream) this.stream.getTracks().forEach(t => { t.onended = null; t.stop(); });
    if (this.src) this.src.disconnect(); if (this.node) { this.node.disconnect(); if (this.node.port) this.node.port.onmessage = null; }
    this.stream = this.src = this.node = null; this.chunks = []; this.last = 0; this.q('.lvl i').style.width = '0';
  }
  fail(e) {
    this.state = 'idle'; this.draw();
    this.h.say(e && e.name === 'NotFoundError' ? 'Aucun micro trouvé. Branche un micro ou une carte son.' : e && e.name === 'NotAllowedError' ? 'Micro bloqué. Autorise-le dans ton navigateur, puis recommence. Il ne marche pas dans l’appli Claude sur mobile.' : 'Le micro n’a pas démarré. Essaie une autre entrée dans les réglages.');
  }
  latency() { return this.lat ?? this.guess ?? .04; }
  setLat(s) { this.lat = s; try { localStorage.setItem('looper.lat', JSON.stringify(s)); } catch {} this.showLat(); }
  showLat() { const m = Math.round(this.latency() * 1000); this.q('.ms').textContent = m + ' ms'; this.q('.lat').value = m; }
  data(f, d) {
    let p = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > p) p = a; }
    this.peak = Math.max(p, this.peak * .85); this.q('.lvl i').style.width = Math.min(100, Math.sqrt(this.peak) * 100) + '%';
    this.q('.lvl').classList.toggle('hot', this.peak > .97);
    this.chunks.push({ f, d }); this.last = f + d.length;
    const sr = this.ac.sampleRate, c = this.cur;
    if (c) { const k = Math.floor((f - (c.T + c.lat) * sr) / (sr * .02)); if (k >= 0) c.pk[k] = Math.max(c.pk[k] || 0, p); }
    // on garde ce dont une prise en cours a besoin, sinon une seconde
    const from = Math.min(c ? c.T * sr : Infinity, ...this.wait.map(w => w.T * sr), this.cal ? this.cal : Infinity, this.last) - sr;
    while (this.chunks.length && this.chunks[0].f + this.chunks[0].d.length < from) this.chunks.shift();
    for (const w of this.wait.slice()) if (this.last >= w.end) { this.wait.splice(this.wait.indexOf(w), 1); this.finish(w); }
  }
  read(from, n) {
    const o = new Float32Array(n);
    for (const { f, d } of this.chunks) { const a = Math.max(from, f), b = Math.min(from + n, f + d.length); if (b > a) o.set(d.subarray(a - f, b - f), a - from); }
    return o;
  }

  /* ----- Prises ----- */
  async rec() {
    if (this.state === 'armed') return this.cancel();
    if (this.state === 'rec') { if (this.h.close && this.h.close()) return; return this.cancel('Prise annulée.'); }
    if (this.state !== 'idle') return;
    if (this.layers.length >= MAX) return this.h.say(`${MAX} prises maximum. Supprimes-en une pour continuer.`);
    this.state = 'open'; this.draw();
    try { await this.mic(); } catch (e) { return this.fail(e); }
    if (this.state !== 'open') return;
    this.state = 'armed'; this.draw();
    if (!this.h.playing() && this.h.start() === false) this.cancel();
  }
  cancel(msg) { this.state = 'idle'; this.cur = null; this.draw(); this.disc(); if (msg) this.h.say(msg); this.h.changed(); }
  // Début de tour prévu à l'instant T. secs = durée du tour qui commence (null : longueur libre)
  pass(T, secs) {
    const ac = this.h.open(); this.T = T; this.secs = secs;
    if (this.cur) this.end(T);
    this.layers.forEach(l => this.play(l));
    if (this.state === 'armed') { this.cur = { T, lat: this.latency(), pk: [] }; this.state = 'rec'; setTimeout(() => this.draw(), Math.max(0, (T - ac.currentTime) * 1000)); }
  }
  end(T) { // la prise en cours finit à T ; T peut être déjà passé
    const c = this.cur, sr = this.ac.sampleRate, n = Math.round((T - c.T) * sr), start = Math.round((c.T + c.lat) * sr);
    const l = { T: c.T, start, n, end: start + n, vol: 80, mute: false, name: 'Prise ' + (++this.num) };
    this.cur = null; this.T = T; this.layers.push(l); this.trash = []; this.fill(l); this.wait.push(l);
    const more = this.chain && this.layers.length < MAX;
    if (more) this.cur = { T, lat: this.latency(), pk: [] }; else this.state = 'idle';
    setTimeout(() => this.draw(), Math.max(0, (T - this.ac.currentTime) * 1000)); this.h.changed();
  }
  fill(l) { // copie le son capté ; fondu entre la fin et l'instant qui précède le début, pour un raccord sans clic
    const sr = this.ac.sampleRate, x = Math.round(sr * .012), raw = this.read(l.start - x, l.n + x), d = raw.slice(x);
    for (let i = 0; i < x; i++) { const k = i / x; d[l.n - x + i] = d[l.n - x + i] * Math.cos(k * Math.PI / 2) + raw[i] * Math.sin(k * Math.PI / 2); }
    this.set(l, d, sr);
  }
  set(l, d, sr) {
    l.d = d; l.sr = sr; l.n = d.length; let m = 0; l.pk = new Float32Array(BINS);
    for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > m) m = a; const k = Math.floor(i / d.length * BINS); if (a > l.pk[k]) l.pk[k] = a; }
    l.max = m; l.norm = m > .002 ? Math.min(12, .6 / m) : 1; l.buf = null;
  }
  finish(l) {
    if (!this.layers.includes(l)) return;
    this.fill(l); this.play(l, true); this.save(); this.draw();
    if (l.max < .004) this.h.say('Cette prise est presque muette. Vérifie l’entrée dans les réglages du micro.');
  }
  gain(l) { if (l.g) l.g.gain.setTargetAtTime(l.mute ? 0 : (l.vol / 80) ** 1.6 * l.norm, this.h.open().currentTime, .01); }
  play(l, fade) { // joue la prise dans le tour courant, en route si besoin
    if (!this.h.playing() || this.T == null) return;
    const ac = this.h.open();
    if (!l.buf) { l.buf = ac.createBuffer(1, l.n, l.sr); l.buf.copyToChannel(l.d, 0); }
    if (!l.g) { l.g = ac.createGain(); l.g.gain.value = 0; l.g.connect(this.h.out()); this.gain(l); }
    const at = Math.max(this.T, ac.currentTime + .02), off = at - this.T, s = ac.createBufferSource(), e = ac.createGain();
    if (off >= l.buf.duration) return;
    if (l.s && (fade || off > .001)) { const o = l.s; o.e.gain.setValueAtTime(1, at); o.e.gain.linearRampToValueAtTime(0, at + .01); try { o.s.stop(at + .012); } catch {} }
    s.buffer = l.buf; s.connect(e).connect(l.g);
    if (off > .001) { e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(1, at + .01); }
    s.start(at, off); (l.on ||= new Set()).add(s); s.onended = () => l.on.delete(s); l.s = { s, e };
  }
  hush(l) { if (l.on) for (const s of l.on) try { s.stop(); } catch {} l.s = null; }
  halt() { // l'hôte s'arrête
    this.layers.forEach(l => this.hush(l)); this.T = null;
    if (this.state !== 'idle' && this.state !== 'open') this.cancel(this.state === 'rec' ? 'Prise annulée.' : ''); this.disc();
  }
  act(a, i) {
    const L = this.layers;
    if (a === 'mute') { L[i].mute = !L[i].mute; this.gain(L[i]); }
    if (a === 'del' || (a === 'undo' && L.length)) { const [l] = L.splice(a === 'del' ? i : L.length - 1, 1); this.hush(l); this.trash.push(l); }
    if (a === 'redo' && this.trash.length) { const l = this.trash[this.trash.length - 1]; if (L.length && Math.abs(L[0].n / L[0].sr - l.n / l.sr) > .01 || !L.length && this.h.fits && !this.h.fits(l.n / l.sr)) this.h.say('Cette prise n’a plus la même durée que la boucle.'); else { this.trash.pop(); L.push(l); this.play(l); } }
    if (a === 'clear') { L.forEach(l => this.hush(l)); this.trash = L.splice(0).reverse(); }
    if (a === 'chain') this.chain = !this.chain;
    if (a === 'wav') return this.wav();
    if (a === 'cal') return this.calibrate();
    this.save(); this.draw(); this.h.changed();
  }

  /* ----- Mesure du décalage : des clics joués puis réentendus ----- */
  async calibrate() {
    if (this.h.playing()) return this.h.say('Arrête la boucle avant de mesurer.');
    if (this.cal) return;
    try { await this.mic(); } catch (e) { return this.fail(e); }
    const ac = this.ac, sr = ac.sampleRate, t0 = ac.currentTime + .4, N = 6; this.cal = t0 * sr - sr * .4; this.h.say('Mesure en cours, ne joue pas…');
    for (let i = 0; i < N; i++) { const o = ac.createOscillator(), g = ac.createGain(), t = t0 + i * .6; o.frequency.value = 1900; g.gain.setValueAtTime(.7, t); g.gain.setValueAtTime(0, t + .015); o.connect(g).connect(this.h.out()); o.start(t); o.stop(t + .02); }
    await new Promise(r => setTimeout(r, (.4 + N * .6 + .5) * 1000));
    const nz = this.read(Math.round((t0 - .3) * sr), Math.round(.28 * sr)); let floor = 0; for (const x of nz) floor = Math.max(floor, Math.abs(x));
    const r = [];
    for (let i = 0; i < N; i++) { const w = this.read(Math.round((t0 + i * .6) * sr), Math.round(.55 * sr)); let m = 0; for (const x of w) m = Math.max(m, Math.abs(x)); if (m < Math.max(.004, floor * 3)) continue; r.push(w.findIndex(x => Math.abs(x) > m * .3) / sr); }
    this.cal = null; r.sort((a, b) => a - b); const med = r[r.length >> 1], ok = r.filter(x => Math.abs(x - med) < .006);
    if (ok.length < 4) return this.h.say('Je n’entends pas assez les clics. Monte le son du haut-parleur et rapproche le micro.');
    this.setLat(med); this.h.say(`Décalage mesuré : ${Math.round(med * 1000)} ms.`);
  }

  /* ----- Export et mémoire ----- */
  async wav() {
    const L = this.layers.filter(l => !l.mute); if (!L.length) return;
    const n = Math.max(...L.map(l => l.n)), sr = L[0].sr, o = new Float32Array(n); let m = 0;
    for (const l of L) { const g = (l.vol / 80) ** 1.6 * l.norm; for (let i = 0; i < l.n; i++) o[i] += l.d[i] * g; }
    for (const x of o) m = Math.max(m, Math.abs(x)); const k = m > .98 ? .98 / m : 1;
    const v = new DataView(new ArrayBuffer(44 + n * 2)), s = (p, t) => [...t].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0)));
    s(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, o[i] * k * 32767, true);
    const data = new Blob([v], { type: 'audio/wav' }), filename = 'ma-boucle.wav';
    if (window.claude && window.claude.use) { try { const d = await window.claude.use('downloads'); if (!d) throw 0; await d.save({ filename, data }); } catch { this.h.say('Le téléchargement n’a pas abouti.'); } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  db() { return new Promise((ok, no) => { const r = indexedDB.open('looper', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = no; }); }
  async save() { try { const d = await this.db(); d.transaction('s', 'readwrite').objectStore('s').put({ num: this.num, len: this.h.save ? this.h.save() : null, l: this.layers.map(({ d, sr, vol, mute, name }) => ({ d, sr, vol, mute, name })) }, this.h.id); } catch {} }
  async restore() {
    try {
      const d = await this.db(), r = await new Promise(ok => { const q = d.transaction('s').objectStore('s').get(this.h.id); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); });
      if (!r || !r.l.length || this.busy) return; if (this.h.fits && !this.h.fits(r.l[0].d.length / r.l[0].sr, r.len)) return;
      this.num = r.num; this.layers = r.l.map(l => { this.set(l, l.d, l.sr); return l; }); this.draw(); this.h.changed();
    } catch {}
  }

  /* ----- Affichage ----- */
  draw() {
    const b = this.q('.rec'), n = this.layers.length, st = this.state;
    b.textContent = { idle: n ? 'Ajouter une prise' : 'Enregistrer', open: 'Micro…', armed: 'Prépare-toi', rec: this.h.free && this.h.free() ? 'Boucler' : 'Ça tourne' }[st]; b.dataset.st = st;
    this.q('.hint').textContent = { idle: n ? '' : 'Mets un casque : sinon le micro enregistre aussi le beat.', open: 'Autorise le micro.', armed: 'La prise démarre au prochain début de boucle.', rec: this.h.free && this.h.free() ? 'Touche « Boucler » sur le premier temps : la boucle tombe pile sur la mesure.' : 'La prise s’arrête toute seule à la fin de la boucle.' }[st];
    this.q('.lays').innerHTML = this.layers.map((l, i) => `<div><b style="background:${COLS[i % 4]}"></b><span>${esc(l.name)}</span><input type="range" id="lp-v${i}" min="0" max="120" value="${l.vol}" data-vol="${i}" aria-label="Volume, ${esc(l.name)}"><button type="button" data-a="mute" data-i="${i}" aria-pressed="${l.mute}">Couper</button><button type="button" data-a="del" data-i="${i}" aria-label="Supprimer ${esc(l.name)}">Suppr.</button></div>`).join('');
    const dis = (a, x) => { this.q(`[data-a=${a}]`).disabled = x; }; dis('undo', !n); dis('redo', !this.trash.length); dis('wav', !n); dis('clear', !n); this.q('[data-a=chain]').setAttribute('aria-pressed', this.chain);
    this.showLat(); this.disc();
  }
  disc(p) { // le vinyle : chaque prise est un sillon
    const w = this.cv.clientWidth; if (!w) return; const r = Math.min(2, devicePixelRatio || 1), W = Math.round(w * r), x = this.cv.getContext('2d');
    if (this.cv.width !== W) this.cv.width = this.cv.height = W;
    x.setTransform(W / 400, 0, 0, W / 400, 0, 0); x.clearRect(0, 0, 400, 400); x.translate(200, 200);
    x.fillStyle = '#0a0807'; x.beginPath(); x.arc(0, 0, 198, 0, 7); x.fill(); x.lineWidth = 1; x.strokeStyle = '#2b2420';
    for (let k = 90; k < 196; k += 7) { x.beginPath(); x.arc(0, 0, k, 0, 7); x.stroke(); }
    const total = Math.max(3, this.layers.length + (this.cur ? 1 : 0)), gap = 106 / total;
    const ring = (i, pk, max, col, len = pk.length) => { const m = 88 + gap * (i + .5), h = gap * .46; x.strokeStyle = col; x.lineWidth = Math.max(1.4, 6.28 * m / BINS * .8); x.beginPath();
      for (let k = 0; k < len; k++) { if (pk[k] == null) continue; const a = k / len * 2 * Math.PI - Math.PI / 2, v = Math.max(.05, Math.min(1, pk[k] / max)) * h, c = Math.cos(a), s = Math.sin(a); x.moveTo(c * (m - v), s * (m - v)); x.lineTo(c * (m + v), s * (m + v)); } x.stroke(); };
    this.layers.forEach((l, i) => ring(i, l.pk, l.max || 1, l.mute ? '#4a3f38' : COLS[i % 4]));
    if (this.cur) { let secs = this.secs; if (!secs) { secs = 4; while (secs < this.cur.pk.length * .02) secs *= 2; } ring(this.layers.length, this.cur.pk, Math.max(.05, ...this.cur.pk.filter(v => v)), '#fff', Math.ceil(secs / .02)); }
    if (p != null) { const a = p * 2 * Math.PI - Math.PI / 2; x.strokeStyle = '#f3e9d7'; x.lineWidth = 3; x.beginPath(); x.moveTo(Math.cos(a) * 82, Math.sin(a) * 82); x.lineTo(Math.cos(a) * 198, Math.sin(a) * 198); x.stroke(); }
  }
};
}
