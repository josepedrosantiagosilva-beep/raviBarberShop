(() => {
  const make = (tag, cls, html = '') => Object.assign(document.createElement(tag), { className: cls, innerHTML: html });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // poste de barbeiro: cilindro desenhado coluna por coluna
  const poles = [];
  function addPole(parent, before) {
    const c = make('canvas', 'pole');
    c.width = 200; c.height = 680;
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Poste de barbeiro girando');
    parent.insertBefore(c, before);
    const p = { g: c.getContext('2d'), y: 0, boost: 0, hover: 0, on: false };
    p.g.scale(2, 2);
    c.onpointerenter = () => p.hover = 100; c.onpointerleave = () => p.hover = 0; c.onclick = () => p.boost = 650;
    new IntersectionObserver(([e]) => { const was = p.on; p.on = e.isIntersecting; if (p.on && !was) requestAnimationFrame(loop); }).observe(c);
    poles.push(p);
  }
  const grad = (g, x0, x1, stops) => {
    const m = g.createLinearGradient(x0, 0, x1, 0);
    stops.forEach(([at, c]) => m.addColorStop(at, c)); return m;
  };
  function draw({ g, y: turn }, color) {
    const P = 112, bands = [[0, 34, '#d2b477'], [34, 56, '#17130c'], [56, 90, '#b08a45'], [90, 112, '#17130c']];
    g.clearRect(0, 0, 100, 340);
    g.save(); g.beginPath(); g.rect(18, 72, 64, 196); g.clip();
    for (let x = -32; x < 32; x++) {
      const s = ((turn + Math.asin((x + .5) / 32) / (2 * Math.PI) * P) % P + P) % P;
      for (let y = 72 - P * 2 + s; y < 268; y += P)
        for (const [a, b, c] of bands) { g.fillStyle = c; g.fillRect(50 + x, y + a, 1.4, b - a + .5); }
    }
    g.fillStyle = grad(g, 18, 82, [[0, '#000d'], [.18, '#0004'], [.34, '#fff4'], [.45, '#fff0'], [.72, '#0003'], [1, '#000e']]);
    g.fillRect(18, 72, 64, 196);
    [[29, 4, '#fff9'], [36, 1.5, '#fff5'], [72, 3, '#fff3']].forEach(([x, w, c]) => { g.fillStyle = c; g.fillRect(x, 74, w, 192); });
    g.restore();
    g.fillStyle = grad(g, 10, 90, [[0, '#3a2c12'], [.2, '#fff3cf'], [.36, '#b08a45'], [.52, '#4a3815'], [.74, '#e6cd93'], [1, '#5a4520']]);
    const fill = draw => { g.beginPath(); draw(); g.fill(); };
    fill(() => g.ellipse(50, 58, 34, 28, 0, Math.PI, 0));
    fill(() => g.ellipse(50, 282, 34, 28, 0, 0, Math.PI));
    [[10, 57, 80, 10], [15, 67, 70, 6], [15, 267, 70, 6], [10, 273, 80, 10], [44, 24, 12, 9], [44, 307, 12, 9]].forEach(r => fill(() => g.roundRect(...r, 3)));
    fill(() => g.arc(50, 18, 9, 0, 7)); fill(() => g.arc(50, 322, 9, 0, 7));
    g.fillStyle = '#fff9'; g.fillRect(12, 58, 76, 1); g.fillRect(12, 274, 76, 1);
    g.fillStyle = '#0009'; g.fillRect(15, 72, 70, 1.5); g.fillRect(15, 266, 70, 1.5);
  }
  addPole($('.hero'), $('.mirror'));
  
  // o poste só anima quando está na tela
  let last = 0;
  function loop(t) {
    const p = poles[0]; if (!p.on) return;
    const dt = Math.min((t - last) / 1000, .05); last = t;
    p.boost *= .96; if (motion) p.y -= (45 + p.hover + p.boost) * dt;
    draw(p, '#c8102e');
    if (motion) requestAnimationFrame(loop);
  }
  // maquininha do bloco vermelho
  const el = make('div', 'tool clipper', '<img src="images/t/clipper.webp" alt="">');
  el.style.cssText = 'right:12%;top:14%'; el.setAttribute('aria-hidden', 'true');
  document.querySelector('.band').append(el);
  // pausa o que saiu da tela
  const still = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('still', !e.isIntersecting)));
  document.querySelectorAll('.band,.marquee').forEach(x => still.observe(x));
  const v = document.querySelector('.hero video');
  if (motion) new IntersectionObserver(([e]) => e.isIntersecting ? v.play().catch(() => {}) : v.pause()).observe(v);
})();
