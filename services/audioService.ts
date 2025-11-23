
let audioCtx: AudioContext | null = null;

const getAudioContext = () => {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
};

// Must be called on user interaction to resume restricted audio context
export const initAudio = () => {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(e => console.error("Audio resume failed", e));
  }
};

export const playSoundEffect = (type: 'pop' | 'swap' | 'error' | 'gameover', comboMultiplier = 1) => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const gainNode = ctx.createGain();
  gainNode.connect(ctx.destination);

  if (type === 'pop') {
    // Satisfying "Pop": Sine wave with pitch scaling based on combo
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    
    // Base frequency ~523Hz (C5), pitch rises semi-tones with combo
    // Cap the multiplier to prevent it from getting painful (max 12 semitones/1 octave up)
    const safeMultiplier = Math.min(comboMultiplier, 12); 
    const frequency = 523.25 * Math.pow(1.05946, safeMultiplier);
    
    osc.frequency.setValueAtTime(frequency, now);
    osc.frequency.exponentialRampToValueAtTime(frequency * 0.5, now + 0.15);
    
    // Crisp envelope
    gainNode.gain.setValueAtTime(0.25, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    
    osc.connect(gainNode);
    osc.start(now);
    osc.stop(now + 0.15);

    // "Sparkle" layer (high freq triangle) for extra juice
    const sparkle = ctx.createOscillator();
    sparkle.type = 'triangle';
    sparkle.frequency.setValueAtTime(frequency * 2, now);
    const sparkleGain = ctx.createGain();
    sparkleGain.gain.setValueAtTime(0.05, now);
    sparkleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    sparkle.connect(sparkleGain);
    sparkleGain.connect(ctx.destination);
    sparkle.start(now);
    sparkle.stop(now + 0.1);

  } else if (type === 'swap') {
    // Quick "Whoosh" slide
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.linearRampToValueAtTime(600, now + 0.1);
    
    gainNode.gain.setValueAtTime(0.1, now);
    gainNode.gain.linearRampToValueAtTime(0.001, now + 0.1);
    
    osc.connect(gainNode);
    osc.start(now);
    osc.stop(now + 0.1);

  } else if (type === 'error') {
    // Dull "Thud" / Buzzer
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.linearRampToValueAtTime(100, now + 0.15);
    
    // Low pass filter to soften the sawtooth
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;

    gainNode.gain.setValueAtTime(0.15, now);
    gainNode.gain.linearRampToValueAtTime(0.001, now + 0.15);
    
    osc.connect(filter);
    filter.connect(gainNode);
    osc.start(now);
    osc.stop(now + 0.15);

  } else if (type === 'gameover') {
    // "Time's up" jingle (Descending C Major arpeggio)
    const notes = [523.25, 392.00, 329.63, 261.63]; // C5, G4, E4, C4
    
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.15);
      
      noteGain.gain.setValueAtTime(0.0, now + i * 0.15);
      noteGain.gain.linearRampToValueAtTime(0.15, now + i * 0.15 + 0.05); // Attack
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.8); // Decay
      
      osc.connect(noteGain);
      noteGain.connect(ctx.destination);
      osc.start(now + i * 0.15);
      osc.stop(now + i * 0.15 + 1);
    });
  }
};
