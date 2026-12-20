(() => {
  let audio;

  function playSound() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      audio ||= new AudioContext();
      const context = audio;
      const play = () => {
        const buffer = context.createBuffer(1, Math.round(context.sampleRate * 0.006), context.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * Math.exp(-i / 30);
        const source = context.createBufferSource();
        const filter = context.createBiquadFilter();
        const gain = context.createGain();
        source.buffer = buffer;
        filter.type = 'bandpass';
        filter.frequency.value = 2000 * (0.95 + Math.random() * 0.1);
        filter.Q.value = 5;
        gain.gain.value = 1.2;
        source.connect(filter).connect(gain).connect(context.destination);
        source.start();
      };
      if (context.state === 'running') play();
      else context.resume().then(play).catch(() => {});
    } catch (_) {}
  }

  window.playClickSound = playSound;
  document.addEventListener('pointerdown', playSound);
  document.addEventListener('click', (event) => {
    if (event.detail === 0 && event.target.closest('a, button')) playSound();
  });
})();
