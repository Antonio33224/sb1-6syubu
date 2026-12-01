/**
 * Design tokens do Ingressos+ — fonte única usada pelo Tailwind (tailwind.config.ts)
 * e espelhada nas variáveis CSS de src/styles/globals.css.
 *
 * Contraste sobre o fundo #050507 (WCAG 2.1):
 * - brand       #7900FF → 3,1:1  (componentes de UI e texto grande; fundo de botão com texto branco = 6,5:1)
 * - brandVivid  #9200FF → 3,5:1  (destaques em títulos grandes, gradientes, hover)
 * - brandBright #B57BFF → 7,0:1  (texto pequeno roxo: links, eyebrows, foco, estados ativos — AA)
 * - mute        #85818D → 5,3:1  (texto auxiliar — AA)
 * - soft        #C6C3CC → 11:1   (texto secundário)
 */
export const palette = {
  /** Preto principal. */
  ink: '#050507',
  /** Preto secundário (seções alternadas, menus, modais). */
  ink2: '#0B0A10',
  /** Fundo de cards. */
  panel: '#111017',
  /** Card elevado / hover / inputs. */
  panel2: '#18161F',
  /** Bordas — equivalente sólido de rgba(255,255,255,0.10) sobre o preto. */
  line: '#221F2A',
  bone: '#FFFFFF',
  soft: '#C6C3CC',
  mute: '#85818D',
  /** Roxo principal. */
  brand: '#7900FF',
  /** Roxo vibrante. */
  brandVivid: '#9200FF',
  /** Roxo claro para texto pequeno (AA). */
  brandBright: '#B57BFF',
  /** Roxo escuro (pressionado, fundos de destaque). */
  brandDeep: '#30005C',
  brandSoft: 'rgba(121,0,255,0.14)',
} as const;
