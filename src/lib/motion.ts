import { animate, inView, stagger, scroll } from 'motion';

const qs = <T extends Element>(s: string) => Array.from(document.querySelectorAll<T>(s));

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

    // Contadores (2008, +280 mil, +300): disparam quando ficam visíveis
    qs<HTMLElement>('[data-count]').forEach((el) => {
      const from = Number(el.dataset.from), to = Number(el.dataset.to);
      const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
      el.textContent = pre + from + suf;
      inView(el, () => { animate(from, to, { duration: 1.8, ease: 'easeOut', onUpdate: (v) => (el.textContent = pre + Math.round(v) + suf) }); });
    });

    // H1: palavras entram em sequência
    const h1 = document.querySelector<HTMLElement>('#h1');
    if (h1 && !h1.dataset.split) {
      h1.dataset.split = '1';
      const words = (h1.textContent || '').trim().split(/\s+/);
      h1.setAttribute('aria-label', words.join(' '));
      h1.innerHTML = words.map((w) => `<span aria-hidden="true" style="display:inline-block;opacity:0">${w}</span>`).join(' ');
      animate(Array.from(h1.children), { opacity: [0, 1], transform: ['translateY(22px)', 'translateY(0)'] }, { duration: 0.7, delay: stagger(0.07, { startDelay: 0.15 }), ease });
    }

    // Selos flutuando de leve na foto do hero
    qs<HTMLElement>('[data-float]').forEach((el, i) =>
      animate(el, { transform: ['translateY(0px)', 'translateY(-9px)', 'translateY(0px)'] }, { duration: 5 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.6 }));

    // Parallax suave: foto do hero, foto do líder e fundo do CTA final
    const para = (sel: string, y: [number, number], scale?: [number, number]) =>
      qs<HTMLElement>(sel).forEach((el) => {
        const tgt = el.closest('section') || el;
        scroll(animate(el, { transform: [`translateY(${y[0]}px) scale(${scale ? scale[0] : 1})`, `translateY(${y[1]}px) scale(${scale ? scale[1] : 1})`] }, { ease: 'linear' }) as any, { target: tgt as Element, offset: ['start end', 'end start'] });
      });
    if (!matchMedia('(pointer: coarse)').matches || innerWidth > 600) {
      para('.hero-photo > img', [0, -40]);
      para('.leader-photo img', [-24, 24], [1.08, 1.08]);
    }
    para('.final .bg img', [-30, 30], [1.12, 1.2]);

    // Foto do líder: revelação em cortina
    qs<HTMLElement>('.leader-photo').forEach((el) =>
      inView(el, () => { animate(el, { clipPath: ['inset(0 0 100% 0 round 24px)', 'inset(0 0 0% 0 round 24px)'] }, { duration: 1.1, ease }); }));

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
