(() => {
  const form = document.querySelector('#form');
  const box = s => form.querySelector(`input[value="${s}"]`);
  let ac;
  // sons sintetizados: maquininha, navalha e tesoura
  function noise(at, dur, freq, vol) {
    const b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length) * vol;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; s.connect(f).connect(ac.destination); s.start(ac.currentTime + at);
  }
  function buzz() {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = 'sawtooth'; o.frequency.value = 118; g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + .8);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .8);
  }
  const sounds = { Corte: buzz, Barba: () => noise(0, .5, 3200, .5), 'Cavanhaque e bigode': () => { noise(0, .07, 5500, 1); noise(.17, .07, 6500, 1); } };
  form.addEventListener('change', e => {
    if (e.target.name !== 's' || !e.target.checked) return;
    ac ??= new AudioContext(); sounds[e.target.value]?.();
  });
})();
