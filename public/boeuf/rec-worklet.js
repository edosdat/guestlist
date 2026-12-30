// Envoie par blocs datés à l'échantillon près : d = le micro (voie 0), r = ce que l'appli joue au même instant (voie 1)
registerProcessor('rec', class extends AudioWorkletProcessor {
  constructor() { super(); this.raz(); }
  raz() { this.d = new Float32Array(1024); this.r = new Float32Array(1024); this.n = 0; }
  process(inputs) {
    const c = inputs[0];
    if (!this.n) this.f = currentFrame;
    if (c[0]) this.d.set(c[0], this.n);
    if (c[1]) this.r.set(c[1], this.n);
    this.n += 128;
    if (this.n >= 1024) { this.port.postMessage({ f: this.f, d: this.d, r: this.r }, [this.d.buffer, this.r.buffer]); this.raz(); }
    return true;
  }
});
