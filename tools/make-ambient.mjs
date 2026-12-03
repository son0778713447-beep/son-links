import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SAMPLE_RATE = 22_050;
const DURATION_SECONDS = 28;
const CHANNELS = 1;
const BITS_PER_SAMPLE = 16;
const BYTES_PER_SAMPLE = BITS_PER_SAMPLE / 8;
const FADE_SECONDS = 1;
const CHORD_SECONDS = DURATION_SECONDS / 4;
const CROSSFADE_SECONDS = 1.4;
const TAU = Math.PI * 2;

// A minor, F major, C major, G major — roots around A2/F2/C3/G2 for a warm pad.
const CHORDS = [
  { name: 'A minor', notes: [110.0, 130.8128, 164.8138] },
  { name: 'F major', notes: [87.3071, 110.0, 130.8128] },
  { name: 'C major', notes: [130.8128, 164.8138, 195.9977] },
  { name: 'G major', notes: [97.9989, 123.4708, 146.8324] },
];

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const outputPath = resolve(root, 'media/ambient-loop.wav');

function triangle(phase) {
  return 1 - 4 * Math.abs(phase - Math.round(phase));
}

function smoothstep(value) {
  const x = Math.min(1, Math.max(0, value));
  return x * x * (3 - 2 * x);
}

function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function noteSample(frequency, time) {
  const detunedLow = Math.sin(TAU * frequency * 0.9985 * time);
  const detunedHigh = Math.sin(TAU * frequency * 1.0015 * time + 1.7);
  const octave = Math.sin(TAU * frequency * 2 * time + 0.6);
  const partial = triangle((frequency * 2 * time) % 1);
  return detunedLow * 0.36 + detunedHigh * 0.3 + octave * 0.1 + partial * 0.07;
}

function chordSample(chord, time) {
  let sum = 0;
  for (const frequency of chord.notes) sum += noteSample(frequency, time);
  sum += Math.sin(TAU * (chord.notes[0] / 2) * time) * 0.16;
  return sum / (chord.notes.length * 1.1);
}

function padSample(time) {
  const position = time / CHORD_SECONDS;
  const chordIndex = Math.floor(position) % CHORDS.length;
  const local = position - Math.floor(position);
  const crossfadeStart = 1 - CROSSFADE_SECONDS / CHORD_SECONDS;
  const blend = smoothstep((local - crossfadeStart) / (1 - crossfadeStart));
  const current = chordSample(CHORDS[chordIndex], time);
  const next = chordSample(CHORDS[(chordIndex + 1) % CHORDS.length], time);
  const pad = current * (1 - blend) + next * blend;

  const slowMovement =
    (0.85 + 0.15 * Math.sin(TAU * 0.055 * time + 0.4)) *
    (0.9 + 0.1 * Math.sin(TAU * 0.021 * time + 2.1));
  const shimmer = 1 + 0.03 * Math.sin(TAU * 0.19 * time);

  return pad * slowMovement * shimmer;
}

function render() {
  const sampleCount = SAMPLE_RATE * DURATION_SECONDS;
  const samples = new Float32Array(sampleCount);
  const random = mulberry32(0x50_11_9e_5);
  const noiseAlpha = 1 - Math.exp((-TAU * 620) / SAMPLE_RATE);
  let noiseLowPass = 0;
  let peak = 0;

  for (let index = 0; index < sampleCount; index += 1) {
    const time = index / SAMPLE_RATE;
    const whiteNoise = random() * 2 - 1;
    noiseLowPass += (whiteNoise - noiseLowPass) * noiseAlpha;

    const noiseMovement = 0.6 + 0.4 * Math.sin(TAU * 0.033 * time + 1.3);
    const noise = noiseLowPass * noiseMovement * 0.045;

    const fadePosition = Math.min(1, time / FADE_SECONDS, (DURATION_SECONDS - time) / FADE_SECONDS);
    const fade = 0.5 - 0.5 * Math.cos(Math.PI * fadePosition);

    const value = (padSample(time) * 0.72 + noise) * fade;
    samples[index] = value;
    peak = Math.max(peak, Math.abs(value));
  }

  const gain = peak > 0 ? 0.82 / peak : 1;
  for (let index = 0; index < sampleCount; index += 1) {
    samples[index] = Math.min(1, Math.max(-1, samples[index] * gain));
  }

  return samples;
}

function encodeWav(samples) {
  const dataSize = samples.length * BYTES_PER_SAMPLE;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0, 'ascii');
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8, 'ascii');
  buffer.write('fmt ', 12, 'ascii');
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(CHANNELS, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE, 28);
  buffer.writeUInt16LE(CHANNELS * BYTES_PER_SAMPLE, 32);
  buffer.writeUInt16LE(BITS_PER_SAMPLE, 34);
  buffer.write('data', 36, 'ascii');
  buffer.writeUInt32LE(dataSize, 40);

  for (let index = 0; index < samples.length; index += 1) {
    buffer.writeInt16LE(Math.round(samples[index] * 32_767), 44 + index * BYTES_PER_SAMPLE);
  }

  return buffer;
}

const wav = encodeWav(render());
mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, wav);

const shownPath = relative(root, outputPath).replaceAll('\\', '/');
const kilobytes = (wav.length / 1024).toFixed(1);
console.log(`Đã tạo ${shownPath}: ${kilobytes} KB, ${DURATION_SECONDS}s, ${SAMPLE_RATE} Hz mono 16-bit.`);
