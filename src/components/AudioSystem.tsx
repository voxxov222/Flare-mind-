import { useEffect, useRef } from 'react';

export const AudioSystem = ({ activity, isThinking }: { activity: number; isThinking: boolean }) => {
  const audioCtx = useRef<AudioContext | null>(null);
  const humOsc = useRef<OscillatorNode | null>(null);
  const humGain = useRef<GainNode | null>(null);

  useEffect(() => {
    // Initialize AudioContext on first user interaction if needed, but here we'll try to start it
    const initAudio = () => {
      if (!audioCtx.current) {
        audioCtx.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        // Setup Low Hum
        humOsc.current = audioCtx.current.createOscillator();
        humGain.current = audioCtx.current.createGain();
        
        humOsc.current.type = 'sine';
        humOsc.current.frequency.setValueAtTime(40, audioCtx.current.currentTime); // 40Hz sub-hum
        
        humGain.current.gain.setValueAtTime(0, audioCtx.current.currentTime);
        
        humOsc.current.connect(humGain.current);
        humGain.current.connect(audioCtx.current.destination);
        
        humOsc.current.start();
      }
    };

    window.addEventListener('click', initAudio, { once: true });
    return () => window.removeEventListener('click', initAudio);
  }, []);

  useEffect(() => {
    if (humGain.current && audioCtx.current) {
      // Dynamic hum based on activity
      const targetGain = 0.05 + activity * 0.1;
      humGain.current.gain.setTargetAtTime(targetGain, audioCtx.current.currentTime, 0.1);
      humOsc.current?.frequency.setTargetAtTime(40 + activity * 20, audioCtx.current.currentTime, 0.1);
    }
  }, [activity]);

  useEffect(() => {
    if (isThinking && audioCtx.current) {
      // Synaptic Clicks during thinking
      const interval = setInterval(() => {
        if (!audioCtx.current) return;
        const clickOsc = audioCtx.current.createOscillator();
        const clickGain = audioCtx.current.createGain();
        
        clickOsc.type = 'square';
        clickOsc.frequency.setValueAtTime(800 + Math.random() * 2000, audioCtx.current.currentTime);
        
        clickGain.gain.setValueAtTime(0.01, audioCtx.current.currentTime);
        clickGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.current.currentTime + 0.05);
        
        clickOsc.connect(clickGain);
        clickGain.connect(audioCtx.current.destination);
        
        clickOsc.start();
        clickOsc.stop(audioCtx.current.currentTime + 0.05);
      }, 150);
      return () => clearInterval(interval);
    }
  }, [isThinking]);

  return null;
};
