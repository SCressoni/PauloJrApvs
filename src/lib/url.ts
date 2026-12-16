/** Prefixa caminhos internos com o `base` do Astro (necessário em GitHub Pages: /PauloJrApvs). */
export const withBase = (p: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + p;
