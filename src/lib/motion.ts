import { animate, inView, stagger, scroll } from 'motion';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Animações corporativas: sutis, curtas e sem bloquear a leitura. Falhou? mostra tudo. */
export function initMotion() {
  if (reduce) return;
  try {
    const ease = [0.22, 1, 0.36, 1] as const;

    // Entrada do hero (sequência: texto, estatísticas, foto)
    const text = document.querySelector('[data-hero-text]');
    const stats = document.querySelector('[data-hero-stats]');
    const card = document.querySelector('[data-hero-card]');
    if (text) animate(text.children as any, { opacity: [0, 1], transform: ['translateY(24px)', 'translateY(0)'] }, { duration: 0.8, delay: stagger(0.1), ease });
    if (stats) animate(stats, { opacity: [0, 1] }, { duration: 0.8, delay: 0.5 });
    if (card) animate(card, { opacity: [0, 1], transform: ['translateY(30px) scale(.97)', 'translateY(0) scale(1)'] }, { duration: 0.9, delay: 0.25, ease });
    // elementos do hero não precisam do estado inicial oculto
    [stats, card].forEach((el) => el && ((el as HTMLElement).style.opacity = '0'));

    // Contadores (2008, +280 mil, +300)
    document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
      const from = Number(el.dataset.from), to = Number(el.dataset.to);
      const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
      el.textContent = pre + from + suf;
      setTimeout(() => animate(from, to, { duration: 1.6, ease: 'easeOut', onUpdate: (v) => (el.textContent = pre + Math.round(v) + suf) }), 700);
    });

    // Revelação ao rolar
    inView('[data-reveal]', (el) => {
      animate(el, { opacity: [0, 1], transform: ['translateY(28px)', 'translateY(0)'] }, { duration: 0.7, ease });
    }, { margin: '0px 0px -12% 0px' });
    inView('[data-stagger]', (grp) => {
      animate(Array.from(grp.children), { opacity: [0, 1], transform: ['translateY(28px)', 'translateY(0)'] }, { duration: 0.6, delay: stagger(0.09), ease });
    }, { margin: '0px 0px -10% 0px' });

    // Barra de progresso de leitura
    const bar = document.createElement('div');
    bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    scroll(animate(bar, { transform: ['scaleX(0)', 'scaleX(1)'] }, { ease: 'linear' }) as any);

    // Barra fixa do celular entra depois do primeiro scroll
    const sticky = document.querySelector('.sticky-bar');
    if (sticky) animate(sticky, { transform: ['translateY(100%)', 'translateY(0)'] }, { duration: 0.6, delay: 1.2, ease });
  } catch {
    root.classList.remove('js'); // falhou: nada fica escondido
  }
}
