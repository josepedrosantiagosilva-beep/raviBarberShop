const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0'), hm = m => `${pad(m / 60 | 0)}:${pad(m % 60)}`;
// horário sempre no fuso da barbearia
const shopNow = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Fortaleza' }));
const OPEN = 480, CLOSE = 1080;
const minutes = d => d.getHours() * 60 + d.getMinutes();
const form = $('#form'), msg = $('#msg');

const now = shopNow(), m = minutes(now), sunday = now.getDay() === 0;
// dias sem atendimento (dia/mês): edite aqui
const FECHADO = ['25/12', '01/01'];
const dm = d => d.toLocaleDateString('pt-BR').slice(0, 5);
const off = d => d.getDay() === 0 || FECHADO.includes(dm(d));
const open = !off(now) && m >= OPEN && m < CLOSE;
const next = new Date(now);
do next.setDate(next.getDate() + 1); while (off(next));
$('#status').textContent = open ? 'Aberto agora, até as 18h'
  : !off(now) && m < OPEN ? 'Fechado agora. Abre hoje às 8h'
  : `Fechado agora. Volta ${next.toLocaleDateString('pt-BR', { weekday: 'long' })}, ${dm(next)}, às 8h`;
$(sunday ? '#sun' : '#wk').classList.add('now');
$('#yr').textContent = now.getFullYear();

const motion = matchMedia('(prefers-reduced-motion:no-preference)').matches;
const chip = (name, value, html, cls = '') => `<label class="${cls}"><input type="radio" name="${name}" value="${value}"><span>${html}</span></label>`;
let days = '', count = 0;
for (let i = 0; count < 12; i++) {
  const d = shopNow(); d.setDate(d.getDate() + i);
  if (off(d) || (i === 0 && m >= CLOSE - 30)) continue;
  const date = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
  const label = i === 0 ? 'Hoje' : d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
  days += chip('dia', `${date}/${d.getFullYear()}`, `${label}<br><b>${date}</b>`);
  count++;
}
$('#days').innerHTML = days;

const isToday = v => v === shopNow().toLocaleDateString('pt-BR');
const data = () => new FormData(form);
function times(day) {
  const old = data().get('hora');
  let html = '';
  for (let t = OPEN; t <= CLOSE - 30; t += 30)
    if (!isToday(day) || t > minutes(shopNow())) html += chip('hora', hm(t), hm(t), t < 720 ? 'am' : 'pm');
  $('#times').innerHTML = html || '<p>Sem horários hoje. Escolha outro dia.</p>';
  const hasAm = !!$('#times .am'), am = $('input[name=per][value=am]');
  am.disabled = !hasAm;
  if (!hasAm) $('input[name=per][value=pm]').checked = true;
  $('#times').dataset.p = data().get('per') || 'pm';
  const same = $(`input[name=hora][value="${old}"]`);
  if (same) same.checked = true;
  $('#slot').hidden = false;
}

const picked = () => $$('input[name=s]:checked');
const total = () => picked().reduce((a, i) => a + +i.dataset.p, 0);
const steps = $$('.step'), tabs = $$('.steps button');
let step = 0;
function render() {
  const f = data(), n = picked().length;
  const when = f.get('dia') ? `${f.get('dia')}${f.get('hora') ? ' às ' + f.get('hora') : ', falta o horário'}` : 'Escolha o dia';
  $('#items').innerHTML = picked().map(i => `<li>${i.value}<span>R$ ${i.dataset.p}</span></li>`).join('');
  $('#total').textContent = `R$ ${total()}`;
  $('#when').textContent = when;
  $('#sum').textContent = step === 2 ? '' : step === 1 ? when : n ? `${n} ${n > 1 ? 'serviços' : 'serviço'}, R$ ${total()}` : 'Nenhum serviço ainda';
}
function show_step(n) {
  form.style.setProperty('--dir', n < step ? -1 : 1);
  step = n;
  steps.forEach((s, i) => s.hidden = i !== n);
  tabs.forEach((t, i) => i === n ? t.setAttribute('aria-current', 'step') : t.removeAttribute('aria-current'));
  $('.steps').style.backgroundSize = `${(n + 1) * 33.34}% 3px, 100% 3px`;
  $('#back').hidden = !n;
  $('#go').textContent = n < 2 ? 'Continuar' : 'Enviar pelo WhatsApp';
  msg.textContent = '';
  render();
  steps[n].focus({ preventScroll: true });
  if (form.getBoundingClientRect().top < 70) form.scrollIntoView();
}
function check(n) {
  const f = data();
  if (n === 0) return picked().length ? '' : 'Escolha pelo menos um serviço.';
  if (n === 1) {
    if (!f.get('dia')) return 'Escolha o dia.';
    if (!f.get('hora')) return 'Escolha o horário.';
    return isToday(f.get('dia')) && f.get('hora') <= hm(minutes(shopNow())) ? 'Esse horário já passou. Escolha outro.' : '';
  }
  return f.get('nome').trim() ? '' : 'Escreva seu nome.';
}
const fail = text => {
  msg.textContent = text;
  if (motion) msg.animate([{ translate: '-10px' }, { translate: '10px' }, { translate: '-5px' }, { translate: '0' }], 350);
};
// vai até o passo pedido, parando no primeiro incompleto
const advance = target => {
  for (let i = 0; i < target; i++) {
    const err = check(i);
    if (err) { if (i !== step) show_step(i); fail(err); return false; }
  }
  if (target !== step) show_step(target);
  return true;
};
tabs.forEach((t, i) => t.onclick = () => i < step ? show_step(i) : advance(i));
$('#back').onclick = () => show_step(step - 1);
form.onchange = e => {
  const { name, value } = e.target;
  if (name === 'dia') times(value);
  if (name === 'per') $('#times').dataset.p = value;
  msg.textContent = '';
  render();
  if (motion && name === 's') $('#sum').animate([{ scale: 1 }, { scale: 1.08 }, { scale: 1 }], 300);
};
form.onsubmit = e => {
  e.preventDefault();
  if (step < 2) return advance(step + 1);
  if (!advance(2)) return;
  if (check(2)) return fail(check(2));
  const f = data();
  const text = `Olá! Quero pedir um horário.\nNome: ${f.get('nome').trim()}\nServiços: ${picked().map(i => i.value).join(', ')}\nData: ${f.get('dia')}\nHorário: ${f.get('hora')}\nTotal: R$ ${total()}\nObservação: ${f.get('obs').trim() || 'nenhuma'}${ref ? '\nReferência: foto "' + ref + '" do site' : ''}`;
  location.href = 'https://wa.me/5588999020134?text=' + encodeURIComponent(text);
  form.dispatchEvent(new Event('sent'));
};

const shots = $$('button.shot'), lb = $('#lb');
let cur = 0;
const show = n => {
  cur = (n + shots.length) % shots.length;
  const img = shots[cur].querySelector('img');
  $('#lbi').src = img.src; $('#lbi').alt = img.alt;
};
shots.forEach((s, n) => s.onclick = () => { show(n); lb.showModal(); });
$('#prev').onclick = () => show(cur - 1);
$('#next').onclick = () => show(cur + 1);
$('#close').onclick = () => lb.close();
lb.onkeydown = e => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); };

const menu = $('#menu'), mb = $('#mb');
const toggle = v => { menu.classList.toggle('open', v); mb.setAttribute('aria-expanded', v); };
mb.onclick = () => toggle(!menu.classList.contains('open'));
menu.onclick = e => { if (e.target.closest('a')) toggle(false); };

const inView = new Set();
const barWatch = new IntersectionObserver(list => {
  list.forEach(e => e.isIntersecting ? inView.add(e.target) : inView.delete(e.target));
  $('#bar').classList.toggle('off', inView.size > 0);
});
[$('#agendar'), $('.hero')].forEach(el => barWatch.observe(el));
if (matchMedia('(prefers-reduced-motion:reduce)').matches) $$('video').forEach(v => { v.autoplay = false; v.pause(); });
else new IntersectionObserver(([e]) => e.isIntersecting ? $('#v2').play().catch(() => {}) : $('#v2').pause()).observe($('#v2'));

$('.marquee div').innerHTML = ['Corte', 'Barba', 'Degradê', 'Sobrancelha', 'Cavanhaque'].map(w => `<span>${w}</span>`).join('').repeat(4);
addEventListener('scroll', () => $('#top').style.setProperty('--sc', scrollY / (document.documentElement.scrollHeight - innerHeight)), { passive: true });

if (motion) {
  const h1 = $('h1'), mark = $('.mark');
  h1.setAttribute('aria-label', h1.textContent);
  let k = 0;
  h1.querySelectorAll(':scope>span').forEach(l => l.innerHTML = l.textContent.split(' ').map(w => `<span class="w" aria-hidden="true"><span style="--i:${k++}">${w}</span></span>`).join(' '));
  mark.innerHTML = [...mark.textContent].map((l, i) => `<span style="--i:${i}">${l}</span>`).join('');
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  $$('h2, .sub, .cols>div, .shot, dl>div, .visit .btn, .mark').forEach(el => {
    el.style.setProperty('--i', Math.min([...el.parentElement.children].indexOf(el), 3));
    el.classList.add('rv');
    io.observe(el);
  });
  if (matchMedia('(pointer:fine)').matches) {
    const hero = $('.hero'), mirror = $('.mirror');
    hero.onpointermove = e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      mirror.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 8}deg)`;
    };
    hero.onpointerleave = () => mirror.style.transform = '';
  }
}

let ref = '';
$('#want').onclick = () => {
  ref = shots[cur].querySelector('span').textContent; lb.close();
  const c = $('input[value="Corte"]'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true }));
  show_step(0); $('#agendar').scrollIntoView();
};
