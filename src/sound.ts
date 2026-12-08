// Sounds made with WebAudio: a dial-up modem connecting, a chime and a click. Nothing is downloaded.

let ctx: AudioContext | null = null;
let muted = true;

function audio(): AudioContext {
  if (ctx === null) ctx = new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function setMuted(m: boolean): void {
  muted = m;
  if (m && ctx !== null) void ctx.suspend();
  if (!m) audio();
}

export function isMuted(): boolean {
  return muted;
}

function tone(c: AudioContext, out: AudioNode, freq: number, start: number, dur: number, gain = 0.15, type: OscillatorType = 'sine'): OscillatorNode {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(gain, start + 0.01);
  g.gain.setValueAtTime(gain, start + dur - 0.02);
  g.gain.linearRampToValueAtTime(0, start + dur);
  o.connect(g).connect(out);
  o.start(start);
  o.stop(start + dur + 0.05);
  return o;
}

function noise(c: AudioContext, dur: number): AudioBufferSourceNode {
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource();
  s.buffer = buf;
  return s;
}

const dtmf: Record<string, [number, number]> = {
  '1': [697, 1209], '2': [697, 1336], '3': [697, 1477],
  '4': [770, 1209], '5': [770, 1336], '6': [770, 1477],
  '7': [852, 1209], '8': [852, 1336], '9': [852, 1477],
  '0': [941, 1336],
};

/** About 7 seconds of a 56k modem dialing and shaking hands. Returns its length in seconds. */
export function modem(): number {
  const c = audio();
  const out = c.createGain();
  out.gain.value = 0.6;
  out.connect(c.destination);
  let t = c.currentTime + 0.05;

  // Dial tone, then the number.
  tone(c, out, 350, t, 0.7, 0.08);
  tone(c, out, 440, t, 0.7, 0.08);
  t += 0.8;
  for (const k of '5552000') {
    const [a, b] = dtmf[k] ?? [0, 0];
    tone(c, out, a, t, 0.09, 0.1);
    tone(c, out, b, t, 0.09, 0.1);
    t += 0.13;
  }
  t += 0.4;
  // The other end answers.
  tone(c, out, 2100, t, 1.0, 0.08);
  t += 1.05;
  // Back-and-forth chirps.
  for (let i = 0; i < 6; i++) {
    tone(c, out, i % 2 ? 980 : 1180, t, 0.12, 0.08, 'square');
    t += 0.14;
  }
  // The screech: warbling tones over hissing noise.
  const len = 3.2;
  const n = noise(c, len);
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1800;
  bp.Q.value = 0.8;
  const ng = c.createGain();
  ng.gain.setValueAtTime(0, t);
  ng.gain.linearRampToValueAtTime(0.25, t + 0.3);
  ng.gain.setValueAtTime(0.25, t + len - 0.3);
  ng.gain.linearRampToValueAtTime(0, t + len);
  n.connect(bp).connect(ng).connect(out);
  n.start(t);
  for (let i = 0; i < 3; i++) {
    const o = tone(c, out, 1200 + i * 600, t, len, 0.04, 'sawtooth');
    const lfo = c.createOscillator();
    const lg = c.createGain();
    lfo.frequency.value = 7 + i * 5;
    lg.gain.value = 300;
    lfo.connect(lg).connect(o.frequency);
    lfo.start(t);
    lfo.stop(t + len);
  }
  t += len;
  return t - c.currentTime;
}

export function chime(): void {
  if (muted) return;
  const c = audio();
  const t = c.currentTime + 0.02;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(c, c.destination, f, t + i * 0.12, 0.35, 0.12, 'triangle'));
}

export function click(): void {
  if (muted) return;
  const c = audio();
  tone(c, c.destination, 1800, c.currentTime, 0.03, 0.05, 'square');
}

export function buzz(): void {
  if (muted) return;
  const c = audio();
  tone(c, c.destination, 140, c.currentTime, 0.35, 0.12, 'sawtooth');
}

/** Read words aloud with the computer's own voice. */
export function speak(text: string): void {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.85;
  u.pitch = 0.9;
  u.lang = 'en-US';
  speechSynthesis.speak(u);
}
