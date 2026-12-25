(() => {
  const root = document.documentElement, box = document.querySelector('#intro');
  if (!root.classList.contains('intro') || location.hash) { root.classList.remove('intro', 'wait'); return box.remove(); }
  history.scrollRestoration = 'manual'; scrollTo({ top: 0, behavior: 'instant' });
  const core = box.querySelector('.core'), video = core.querySelector('video');
  const mirror = document.querySelector('.mirror'), heroVideo = mirror.querySelector('video');
  const timers = [];
  const esc = e => { if (e.key === 'Escape') done(); };
  function done() {
    timers.forEach(clearTimeout); removeEventListener('keydown', esc);
    root.classList.remove('intro', 'wait'); box.remove();
    try { sessionStorage.setItem('ravy', '1'); } catch {}
  }
  // a faixa central encolhe até a posição exata do espelho
  function morph() {
    heroVideo.currentTime = video.currentTime;
    const r = mirror.getBoundingClientRect();
    Object.assign(core.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    box.classList.add('morph');
    root.classList.remove('wait');
  }
  addEventListener('keydown', esc);
  box.querySelector('button').onclick = done;
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 700))]).then(() => {
    if (!box.isConnected) return;
    box.classList.add('go');
    timers.push(setTimeout(morph, 1600), setTimeout(done, 2500));
  });
})();
