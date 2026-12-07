const fs = require('fs');
const sampleRate = 22050;
const seconds = 155;
const sampleCount = sampleRate * seconds;
const left = new Float32Array(sampleCount);
const right = new Float32Array(sampleCount);
const hz = {C2:65.41,G2:98,A2:110,F2:87.31,C3:130.81,G3:196,A3:220,F3:174.61,C4:261.63,D4:293.66,E4:329.63,G4:392,A4:440,B4:493.88,C5:523.25,D5:587.33,E5:659.25,G5:783.99,A5:880};
const bpm = 88;
const beat = 60 / bpm;
const bar = beat * 4;
const progressions = [
  [['C3','E4','G4'],['A3','C4','E4'],['F3','A3','C4'],['G3','B4','D5']],
  [['A3','C4','E4'],['F3','A3','C4'],['C3','E4','G4'],['G3','B4','D5']],
  [['F3','A3','C4'],['G3','B4','D5'],['A3','C4','E4'],['C3','E4','G4']],
];
let seed = 24071208;
const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
function addTone(freq, start, duration, amp, pan = 0, instrument = 'piano') {
  const begin = Math.max(0, Math.floor(start * sampleRate));
  const count = Math.min(Math.ceil(duration * sampleRate), sampleCount - begin);
  const gainL = pan < 0 ? 1 : Math.cos((pan + 1) * Math.PI / 4);
  const gainR = pan > 0 ? 1 : Math.cos((1 - pan) * Math.PI / 4);
  for (let j = 0; j < count; j++) {
    const t = j / sampleRate;
    const attack = Math.min(1, t / (instrument === 'pad' ? 0.18 : 0.012));
    const release = instrument === 'pad' || instrument === 'bass'
      ? Math.min(1, Math.max(0, (duration - t) / 0.42))
      : Math.exp(-t * (instrument === 'bell' ? 3.2 : 2.4));
    const fundamental = Math.sin(2 * Math.PI * freq * t);
    const harmonics = instrument === 'pad'
      ? 0.24 * Math.sin(2 * Math.PI * freq * 1.503 * t)
      : 0.22 * Math.sin(2 * Math.PI * freq * 2.01 * t) + 0.07 * Math.sin(2 * Math.PI * freq * 3.02 * t);
    const value = amp * attack * release * (fundamental + harmonics);
    left[begin + j] += value * gainL;
    right[begin + j] += value * gainR;
  }
}
const melodies = [
  ['G5','E5','D5','C5','E5','G5','E5','D5'],
  ['E5','D5','C5','A4','C5','D5','E5','G5'],
  ['A4','C5','E5','D5','C5','E5','G5','E5'],
  ['D5','B4','D5','G5','E5','D5','C5','A4'],
];
const bars = Math.ceil(seconds / bar);
for (let b = 0; b < bars; b++) {
  const section = Math.floor(b / 14) % progressions.length;
  const chord = progressions[section][b % 4];
  const time = b * bar;
  // Sustained overlapping chord bed guarantees there are no silent gaps between phrases.
  chord.forEach((name, i) => addTone(hz[name], time, bar + 0.26, 0.024 + (i === 0 ? 0.018 : 0), -0.25 + i * 0.18, 'pad'));
  const bassRoot = chord[0].replace(/[345]$/, '2');
  addTone(hz[bassRoot] || 65.41, time, bar + 0.12, 0.12, -0.08, 'bass');
  addTone(hz[bassRoot] || 65.41, time + beat * 2, beat * 1.7, 0.06, 0.08, 'bass');
  const line = melodies[section];
  for (let eighth = 0; eighth < 8; eighth++) {
    const note = line[(eighth + (b % 4) * 2) % line.length];
    const start = time + eighth * beat / 2;
    // A continuous, varied piano line: every eighth note has a note or a soft answering note.
    addTone(hz[note], start, eighth % 2 ? 0.38 : 0.52, eighth % 2 ? 0.028 : 0.042, Math.sin((b * 8 + eighth) * 0.23) * 0.48, 'piano');
    if (eighth % 2 === 0 && random() > 0.48) {
      const answer = line[(eighth + 3 + b) % line.length];
      addTone(hz[answer], start + beat * 0.28, 0.36, 0.018, -0.35, 'bell');
    }
  }
  // Quiet, even pulse under every bar for a connected documentary underscore.
  for (let q = 0; q < 4; q++) {
    const pulseTime = time + q * beat;
    addTone(110, pulseTime, 0.12, q % 2 === 0 ? 0.018 : 0.011, 0, 'bell');
  }
}
// Stereo 16-bit PCM WAV. Fade in and out without a hard edge.
const dataBytes = sampleCount * 4;
const header = Buffer.alloc(44);
header.write('RIFF', 0); header.writeUInt32LE(36 + dataBytes, 4); header.write('WAVE', 8);
header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(2, 22);
header.writeUInt32LE(sampleRate, 24); header.writeUInt32LE(sampleRate * 4, 28); header.writeUInt16LE(4, 32); header.writeUInt16LE(16, 34);
header.write('data', 36); header.writeUInt32LE(dataBytes, 40);
const pcm = Buffer.alloc(dataBytes);
for (let i = 0; i < sampleCount; i++) {
  const time = i / sampleRate;
  const envelope = Math.min(1, time / 1.2, (seconds - time) / 3.5);
  const l = Math.max(-0.95, Math.min(0.95, left[i] * envelope * 1.55));
  const r = Math.max(-0.95, Math.min(0.95, right[i] * envelope * 1.55));
  pcm.writeInt16LE(Math.round(l * 32767), i * 4);
  pcm.writeInt16LE(Math.round(r * 32767), i * 4 + 2);
}
fs.mkdirSync('public', {recursive: true});
fs.writeFileSync('public/process-documentary.wav', Buffer.concat([header, pcm]));
console.log(`Wrote continuous ${seconds}s soundtrack (${bars} bars at ${bpm} BPM).`);
