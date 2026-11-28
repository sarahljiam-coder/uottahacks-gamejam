const SOUND_EFFECTS = {
  click: [{ frequency: 720, duration: 0.06, type: "square", volume: 0.035 }],
  grab: [{ frequency: 360, duration: 0.08, type: "triangle", volume: 0.05 }],
  drop: [{ frequency: 260, duration: 0.1, type: "triangle", volume: 0.06 }],
  snip: [
    { frequency: 980, duration: 0.04, type: "square", volume: 0.035 },
    { frequency: 680, duration: 0.07, type: "square", volume: 0.03, offset: 0.045 },
  ],
  wrap: [
    { frequency: 523.25, duration: 0.12, type: "triangle", volume: 0.045 },
    { frequency: 659.25, duration: 0.15, type: "triangle", volume: 0.045, offset: 0.1 },
  ],
  accept: [
    { frequency: 523.25, duration: 0.12, type: "sine", volume: 0.05 },
    { frequency: 659.25, duration: 0.12, type: "sine", volume: 0.05, offset: 0.1 },
    { frequency: 783.99, duration: 0.18, type: "sine", volume: 0.05, offset: 0.2 },
  ],
  deliver: [
    { frequency: 392, duration: 0.16, type: "triangle", volume: 0.06 },
    { frequency: 523.25, duration: 0.16, type: "triangle", volume: 0.06, offset: 0.14 },
    { frequency: 659.25, duration: 0.24, type: "triangle", volume: 0.06, offset: 0.28 },
  ],
  success: [
    { frequency: 659.25, duration: 0.12, type: "sine", volume: 0.05 },
    { frequency: 783.99, duration: 0.12, type: "sine", volume: 0.05, offset: 0.1 },
    { frequency: 987.77, duration: 0.2, type: "sine", volume: 0.05, offset: 0.2 },
  ],
  error: [
    { frequency: 260, duration: 0.12, type: "square", volume: 0.035 },
    { frequency: 196, duration: 0.18, type: "square", volume: 0.035, offset: 0.12 },
  ],
};

const MUSIC_NOTES = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];
const MUSIC_STEP_MS = 320;
let audioContext = null;
let musicEnabled = true;
let musicIntervalId = null;
let musicStep = 0;

function getAudioContext() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    throw new Error("Audio is not supported by this browser.");
  }

  if (audioContext === null) {
    audioContext = new AudioContextConstructor();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume().catch((error) => {
      console.error("Unable to resume the audio context.", error);
    });
  }

  return audioContext;
}

function playTone(context, note, startTime, volumeMultiplier = 1) {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  const peakVolume = note.volume * volumeMultiplier;

  oscillator.type = note.type;
  oscillator.frequency.setValueAtTime(note.frequency, startTime);
  envelope.gain.setValueAtTime(0.0001, startTime);
  envelope.gain.exponentialRampToValueAtTime(peakVolume, startTime + 0.01);
  envelope.gain.exponentialRampToValueAtTime(
    0.0001,
    startTime + note.duration,
  );
  oscillator.connect(envelope);
  envelope.connect(context.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + note.duration);
}

export function playSound(name) {
  const notes = SOUND_EFFECTS[name];
  if (!notes) {
    throw new RangeError(`Unknown sound effect: "${name}".`);
  }

  const context = getAudioContext();
  const startTime = context.currentTime;
  for (const note of notes) {
    playTone(context, note, startTime + (note.offset ?? 0));
  }
}

function playNextMusicNote() {
  if (!musicEnabled) {
    return;
  }

  const context = getAudioContext();
  const frequency = MUSIC_NOTES[musicStep % MUSIC_NOTES.length];
  playTone(
    context,
    { frequency, duration: 0.28, type: "triangle", volume: 0.025 },
    context.currentTime,
  );
  musicStep += 1;
}

export function startMusic() {
  if (!musicEnabled || musicIntervalId !== null) {
    return;
  }

  playNextMusicNote();
  musicIntervalId = window.setInterval(playNextMusicNote, MUSIC_STEP_MS);
}

export function setMusicEnabled(enabled) {
  if (typeof enabled !== "boolean") {
    throw new TypeError("Music setting must be a boolean.");
  }

  musicEnabled = enabled;
  if (musicEnabled) {
    startMusic();
  } else if (musicIntervalId !== null) {
    window.clearInterval(musicIntervalId);
    musicIntervalId = null;
  }
}

export function isMusicEnabled() {
  return musicEnabled;
}
