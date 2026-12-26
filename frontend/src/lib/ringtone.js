// Two soft notes every two seconds. Browsers keep it silent until the page has been clicked once.
export const playRingtone = () => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return () => {};

  const context = new AudioContext();

  const ring = () => {
    [660, 880].forEach((frequency, index) => {
      const start = context.currentTime + index * 0.25;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.5);
    });
  };

  ring();
  const interval = setInterval(ring, 2000);

  return () => {
    clearInterval(interval);
    context.close();
  };
};
