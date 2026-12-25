(() => {
  const ease = 'cubic-bezier(.22,1,.36,1)', lbi = $('#lbi');
  $('#status').classList.toggle('closed', !open);

  // menu: fundo escurecido, fecha ao tocar fora ou com Esc
  const scrim = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'scrim' }));
  scrim.onclick = () => toggle(false);
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { toggle(false); mb.focus(); } });

  // sublinhado da seção atual
  const links = $$('#menu a:not(.btn)');
  const spy = new IntersectionObserver(list => list.forEach(e => links.forEach(a => {
    if (a.hash === '#' + e.target.id) a.classList.toggle('here', e.isIntersecting);
  })), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => spy.observe($(a.hash)));

  // altura suave do agendamento
  const smooth = fn => (...args) => {
    const from = form.offsetHeight;
    form.getAnimations().forEach(a => a.cancel());
    fn(...args);
    const to = form.offsetHeight;
    if (motion && from !== to) form.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 420, easing: ease });
  };
  show_step = smooth(show_step);
  form.onchange = smooth(form.onchange);

  // total contando
  const paint = render;
  let shown = 0, raf;
  render = () => {
    paint();
    cancelAnimationFrame(raf);
    const from = shown, to = total();
    if (!motion || from === to) { shown = to; return; }
    const els = [$('#sum'), $('#total')], text = els.map(e => e.textContent), start = performance.now();
    const tick = t => {
      const p = Math.max(0, Math.min((t - start) / 450, 1));
      shown = Math.round(from + (to - from) * (1 - (1 - p) ** 3));
      els.forEach((e, i) => e.textContent = text[i].replace(`R$ ${to}`, `R$ ${shown}`));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    tick(start);
  };

  // aviso de envio (sem atrasar a abertura do WhatsApp)
  form.addEventListener('sent', () => {
    const b = $('#go');
    b.classList.add('sending'); b.disabled = true; b.textContent = 'Abrindo o WhatsApp…';
    setTimeout(() => { b.classList.remove('sending'); b.disabled = false; if (step === 2) b.textContent = 'Enviar pelo WhatsApp'; }, 2500);
  });

  // foto cresce a partir da miniatura
  shots.forEach(s => s.addEventListener('click', async () => {
    if (!motion) return;
    lbi.style.opacity = 0;
    await lbi.decode().catch(() => {});
    lbi.style.opacity = '';
    const a = s.getBoundingClientRect(), b = lbi.getBoundingClientRect();
    const z = Math.min(b.width / lbi.naturalWidth, b.height / lbi.naturalHeight);
    if (!z) return;
    const k = Math.max(a.width / (lbi.naturalWidth * z), a.height / (lbi.naturalHeight * z));
    lbi.animate([
      { transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${k})`, clipPath: `inset(${(b.height - a.height / k) / 2}px ${(b.width - a.width / k) / 2}px)` },
      { transform: 'none', clipPath: 'inset(0px 0px)' }
    ], { duration: 450, easing: ease });
  }));

  // troca de foto deslizando e arrastar com o dedo
  let busy = false, x0 = null, dx = 0;
  const go = async d => {
    if (busy) return;
    if (!motion) { lbi.style.translate = ''; return show(cur + d); }
    busy = true;
    await lbi.animate([{ translate: lbi.style.translate || '0px', opacity: 1 }, { translate: `${-d * 60}px`, opacity: 0 }], { duration: 160, easing: 'ease-in', fill: 'forwards' }).finished;
    show(cur + d);
    await lbi.decode().catch(() => {});
    lbi.getAnimations().forEach(a => a.cancel());
    lbi.style.translate = '';
    lbi.animate([{ translate: `${d * 60}px`, opacity: 0 }, { translate: '0px', opacity: 1 }], { duration: 320, easing: ease });
    busy = false;
  };
  $('#prev').onclick = () => go(-1);
  $('#next').onclick = () => go(1);
  lb.onkeydown = e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); };
  lbi.draggable = false;
  lbi.onpointerdown = e => { if (busy || !e.isPrimary) return; x0 = e.clientX; dx = 0; lbi.setPointerCapture(e.pointerId); };
  lbi.onpointermove = e => { if (x0 === null || !e.isPrimary) return; dx = e.clientX - x0; lbi.style.translate = `${dx}px`; };
  lbi.onpointerup = lbi.onpointercancel = e => {
    if (x0 === null) return;
    x0 = null;
    if (e.type === 'pointerup' && Math.abs(dx) > 50) return go(dx < 0 ? 1 : -1);
    if (motion) lbi.animate([{ translate: `${dx}px` }, { translate: '0px' }], { duration: 250, easing: ease });
    lbi.style.translate = '';
  };
})();
