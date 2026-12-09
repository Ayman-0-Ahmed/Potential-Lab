// Runs on the audio thread. Turns the microphone (usually 44.1 or 48 kHz) into 16 kHz mono
// blocks for the speech worker. A box filter averages the samples in each step, which is a
// cheap anti-alias filter and is plenty for speech.
class PcmCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.ratio = sampleRate / 16000; // input samples per output sample
    this.phase = 0;
    this.sum = 0;
    this.count = 0;
    this.block = new Float32Array(1024); // 64 ms at 16 kHz
    this.filled = 0;
  }

  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (let i = 0; i < ch.length; i++) {
      this.sum += ch[i];
      this.count++;
      this.phase += 1;
      if (this.phase >= this.ratio) {
        this.phase -= this.ratio;
        this.block[this.filled++] = this.sum / this.count;
        this.sum = 0;
        this.count = 0;
        if (this.filled === this.block.length) {
          const out = this.block;
          this.port.postMessage(out, [out.buffer]);
          this.block = new Float32Array(1024);
          this.filled = 0;
        }
      }
    }
    return true;
  }
}

registerProcessor("pcm-capture", PcmCapture);
