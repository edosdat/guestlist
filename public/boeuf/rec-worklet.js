// Envoie le son du micro par blocs de 1024 échantillons, datés à l'échantillon près
registerProcessor('rec', class extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(1024); this.n = 0; }
  process(inputs) {
    const c = inputs[0][0];
    if (!this.n) this.f = currentFrame;
    if (c) this.b.set(c, this.n); else this.b.fill(0, this.n, this.n + 128);
    this.n += 128;
    if (this.n >= 1024) { this.port.postMessage({ f: this.f, d: this.b }, [this.b.buffer]); this.b = new Float32Array(1024); this.n = 0; }
    return true;
  }
});
