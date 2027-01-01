/* Enregistreur de boucles partagé par les deux applis.
   L'appli hôte appelle pass(T, durée) à chaque début de tour ; les prises sont calées sur cette horloge,
   latence compensée, puis rejouées à l'échantillon près. */
{
const COLS = ['#d9531e', '#e3a62f', '#58a884', '#f3e9d7'], MAX = 8, BINS = 360, WH = 70, RH = 112; // hauteur de l'onde, et d'une ligne avec ses poignées
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

// Retard de y (le micro) sur x (ce que l'appli a joué), en échantillons : corrélation croisée blanchie, via FFT.
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  const C = new Float64Array(n / 2), D = new Float64Array(n / 2); for (let i = 0; i < n / 2; i++) { C[i] = Math.cos(2 * Math.PI * i / n); D[i] = -Math.sin(2 * Math.PI * i / n); }
  for (let L = 2; L <= n; L <<= 1) { const h = L >> 1, st = n / L; for (let i = 0; i < n; i += L) for (let k = 0, w = 0; k < h; k++, w += st) { const a = i + k, b = a + h, u = re[b] * C[w] - im[b] * D[w], v = re[b] * D[w] + im[b] * C[w]; re[b] = re[a] - u; im[b] = im[a] - v; re[a] += u; im[a] += v; } }
}
function delay(x, y, rate, max) {
  let n = 1; while (n < x.length + y.length) n <<= 1;
  const A = new Float64Array(n), B = new Float64Array(n); A.set(x); B.set(y); fft(A, B); // les deux signaux réels en une seule FFT
  const R = new Float64Array(n), I = new Float64Array(n), lo = Math.ceil(300 / rate * n), hi = Math.floor(Math.min(3400, rate * .46) / rate * n), P = []; let top = 0;
  for (let k = lo; k <= hi; k++) { const j = n - k, xr = (A[k] + A[j]) / 2, xi = (B[k] - B[j]) / 2, yr = (B[k] + B[j]) / 2, yi = (A[j] - A[k]) / 2, c = yr * xr + yi * xi, d = yi * xr - yr * xi, px = xr * xr + xi * xi; P.push(k, c, d, px); if (px > top) top = px; }
  if (top < 1e-6) return null; // rien n'a été joué
  for (let i = 0; i < P.length; i += 4) { const [k, c, d, px] = [P[i], P[i + 1], P[i + 2], P[i + 3]]; if (px < top * 1e-4) continue; const g = 1 / (Math.hypot(c, d) ** .75 + 1e-12); R[k] = c * g; I[k] = -d * g; R[n - k] = c * g; I[n - k] = d * g; }
  fft(R, I); // spectre conjugué : la FFT directe donne l'inverse
  const m = Math.floor(max * rate), v = new Float64Array(m); let pk = 0; for (let i = 0; i < m; i++) { v[i] = Math.abs(R[i]); if (v[i] > pk) pk = v[i]; }
  let at = v.indexOf(pk); for (let i = Math.max(1, at - Math.round(rate * .02)); i < at; i++) if (v[i] > pk * .7 && v[i] >= v[i - 1] && v[i] >= v[i + 1]) { at = i; break; } // le plus haut pic, ou son trajet direct juste avant un écho
  const rest = [...v].filter((_, i) => Math.abs(i - at) > rate * .012).sort((a, b) => a - b), noise = rest[Math.floor(rest.length * .9)] || 1e-12;
  return { s: at / rate, q: v[at] / noise };
}

window.Looper = class {
  // host : { id, open(), out(), start(), playing(), beats(), changed(), say(texte) }, et selon l'appli fits(durée, len), save(), regrid(mesures)
  // Une prise : { e: { d, cuts, nudge, trim }, d, ... }. e.d est le son capté, jamais modifié ; d est le rendu (bords, découpes, décalage).
  constructor(root, host) {
    this.h = host; this.root = root; this.layers = []; this.past = []; this.futur = []; this.ed = null; this.r = null; this.fine = false; this.state = 'idle';
    this.chunks = []; this.last = 0; this.wait = []; this.peak = 0; this.chain = false; this.num = 0;
    this.vis = false; try { this.vis = localStorage.getItem('looper.vis') === '1'; } catch {}
    this.lat = null; try { this.lat = JSON.parse(localStorage.getItem('looper.lat')); this.lats = JSON.parse(localStorage.getItem('looper.lats')); } catch {}
    this.lats = this.lats || {}; // un décalage par entrée : { v: mesure, o: latence de sortie annoncée à ce moment }
    root.innerHTML = `<div class="lp"><div class="disc"><canvas></canvas><button type="button" class="rec"><b class="num" aria-hidden="true"></b><span class="lbl" aria-live="polite">Enregistrer</span></button></div>
    <div class="lpr">
      <div class="lvl" title="Niveau du micro"><i></i></div>
      <div class="row pdt"><span>Pendant la prise</span><button type="button" data-a="ear">Beat sonore</button><button type="button" data-a="eye">Beat visuel</button></div>
      <p class="hint"></p>
      <div class="lays"></div>
      <div class="row">
        <button type="button" data-a="undo">Annuler</button><button type="button" data-a="redo">Rétablir</button>
        <button type="button" data-a="chain" aria-pressed="false">Enchaîner les prises</button>
        <button type="button" data-a="wav">Télécharger en WAV</button>${host.backing ? '<button type="button" data-a="wav0">WAV sans la grille</button>' : ''}<button type="button" data-a="clear">Recommencer à zéro</button>
      </div>
      <details><summary>Réglages du micro</summary>
        <label class="lab">Entrée<br><select class="dev" id="lp-dev"><option value="">Micro par défaut</option></select></label>
        <label class="lab">Décalage compensé : <span class="ms"></span><input type="range" class="lat" id="lp-lat" min="0" max="600"></label>
<p>L’appli se cale toute seule à chaque prise, en s’écoutant pendant le décompte. Il suffit que le micro entende le haut-parleur. Au casque, elle ne s’entend pas : mesure une fois avec tes mains. Déplacer le curseur passe en réglage manuel.</p>
        <div class="row" style="margin-top:10px"><button type="button" data-a="auto">Revenir à l’automatique</button><button type="button" data-a="cal">Mesurer sur haut-parleur</button><button type="button" data-a="clap">Mesurer au casque</button><button type="button" data-a="refit">Recaler mes prises</button></div>
      </details>
    </div>
    <div class="ed" hidden>
      <div class="row"><strong class="edn"></strong><span class="eds" aria-live="polite"></span><button type="button" data-a="edx">Fermer</button></div>
      <div class="edw"><canvas tabindex="0" aria-label="Forme d’onde. Flèches pour choisir un temps, Maj et flèches pour étendre."></canvas><i></i>
        <button type="button" class="hd" data-h="0" role="slider" aria-label="Début de la prise"></button><button type="button" class="hd" data-h="1" role="slider" aria-label="Fin de la prise"></button></div>
      <div class="row">
        <span class="gl">Cette prise</span><button type="button" data-a="crop">Rogner à la sélection</button><button type="button" data-a="cut"></button><button type="button" data-a="full">Rendre les bords</button>
        <span class="row seg"><button type="button" data-a="beat">Par temps</button><button type="button" data-a="half">Par croche</button></span>
      </div>
      <div class="row all"><span class="gl">Toute la boucle</span><button type="button" data-a="keep"></button><button type="button" data-a="drop"></button></div>
      <div class="row nud"><span class="gl">Calage</span><button type="button" data-a="soon">Plus tôt</button><output></output><button type="button" data-a="late">Plus tard</button></div>
    </div></div>`;
    this.wave = root.querySelector('.edw canvas'); this.bindWave(); this.bindGrips();
    this.q = s => root.querySelector(s);
    this.q('.rec').onclick = () => this.rec();
    root.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b) this.act(b.dataset.a, +b.dataset.i); });
    root.addEventListener('input', e => {
      const t = e.target;
      if (t.dataset.vol != null) { const l = this.layers[t.dataset.vol]; l.vol = +t.value; this.gain(l); }
      if (t.className === 'lat') { this.man = true; this.setLat(+t.value / 1000); }
    });
    root.addEventListener('change', e => { if (e.target.className === 'dev') { this.closeMic(); this.dev = e.target.value; this.mic().catch(x => this.fail(x)); } else if (e.target.dataset.vol != null) this.save(); });
    this.cv = this.q('.disc canvas'); this.ro = new ResizeObserver(() => { this.disc(); this.edit(); }); this.ro.observe(this.cv); this.ro.observe(this.q('.edw'));
    this.draw(); this.ready = this.restore();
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
      this.node = new AudioWorkletNode(ac, 'rec', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 2, channelCountMode: 'explicit', channelInterpretation: 'discrete' });
      this.node.port.onmessage = e => this.data(e.data.f, e.data.d, e.data.r);
    } catch {
      this.node = ac.createScriptProcessor(1024, 2, 1); let f = null;
      this.node.onaudioprocess = e => { const n = Math.round(ac.currentTime * ac.sampleRate) - 1024; if (f == null || Math.abs(n - f) > 8192) f = n; this.data(f, new Float32Array(e.inputBuffer.getChannelData(0)), new Float32Array(e.inputBuffer.getChannelData(1))); f += 1024; };
    }
    const mix = this.mix = ac.createChannelMerger(2); src.connect(mix, 0, 0); this.ref = this.h.out(); this.ref.connect(mix, 0, 1); mix.connect(this.node); this.node.connect(mute);
    const tr = st.getAudioTracks()[0], s = tr.getSettings ? tr.getSettings() : {};
    tr.onended = () => { this.closeMic(); if (this.state !== 'idle') this.cancel('Le micro a été débranché.'); };
    const old = this.key; this.key = tr.label || 'micro'; const m = this.lats[this.key];
    this.man = !!(m && m.m); if (m) { this.lat = m.v; this.latO = m.o; } else if (old == null && this.lat != null) this.keep(); else this.lat = null;
    if (!this.dc) { this.dc = true; navigator.mediaDevices.addEventListener && navigator.mediaDevices.addEventListener('devicechange', () => this.h.say('Casque ou micro changé : refais la mesure du décalage.')); }
    this.guess = (ac.outputLatency || ac.baseLatency || .02) + (s.latency || .01); this.showLat();
    navigator.mediaDevices.enumerateDevices().then(d => {
      const o = d.filter(x => x.kind === 'audioinput'); if (!o.length) return;
      this.q('.dev').innerHTML = o.map((x, i) => `<option value="${esc(x.deviceId)}" ${x.deviceId === s.deviceId ? 'selected' : ''}>${esc(x.label || 'Entrée ' + (i + 1))}</option>`).join('');
    }).catch(() => {});
    this.draw();
  }
  closeMic() {
    if (this.stream) this.stream.getTracks().forEach(t => { t.onended = null; t.stop(); });
    if (this.src) this.src.disconnect(); if (this.mix) { try { this.ref.disconnect(this.mix); } catch {} this.mix.disconnect(); this.mix = null; } if (this.node) { this.node.disconnect(); if (this.node.port) this.node.port.onmessage = null; }
    this.stream = this.src = this.node = null; this.chunks = []; this.last = 0; this.q('.lvl i').style.width = '0';
  }
  fail(e) {
    this.state = 'idle'; this.draw();
    this.h.say(e && e.name === 'NotFoundError' ? 'Aucun micro trouvé. Branche un micro ou une carte son.' : e && e.name === 'NotAllowedError' ? 'Micro bloqué. Autorise-le dans ton navigateur, puis recommence. Il ne marche pas dans l’appli Claude sur mobile.' : 'Le micro n’a pas démarré. Essaie une autre entrée dans les réglages.');
  }
  // Beat visuel : l'hôte ne joue rien pendant la prise. Le décompte reste sonore : c'est lui qui sert à mesurer le décalage
  quiet() { return this.vis && this.state === 'rec'; }
  // appelé à chaque image pendant le décompte et la prise : b = position dans la mesure, en temps ; now et next = accords
  beat(b, p, now, next) {
    if (this.state !== 'armed' && this.state !== 'rec') return;
    this.bt = ((b % 4) + 4) % 4; const n = String(Math.floor(b) + 1), num = this.q('.num'), lbl = this.q('.lbl');
    if (num.textContent !== n) num.textContent = n;
    if (now && this.state === 'rec') { if (lbl.textContent !== now) lbl.textContent = now; const h = 'Ensuite : ' + next, e = this.q('.hint'); if (e.textContent !== h) e.textContent = h; }
    this.disc(p);
  }
  latency() {
    if (this.lat == null) return this.guess ?? .04;
    const n = this.ac && this.ac.outputLatency, d = n && this.latO ? n - this.latO : 0; return this.lat + (Math.abs(d) > .03 ? d : 0); // autre casque sur le même micro
  }
  keep() { this.latO = this.ac && this.ac.outputLatency || 0; if (this.key != null) this.lats[this.key] = { v: this.lat, o: this.latO, m: this.man }; try { localStorage.setItem('looper.lats', JSON.stringify(this.lats)); } catch {} }
  setLat(s) { const was = this.latency(); this.layers.forEach(l => { l.e.lat ??= was; }); this.lat = s; this.keep(); if (this.key == null) try { localStorage.setItem('looper.lat', JSON.stringify(s)); } catch {} this.showLat(); }
  off(l) { return l.key == null || this.key == null || l.key === this.key ? Math.round(((l.e.lat ?? this.latency()) - this.latency()) * 1000) : 0; } // écart d'une prise avec le réglage actuel, en ms
  showLat() { const m = Math.round(this.latency() * 1000); this.q('.ms').textContent = m + (this.man ? ' ms, réglé à la main' : ' ms, automatique'); this.q('[data-a=auto]').hidden = !this.man; this.q('.lat').value = m; this.q('[data-a=refit]').hidden = !this.layers.some(l => Math.abs(this.off(l)) > 4); }
  data(f, d, r) {
    let p = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > p) p = a; }
    this.peak = Math.max(p, this.peak * .85); this.q('.lvl i').style.width = Math.min(100, Math.sqrt(this.peak) * 100) + '%';
    this.q('.lvl').classList.toggle('hot', this.peak > .97);
    this.chunks.push({ f, d, r }); this.last = f + d.length;
    const sr = this.ac.sampleRate, c = this.cur;
    if (c) { const k = Math.floor((f - (c.T + c.lat) * sr) / (sr * .02)); if (k >= 0) c.pk[k] = Math.max(c.pk[k] || 0, p); }
    // on garde ce dont une prise en cours a besoin, sinon une seconde
    if (c && !c.heard && this.last >= (c.T + .62) * sr) { c.heard = true; this.listen(c, c.T - 4, c.T); }
    if (this.state === 'armed' || c) this.keepFrom = Math.max(0, (c ? c.T : this.last / sr) - 5) * sr; else if (!this.wait.length) this.keepFrom = null;
    const from = Math.min(this.keepFrom ?? Infinity, c ? c.T * sr : Infinity, ...this.wait.map(w => w.T * sr), this.cal ? this.cal : Infinity, this.last) - sr;
    while (this.chunks.length && this.chunks[0].f + this.chunks[0].d.length < from) this.chunks.shift();
    for (const w of this.wait.slice()) if (this.last >= w.end) { this.wait.splice(this.wait.indexOf(w), 1); this.finish(w); }
  }
  // Se reconnaît-on dans le micro entre a et b (secondes) ? Si oui, c.lat devient le vrai décalage de cette prise.
  listen(c, a, b) {
    if (this.man) return c.ok = true;
    const sr = this.ac.sampleRate, q = Math.round(sr / 8000), rate = sr / q, i = Math.max(Math.round(a * sr), this.chunks[0].f), n = Math.round(b * sr) - i, m = n + Math.round(.6 * sr);
    if (n < sr * .2) return false;
    const thin = w => { const o = new Float32Array(Math.floor(w.length / q) - 4); for (let k = 0; k < o.length; k++) { let t = 0; for (let j = 0; j < 4 * q; j++) t += w[k * q + j] * (1 - Math.cos(2 * Math.PI * (j + .5) / (4 * q))); o[k] = t / (4 * q); } return o; };
    const r = delay(thin(this.read(i, n, 'r')), thin(this.read(i, m)), rate, .58); this.heard = r;
    if (!r || r.q < 6) return false;
    c.lat = r.s; c.ok = true; this.setLat(r.s);
    for (const l of this.layers) if (l.ok === false && l !== c.l && !this.wait.includes(l)) { // prises d'avant, calées au jugé
      const o = this.off(l); l.ok = true; if (Math.abs(o) > 4) { l.e = { ...l.e, nudge: Math.max(-500, Math.min(500, l.e.nudge + o)), lat: r.s }; this.render(l); this.play(l); }
    }
    return true;
  }
  read(from, n, ch = 'd') {
    const o = new Float32Array(n);
    for (const { f, [ch]: d } of this.chunks) { const a = Math.max(from, f), b = Math.min(from + n, f + d.length); if (b > a) o.set(d.subarray(a - f, b - f), a - from); }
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
    this.mark(); const l = { guard: this.vis && this.lat == null, key: this.key, e: { d: null, cuts: null, nudge: 0, lat: c.lat }, T: c.T, start, n, end: start + n, vol: 80, mute: false, name: 'Prise ' + (++this.num) };
    l.ok = !!c.ok; if (!c.ok) l.end = Math.max(l.end, Math.round((T + .62) * sr)); // de quoi réessayer sur la prise elle-même
    this.cur = null; this.T = T; this.layers.push(l); this.fill(l); this.wait.push(l);
    const more = this.chain && this.layers.length < MAX;
    if (more) this.cur = { T, lat: this.latency(), pk: [] }; else this.state = 'idle';
    setTimeout(() => this.draw(), Math.max(0, (T - this.ac.currentTime) * 1000)); this.h.changed();
  }
  fill(l) { // copie le son capté ; fondu entre la fin et l'instant qui précède le début, pour un raccord sans clic
    const sr = this.ac.sampleRate, x = Math.round(sr * .012), raw = this.read(l.start - x, l.n + x), d = raw.slice(x);
    if (l.guard) { // décalage seulement estimé : le son qui revient peut déborder sur la fin d'une prise muette
      const g = Math.round(sr * .05), f = Math.round(sr * .01); for (let i = 0; i < g + f && i < l.n; i++) d[l.n - 1 - i] *= i < g ? 0 : (i - g) / f;
    }
    for (let i = 0; i < x; i++) { const k = i / x; d[l.n - x + i] = d[l.n - x + i] * Math.cos(k * Math.PI / 2) + raw[i] * Math.sin(k * Math.PI / 2); }
    l.e.d = d; l.sr = sr; l.norm = 0; this.render(l);
  }
  render(l) { // applique découpes et décalage au son d'origine
    const { d, cuts, nudge, trim } = l.e, n = d.length; let o = d;
    if (trim) { // crop : silence hors des poignées, avec un court fondu à chaque bord
      const a = Math.round(trim[0] * n), b = Math.round(trim[1] * n), f = Math.round(l.sr * .006); o = new Float32Array(n); o.set(d.subarray(a, b), a);
      if (a) for (let k = 1; k <= f && k <= a; k++) o[a - k] = d[a - k] * (1 - k / f);
      if (b < n) for (let k = 1; k <= f && b - k >= a; k++) o[b - k] *= k / f; // avant la fin : l'attaque suivante ne passe pas
    }
    if (cuts && cuts.some(x => x)) {
      if (o === d) o = d.slice(); const f = Math.round(l.sr * .01), N = cuts.length;
      for (let i = 0; i < N; i++) if (cuts[i]) {
        const a = Math.round(i * n / N), b = Math.round((i + 1) * n / N), pre = cuts[(i + N - 1) % N], post = cuts[(i + 1) % N];
        for (let k = a; k < b; k++) o[k] *= post ? 0 : Math.max(0, 1 - (b - k) / f);
        if (!pre) for (let k = 1; k <= f; k++) o[(a - k + n) % n] *= k / f; // fondu avant la coupe : une attaque pile sur le temps disparaît en entier
      }
    }
    if (nudge) { const k = ((Math.round(nudge * l.sr / 1000) % n) + n) % n, t = new Float32Array(n); t.set(o.subarray(n - k)); t.set(o.subarray(0, n - k), k); o = t; }
    let m = 0; l.pk = new Float32Array(BINS); l.d = o; l.n = n; l.buf = null; l.done = l.e; l.wp = null;
    for (let i = 0; i < n; i++) { const a = Math.abs(o[i]); if (a > m) m = a; const k = Math.floor(i / n * BINS); if (a > l.pk[k]) l.pk[k] = a; }
    l.max = m; if (!l.norm) l.norm = m > .002 ? Math.min(12, .6 / m) : 1; // le niveau ne bouge plus quand on retouche
  }
  finish(l) {
    if (!l.ok) { const c = { l }; if (this.listen(c, l.T, Math.min(l.T + 5.4, l.T + l.n / this.ac.sampleRate))) { l.start = Math.round((l.T + c.lat) * this.ac.sampleRate); l.e.lat = c.lat; l.guard = false; l.ok = true; } }
    this.fill(l); if (!this.layers.includes(l)) return;
    this.gain(l); this.play(l, true); this.save(); this.draw();
    if (!l.ok && this.lat == null) this.h.say('Je ne m’entends pas dans le micro, donc le calage est approximatif. Monte le son sans casque, ou choisis « Mesurer au casque » dans les réglages du micro.');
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
    if (l.s) { const o = l.s; o.e.gain.setValueAtTime(1, at); o.e.gain.linearRampToValueAtTime(0, at + .01); try { o.s.stop(at + .012); } catch {} }
    s.buffer = l.buf; s.connect(e).connect(l.g);
    if (off > .001) { e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(1, at + .01); }
    s.start(at, off); (l.on ||= new Set()).add(s); s.onended = () => l.on.delete(s); l.s = { s, e };
  }
  hush(l) { if (l.on) for (const s of l.on) try { s.stop(); } catch {} l.s = null; }
  halt() { // l'hôte s'arrête
    this.layers.forEach(l => this.hush(l)); this.T = null;
    if (this.state !== 'idle' && this.state !== 'open') this.cancel(this.state === 'rec' ? 'Prise annulée.' : ''); this.disc();
  }
  /* ----- Historique : on garde des références, le son d'origine n'est jamais écrasé ----- */
  snap() { return { len: this.h.save ? this.h.save() : null, l: this.layers.map(l => ({ l, e: l.e })) }; }
  mark(tag) { if (!tag || tag !== this.tag) { this.past.push(this.snap()); if (this.past.length > 40) this.past.shift(); } this.tag = tag; this.futur = []; }
  go(from, to) {
    const s = from[from.length - 1]; if (!s) return; const now = this.snap(), x = s.l[0];
    if (x && this.h.fits && !this.h.fits(x.e.d.length / x.l.sr, s.len)) return this.h.say('Ces prises n’ont plus la même durée que la boucle.');
    from.pop(); to.push(now); this.tag = null;
    this.layers.forEach(l => { if (!s.l.some(y => y.l === l)) this.hush(l); });
    this.layers = s.l.map(({ l, e }) => { l.e = e; if (l.done !== e) this.render(l); return l; }); this.sync();
  }
  sync() { // le contenu a changé : on le fait entendre tout de suite, sans perdre la position
    if (this.ed && !this.layers.includes(this.ed)) this.ed = null;
    if (this.r && this.r[1] > this.cells()) this.r = null;
    if (this.layers.length && this.h.regrid) this.h.regrid(); else this.layers.forEach(l => this.play(l));
    this.save(); this.h.changed(); this.draw();
  }
  act(a, i) {
    const L = this.layers, l = this.ed;
    if (a === 'wav' || a === 'wav0') return this.wav(a === 'wav0');
    if (a === 'auto') { this.man = false; this.keep(); return this.showLat(); }
    if (a === 'cal' || a === 'clap') return this.calibrate(a === 'clap');
    if (a === 'chain') { this.chain = !this.chain; return this.draw(); }
    if (a === 'ear' || a === 'eye') { this.vis = a === 'eye'; try { localStorage.setItem('looper.vis', this.vis ? '1' : '0'); } catch {} return this.draw(); }
    if (a === 'mute') { L[i].mute = !L[i].mute; this.gain(L[i]); this.save(); return this.draw(); }
    if (a === 'open') { this.ed = l === L[i] ? null : L[i]; if (!this.ed) this.r = null; return this.draw(); }
    if (a === 'edx') { this.ed = this.r = null; return this.draw(); }
    if (a === 'beat' || a === 'half') { this.fine = a === 'half'; if (this.r && !this.fine) this.r = [this.r[0] & ~1, Math.min(this.cells(), this.r[1] + 1 & ~1)]; return this.edit(); }
    if (this.state !== 'idle' || this.wait.length) return this.h.say('Attends la fin de la prise.');
    if (a === 'refit') {
      this.mark(); for (const x of L) { const o = this.off(x); if (Math.abs(o) > 4) { x.e = { ...x.e, nudge: Math.max(-500, Math.min(500, x.e.nudge + o)), lat: this.latency() }; this.render(x); } }
      this.sync(); return this.h.say('Prises recalées sur le beat.');
    }
    if (a === 'undo') return this.go(this.past, this.futur);
    if (a === 'redo') return this.go(this.futur, this.past);
    if (a === 'del') { this.mark(); this.hush(L[i]); L.splice(i, 1); return this.sync(); }
    if (a === 'clear') { this.mark(); L.forEach(x => this.hush(x)); this.layers = []; this.sync(); if (this.h.fresh) this.h.fresh(); return this.h.say('C’est reparti à zéro. « Annuler » ramène tes prises.'); }
    if (!l) return;
    if (a === 'soon' || a === 'late') {
      const v = Math.max(-500, Math.min(500, l.e.nudge + (a === 'soon' ? -5 : 5))); if (v === l.e.nudge) return;
      this.mark('n' + L.indexOf(l)); l.e = { ...l.e, nudge: v }; this.render(l); return this.sync();
    }
    if (a === 'full') return l.e.trim ? this.setTrim([0, 1]) : undefined;
    if (!this.r) return;
    if (a === 'cut') {
      const N = this.cells(), c = l.e.cuts && l.e.cuts.length === N ? l.e.cuts.slice() : new Uint8Array(N), back = this.erased();
      this.mark(); c.fill(back ? 0 : 1, this.r[0], this.r[1]); l.e = { ...l.e, cuts: c }; this.render(l); return this.sync();
    }
    if (a === 'crop') {
      const N = this.cells(), v = this.shiftOf(l), t = [this.r[0] / N, this.r[1] / N]; this.setTrim([t[0] ? t[0] - v : 0, t[1] < 1 ? t[1] - v : 1]); this.r = null; return this.edit();
    }
    if (a === 'keep' || a === 'drop') {
      const [p, q] = this.bars(), B = this.cells() / 8, n = a === 'keep' ? q - p : B - q + p; if (q - p >= B) return;
      this.mark(); this.splice(a === 'keep' ? [[p, q]] : [[0, p], [q, B]].filter(x => x[1] > x[0]), B);
      this.r = null; this.h.regrid(n); this.sync(); this.h.say(`La boucle fait maintenant ${n} mesure${n > 1 ? 's' : ''}.`);
    }
  }
  splice(segs, B) { // garde ces mesures dans toutes les prises ; chaque raccord est fondu avec ce qui précède la suite
    for (const x of this.layers) {
      const f = Math.round(x.sr * .012), S = segs.map(g => g.map(v => Math.round(v * x.n / B))), d = new Float32Array(S.reduce((t, g) => t + g[1] - g[0], 0)); let w = 0;
      S.forEach(([a, b], i) => {
        d.set(x.d.subarray(a, b), w); w += b - a; const nx = S[(i + 1) % S.length][0];
        if (nx % x.n !== b % x.n) for (let k = 0; k < f; k++) { const g = k / f * Math.PI / 2; d[w - f + k] = d[w - f + k] * Math.cos(g) + x.d[(nx - f + k + x.n) % x.n] * Math.sin(g); }
      });
      x.e = { d, cuts: null, nudge: 0, trim: null, lat: x.e.lat }; this.render(x);
    }
  }
  shiftOf(l) { return l.e.nudge / 1000 * l.sr / l.n; } // le décalage, en fraction de boucle
  setTrim(t) {
    const l = this.ed, a = Math.max(0, Math.min(1, t[0])), b = Math.max(0, Math.min(1, t[1]));
    this.mark(); l.e = { ...l.e, trim: a <= 0 && b >= 1 ? null : [a, b] }; this.render(l); this.sync();
  }

  /* ----- Retouche : une case = une croche ----- */
  cells() { return this.h.beats() * 2; }
  bars() { return [Math.floor(this.r[0] / 8), Math.ceil(this.r[1] / 8)]; }
  erased() { const c = this.ed.e.cuts; return !!c && c.length === this.cells() && c.slice(this.r[0], this.r[1]).every(x => x); }
  bindWave() {
    const w = this.wave; let from = null, old = null;
    const cell = e => { const b = w.getBoundingClientRect(), row = Math.max(0, Math.min(this.rows - 1, Math.floor((e.clientY - b.top) / (b.height / this.rows)))), x = Math.max(0, Math.min(this.per - 1, Math.floor((e.clientX - b.left) / b.width * this.per))); return Math.min(this.cells() - 1, row * this.per + x); };
    const pick = (a, b) => { const u = this.fine ? 1 : 2, lo = Math.floor(Math.min(a, b) / u) * u, hi = (Math.floor(Math.max(a, b) / u) + 1) * u; this.r = [lo, Math.min(hi, this.cells())]; this.edit(); };
    w.onpointerdown = e => { if (e.button) return; old = this.r; from = cell(e); this.cur0 = this.cur1 = from; pick(from, from); w.setPointerCapture(e.pointerId); };
    w.onpointermove = e => { if (from != null) { this.cur1 = cell(e); pick(from, this.cur1); } };
    w.onpointerup = () => { from = null; };
    w.onpointercancel = () => { if (from != null) { from = null; this.r = old; this.edit(); } };
    w.onkeydown = e => {
      const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k) return; e.preventDefault();
      const u = this.fine ? 1 : 2; this.cur1 = this.r ? Math.max(0, Math.min(this.cells() - 1, this.cur1 + k * u)) : 0; if (!e.shiftKey || !this.r) this.cur0 = this.cur1; pick(this.cur0, this.cur1);
    };
  }
  bindGrips() { // poignées du crop : libres, sans aimant
    const w = this.wave;
    for (const g of this.root.querySelectorAll('.hd')) {
      const i = +g.dataset.h; let on = false, dx = 0;
      const pos = e => { const b = w.getBoundingClientRect(), row = Math.max(0, Math.min(this.rows - 1, Math.floor((e.clientY - b.top) / RH))), x = Math.max(0, Math.min(1, (e.clientX - dx - b.left) / b.width)); return Math.min(1, (row + x) * this.per / this.cells()); };
      const lim = v => { const o = this.drag[1 - i], m = .03 * this.ed.sr / this.ed.n; return i ? Math.max(o + m, v) : Math.min(o - m, v); };
      const end = () => { on = false; const t = this.drag; this.drag = null; return t; };
      g.onpointerdown = e => { if (e.button) return; if (this.state !== 'idle' || this.wait.length) return this.h.say('Attends la fin de la prise.'); on = true; this.drag = this.edges(); const b = g.getBoundingClientRect(); dx = e.clientX - (b.left + b.width / 2); g.setPointerCapture(e.pointerId); };
      g.onpointermove = e => { if (!on) return; const v = lim(pos(e)); this.drag[i] = v; this.edit(); };
      g.onpointerup = () => { if (on) this.commit(end()); };
      g.onpointercancel = () => { if (on) { end(); this.edit(); } };
      g.onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k || this.state !== 'idle' || this.wait.length) return; e.preventDefault(); this.drag = this.edges(); this.drag[i] = Math.max(0, Math.min(1, lim(this.drag[i] + k * .01 * this.ed.sr / this.ed.n))); this.commit(end()); };
    }
  }
  edges() { const l = this.ed, t = l.e.trim, v = this.shiftOf(l); return t ? [t[0] ? Math.max(0, t[0] + v) : 0, t[1] < 1 ? Math.min(1, t[1] + v) : 1] : [0, 1]; }
  commit(t) { const v = this.shiftOf(this.ed), o = this.edges(); if (t[0] === o[0] && t[1] === o[1]) return this.edit(); this.setTrim([t[0] > 0 ? t[0] - v : 0, t[1] < 1 ? t[1] - v : 1]); }
  edit() { // dessine la prise ouverte, quatre ou huit mesures par ligne
    const box = this.q('.ed'), l = this.ed; box.hidden = !l; if (!l || !l.d) return;
    const N = this.cells(), w = this.wave.clientWidth; if (!w || !N) return;
    const per = this.per = Math.min(N, w < 620 ? 32 : 64), rows = this.rows = Math.ceil(N / per), H = RH, k = Math.min(2, devicePixelRatio || 1), x = this.wave.getContext('2d');
    this.wave.style.height = rows * H + 'px'; this.wave.width = Math.round(w * k); this.wave.height = Math.round(rows * H * k); x.setTransform(k, 0, 0, k, 0, 0);
    const cw = w / per, sub = Math.max(2, Math.floor(cw / 3)), M = N * sub;
    if (!l.wp || l.wp.length !== M) { l.wp = new Float32Array(M); for (let i = 0; i < l.n; i++) { const a = Math.abs(l.d[i]), b = Math.floor(i / l.n * M); if (a > l.wp[b]) l.wp[b] = a; } }
    const col = COLS[this.layers.indexOf(l) % 4], cuts = l.e.cuts && l.e.cuts.length === N ? l.e.cuts : null;
    for (let i = 0; i < N; i++) {
      const X = i % per * cw, Y = Math.floor(i / per) * H, s = this.r && i >= this.r[0] && i < this.r[1];
      x.fillStyle = s ? '#54463c' : i >> 3 & 1 ? '#1c1613' : '#0f0c0a'; x.fillRect(X, Y, cw + .5, WH);
      if (i % 2 === 0 || this.fine) { x.fillStyle = i % 8 ? '#3a302a' : '#c9bda8'; x.fillRect(X, Y, 1, WH); }
      x.fillStyle = col; for (let j = 0; j < sub; j++) { const v = Math.max(.02, Math.min(1, l.wp[i * sub + j] / (l.max || 1))) * (WH - 20) / 2; x.fillRect(X + j * cw / sub, Y + WH / 2 + 5 - v, Math.max(1, cw / sub - 1), v * 2); }
      if (cuts && cuts[i]) { x.strokeStyle = '#c9bda8'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X + 3, Y + WH / 2 + 5); x.lineTo(X + cw - 3, Y + WH / 2 + 5); x.stroke(); }
      if (i % 8 === 0) { x.fillStyle = '#c9bda8'; x.font = '600 13px "DM Sans",sans-serif'; x.fillText(i / 8 + 1, X + 5, Y + 14); }
    }
    const E = this.drag || this.edges(), px = (v, end) => { let c = v * N / per, row = Math.min(rows - 1, Math.floor(c)); if (end && c === row && row) row--; return [(c - row) * w, row]; };
    x.fillStyle = 'rgba(20,17,16,.78)'; const [ax, ar] = px(E[0]), [bx, br] = px(E[1], 1), last = (N - (rows - 1) * per) * cw;
    for (let y = 0; y < rows; y++) { const W = y === rows - 1 ? last : w; if (y < ar) x.fillRect(0, y * H, W, WH); if (y === ar) x.fillRect(0, y * H, ax, WH); if (y > br) x.fillRect(0, y * H, W, WH); if (y === br) x.fillRect(bx, y * H, W - bx, WH); }
    x.fillStyle = '#f3e9d7'; for (const [X, y] of [[ax, ar], [bx, br]]) x.fillRect(Math.max(0, Math.min(w - 3, X - 1.5)), y * H, 3, WH);
    const dur = l.n / l.sr; this.root.querySelectorAll('.hd').forEach((g, i) => { const [X, y] = i ? [bx, br] : [ax, ar]; g.style.transform = `translate(${X - 22}px,${y * RH + WH}px)`; g.setAttribute('aria-valuemin', 0); g.setAttribute('aria-valuemax', dur.toFixed(2)); g.setAttribute('aria-valuenow', (E[i] * dur).toFixed(2)); g.setAttribute('aria-valuetext', `${(E[i] * dur).toFixed(2)} secondes`); });
    this.q('.edn').textContent = l.name;
    const B = N / 8, at = c => `mesure ${(c >> 3) + 1}, temps ${(c % 8 >> 1) + 1}${this.fine && c % 2 ? ' et demi' : ''}`, b = this.r && this.bars(), kp = this.q('[data-a=keep]'), dp = this.q('[data-a=drop]'), ct = this.q('[data-a=cut]');
    this.q('.eds').textContent = this.r ? (this.r[1] - this.r[0] <= (this.fine ? 1 : 2) ? at(this.r[0]).replace('m', 'M') : `De ${at(this.r[0])}, à ${at(this.r[1] - 1)}`) : 'Tire les poignées pour cropper, ou glisse sur l’onde pour choisir un morceau.';
    this.q('.all').hidden = !this.h.regrid; dp.disabled = !b || b[1] - b[0] >= B; dp.textContent = !b ? 'Supprimer ces mesures' : b[1] - b[0] === 1 ? `Supprimer la mesure ${b[1]}` : `Supprimer les mesures ${b[0] + 1} à ${b[1]}`; this.q('[data-a=crop]').disabled = !this.r; this.q('[data-a=full]').hidden = !l.e.trim; kp.disabled = !b || b[1] - b[0] >= B; kp.textContent = !b ? 'Garder ces mesures' : b[1] - b[0] === 1 ? `Garder la mesure ${b[1]}` : `Garder les mesures ${b[0] + 1} à ${b[1]}`;
    ct.disabled = !this.r; ct.textContent = this.r && this.erased() ? 'Remettre ce morceau' : 'Effacer ce morceau';
    this.q('[data-a=beat]').setAttribute('aria-pressed', !this.fine); this.q('[data-a=half]').setAttribute('aria-pressed', this.fine);
    const v = l.e.nudge; this.q('.nud output').textContent = v ? `${Math.abs(v)} ms plus ${v < 0 ? 'tôt' : 'tard'}` : 'd’origine';
  }

  /* ----- Mesure du décalage : des clics joués puis réentendus ----- */
  // clap : au casque, le micro n'entend pas les clics ; c'est la personne qui tape des mains dessus
  async calibrate(clap) {
    if (this.h.playing()) return this.h.say('Arrête la boucle avant de mesurer.');
    if (this.cal) return;
    try { await this.mic(); } catch (e) { return this.fail(e); }
    const ac = this.ac, sr = ac.sampleRate, skip = clap ? 4 : 0, N = clap ? 12 : 6, P = clap ? .75 : .6, pre = clap ? .12 : 0, len = clap ? .7 : .55, t0 = ac.currentTime + (clap ? 1.2 : .4);
    this.cal = t0 * sr - sr * .4; this.h.say(clap ? 'Tape dans tes mains, pile sur chaque clic, jusqu’à la fin.' : 'Mesure en cours, ne joue pas…');
    for (let i = 0; i < N; i++) { const o = ac.createOscillator(), g = ac.createGain(), t = t0 + i * P; o.frequency.value = 1900; g.gain.setValueAtTime(clap ? .35 : .7, t); g.gain.setValueAtTime(0, t + .015); o.connect(g).connect(this.h.out()); o.start(t); o.stop(t + .02); }
    await new Promise(r => setTimeout(r, (t0 - ac.currentTime + N * P + .5) * 1000));
    const nz = this.read(Math.round((t0 - .3) * sr), Math.round(.28 * sr)); let floor = 0; for (const x of nz) floor = Math.max(floor, Math.abs(x));
    const r = [];
    for (let i = skip; i < N; i++) { const w = this.read(Math.round((t0 + i * P - pre) * sr), Math.round(len * sr)); let m = 0; for (const x of w) m = Math.max(m, Math.abs(x)); if (m < Math.max(.004, floor * (clap ? 2 : 3))) continue; r.push(w.findIndex(x => Math.abs(x) > m * .3) / sr - pre); }
    this.cal = null; r.sort((a, b) => a - b); const med = r[r.length >> 1], ok = r.filter(x => Math.abs(x - med) < (clap ? .045 : .006));
    if (ok.length < (clap ? 5 : 4)) return this.h.say(clap ? 'Tes claps sont trop irréguliers ou trop faibles. Recommence près du micro.' : 'Je n’entends pas assez les clics. Monte le son du haut-parleur, ou choisis « Mesurer au casque ».');
    this.man = false; this.setLat(Math.max(0, clap ? ok.reduce((a, b) => a + b) / ok.length : med)); this.draw();
    this.h.say(`Décalage mesuré : ${Math.round(this.lat * 1000)} ms.` + (this.q('[data-a=refit]').hidden ? '' : ' Touche « Recaler mes prises » pour corriger celles déjà faites.'));
  }

  /* ----- Export et mémoire ----- */
  async wav(solo) {
    const L = this.layers.filter(l => !l.mute); if (!L.length) return;
    const n = Math.max(...L.map(l => l.n)), sr = L[0].sr, o = new Float32Array(n); let m = 0;
    for (const l of L) { const g = (l.vol / 80) ** 1.6 * l.norm; for (let i = 0; i < l.n; i++) o[i] += l.d[i] * g; }
    // la grille jouée par l'appli, rendue hors ligne sur la durée de la boucle
    if (!solo && this.h.backing) { this.h.say('Préparation du fichier…'); const b = await this.h.backing(sr, n).catch(() => null); if (b) for (let i = 0; i < n; i++) o[i] += b[i]; else this.h.say('La grille n’a pas pu être ajoutée : le fichier ne contient que tes prises.'); }
    for (const x of o) m = Math.max(m, Math.abs(x)); const k = m > .98 ? .98 / m : 1;
    const v = new DataView(new ArrayBuffer(44 + n * 2)), s = (p, t) => [...t].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0)));
    s(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, o[i] * k * 32767, true);
    const data = new Blob([v], { type: 'audio/wav' }), filename = 'ma-boucle.wav';
    if (window.claude && window.claude.use) { try { const d = await window.claude.use('downloads'); if (!d) throw 0; await d.save({ filename, data }); } catch { this.h.say('Le téléchargement n’a pas abouti.'); } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  db() { return new Promise((ok, no) => { const r = indexedDB.open('looper', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = no; }); }
  async put(k, v) { const d = await this.db(); await new Promise((ok, no) => { const t = d.transaction('s', 'readwrite'), o = t.objectStore('s'); if (v) o.put(v, k); else o.delete(k); t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); }); d.close(); }
  async get(k) { const d = await this.db(), r = await new Promise((ok, no) => { const q = d.transaction('s').objectStore('s').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); d.close(); return r; }
  pack() { return { num: this.num, len: this.h.save ? this.h.save() : null, l: this.layers.map(({ e, key, sr, vol, mute, name, norm }) => ({ d: e.d, cuts: e.cuts, nudge: e.nudge, trim: e.trim || null, lat: e.lat, key, sr, vol, mute, name, norm })) }; }
  unpack(r) { return r.l.map(({ d, cuts, nudge, trim, lat, ...l }) => { l.e = { d, cuts: cuts || null, nudge: nudge || 0, trim: trim || null, lat }; this.render(l); return l; }); }
  async save() { try { await this.put(this.h.id, this.pack()); } catch {} }
  // Boucles nommées : les prises vont dans IndexedDB, la liste et les réglages chez l'hôte
  async keepAs(name) {
    if (this.state !== 'idle' || this.wait.length) { this.h.say('Attends la fin de la prise.'); return false; }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); await this.put(this.h.id + ':' + name, this.pack()); return true; }
    catch { this.h.say('Enregistrement impossible : le navigateur refuse ou manque de place. Télécharge ta boucle en WAV.'); return false; }
  }
  forget(name) { return this.put(this.h.id + ':' + name, null).catch(() => {}); }
  // Remplace les prises par celles d'une boucle enregistrée ; before() remet les réglages de l'hôte
  async openAs(name, before) {
    let r; try { r = await this.get(this.h.id + ':' + name); } catch { this.h.say('Cette boucle n’a pas pu être lue.'); return false; }
    if (this.state !== 'idle' || this.wait.length) { this.h.say('Attends la fin de la prise.'); return false; }
    this.mark(); this.layers.forEach(l => this.hush(l)); this.layers = []; this.ed = this.r = null; before();
    if (r && r.l.length && (!this.h.fits || this.h.fits(r.l[0].d.length / r.l[0].sr, r.len))) { this.layers = this.unpack(r); this.num = r.num; }
    this.sync(); return true;
  }
  async restore() {
    try {
      const r = await this.get(this.h.id);
      if (!r || !r.l.length || this.busy) return; if (this.h.fits && !this.h.fits(r.l[0].d.length / r.l[0].sr, r.len)) return;
      this.num = r.num; this.layers = this.unpack(r); this.draw(); this.h.changed();
    } catch {}
  }

  /* ----- Affichage ----- */
  draw() {
    const b = this.q('.rec'), n = this.layers.length, st = this.state;
    if (st === 'idle' || st === 'open') { this.bt = null; this.q('.num').textContent = ''; }
    this.q('[data-a=ear]').setAttribute('aria-pressed', !this.vis); this.q('[data-a=eye]').setAttribute('aria-pressed', this.vis);
    this.q('.lbl').textContent = { idle: n ? 'Ajouter une prise' : 'Enregistrer', open: 'Micro…', armed: 'Prépare-toi', rec: this.h.free && this.h.free() ? 'Boucler' : 'Ça tourne' }[st]; b.dataset.st = st;
    this.q('.hint').textContent = { idle: n ? (this.vis ? 'Les prises déjà faites s’entendent encore : mets-les sur Muet, ou prends un casque.' : this.lat == null ? 'Calage approximatif : voir « Réglages du micro ».' : 'Touche le nom d’une prise pour la retoucher.') : this.vis ? 'Pas besoin de casque : 8 clics pour te lancer, puis suis les temps sur le vinyle.' : 'Sans casque, le micro enregistre aussi le beat. « Beat visuel » l’évite.', open: 'Autorise le micro.', armed: 'La prise démarre au prochain début de boucle.', rec: this.h.free && this.h.free() ? 'Touche « Boucler » sur le premier temps : la boucle tombe pile sur la mesure.' : 'La prise s’arrête toute seule à la fin de la boucle.' }[st];
    const f = document.activeElement, fk = f && this.q('.lays').contains(f) && f.dataset.a ? `[data-a=${f.dataset.a}][data-i="${f.dataset.i}"]` : '';
    this.q('.lays').innerHTML = this.layers.map((l, i) => `<div><b style="background:${COLS[i % 4]}"></b><button type="button" data-a="open" data-i="${i}" aria-expanded="${l === this.ed}" aria-label="Retoucher ${esc(l.name)}">${esc(l.name)}</button><input type="range" id="lp-v${i}" min="0" max="120" value="${l.vol}" data-vol="${i}" aria-label="Volume, ${esc(l.name)}"><button type="button" data-a="mute" data-i="${i}" aria-pressed="${l.mute}">Muet</button><button type="button" data-a="del" data-i="${i}" aria-label="Supprimer ${esc(l.name)}">Suppr.</button></div>`).join('');
    const dis = (a, x) => { this.q(`[data-a=${a}]`).disabled = x; }; const idle = st === 'idle' && !this.wait.length; dis('undo', !idle || !this.past.length); dis('redo', !idle || !this.futur.length); dis('wav', !n); if (this.q('[data-a=wav0]')) dis('wav0', !n); dis('clear', !idle || !n); if (fk && this.q('.lays ' + fk)) this.q('.lays ' + fk).focus({ preventScroll: true }); this.q('[data-a=chain]').setAttribute('aria-pressed', this.chain);
    this.showLat(); this.disc(); this.edit();
  }
  disc(p) { // le vinyle : chaque prise est un sillon
    if (this.ed && this.rows) { const m = this.q('.edw i'), c = (p ?? -1) * this.cells(); m.hidden = p == null; if (p != null) m.style.transform = `translate(${c % this.per / this.per * this.wave.clientWidth}px,${Math.floor(c / this.per) * RH}px)`; }
    const w = this.cv.clientWidth; if (!w) return; const r = Math.min(2, devicePixelRatio || 1), W = Math.round(w * r), x = this.cv.getContext('2d');
    if (this.cv.width !== W) this.cv.width = this.cv.height = W;
    x.setTransform(W / 400, 0, 0, W / 400, 0, 0); x.clearRect(0, 0, 400, 400); x.translate(200, 200);
    x.fillStyle = '#0a0807'; x.beginPath(); x.arc(0, 0, 198, 0, 7); x.fill(); x.lineWidth = 1; x.strokeStyle = '#2b2420';
    for (let k = 90; k < 196; k += 7) { x.beginPath(); x.arc(0, 0, k, 0, 7); x.stroke(); }
    const total = Math.max(3, this.layers.length + (this.cur ? 1 : 0)), gap = 98 / total;
    const ring = (i, pk, max, col, len = pk.length) => { const m = 88 + gap * (i + .5), h = gap * .46; x.strokeStyle = col; x.lineWidth = Math.max(1.4, 6.28 * m / BINS * .8); x.beginPath();
      for (let k = 0; k < len; k++) { if (pk[k] == null) continue; const a = k / len * 2 * Math.PI - Math.PI / 2, v = Math.max(.05, Math.min(1, pk[k] / max)) * h, c = Math.cos(a), s = Math.sin(a); x.moveTo(c * (m - v), s * (m - v)); x.lineTo(c * (m + v), s * (m + v)); } x.stroke(); };
    this.layers.forEach((l, i) => ring(i, l.pk, l.max || 1, l.mute ? '#4a3f38' : COLS[i % 4]));
    if (this.cur) { let secs = this.secs; if (!secs) { secs = 4; while (secs < this.cur.pk.length * .02) secs *= 2; } ring(this.layers.length, this.cur.pk, Math.max(.05, ...this.cur.pk.filter(v => v)), '#fff', Math.ceil(secs / .02)); }
    if (this.bt != null) for (let i = 0; i < 4; i++) { // les quatre temps : l'arc se remplit jusqu'au temps suivant
      const q = Math.PI / 2, a = i * q - q + .05, w = q - .1, f = Math.max(0, Math.min(1, this.bt - i)); x.lineWidth = 11; x.strokeStyle = '#3a302a'; x.beginPath(); x.arc(0, 0, 192, a, a + w); x.stroke();
      if (f > 0) { x.strokeStyle = f < 1 ? (i ? '#e3a62f' : '#d9531e') : '#80602a'; x.beginPath(); x.arc(0, 0, 192, a, a + w * f); x.stroke(); }
    }
    if (p != null) { const a = p * 2 * Math.PI - Math.PI / 2; x.strokeStyle = '#f3e9d7'; x.lineWidth = 3; x.beginPath(); x.moveTo(Math.cos(a) * 82, Math.sin(a) * 82); x.lineTo(Math.cos(a) * 185, Math.sin(a) * 185); x.stroke(); }
  }
};
}
