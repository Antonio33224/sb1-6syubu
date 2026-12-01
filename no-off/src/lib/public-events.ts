/**
 * Mapeamento das linhas de public.public_events (view do banco).
 *
 * A view já devolve NULL nos campos ocultos pelo super admin — o valor real
 * nunca chega ao navegador. Aqui só trocamos o NULL por um texto de exibição
 * ("Em breve" / "Revelado em breve") e, com o local oculto, por um marcador de
 * casa SEM dados reais (sem slug, endereço ou coordenadas).
 */
import type { EventWithVenue, HiddenFields, SalesState, Venue, VenueCategory } from '@/types';

export const HIDDEN_TEXT = {
  name: 'Nome revelado em breve',
  location: 'Local revelado em breve',
  price: 'Em breve',
  capacity: 'Em breve',
} as const;

/** Colunas lidas da view antes da migração 0009 (nunca `*` de events). */
export const PUBLIC_EVENT_COLUMNS_LEGACY =
  'id, slug, name, description, cover_image, gallery, event_date, start_time, category, ticket_price, ticket_url, venue_id, location_name, address, city, state, capacity, tickets_sold, dj_names, music_styles, is_demo, created_at, name_hidden, price_hidden, location_hidden, capacity_hidden, has_tickets';

/** Colunas lidas da view (0009: destaque + estado de venda). */
export const PUBLIC_EVENT_COLUMNS = `${PUBLIC_EVENT_COLUMNS_LEGACY}, featured, featured_order, sales_state`;

/** Erro do PostgREST/Postgres para coluna inexistente (migração 0009 ainda não aplicada). */
export const isMissingColumnError = (e: { code?: string; message?: string } | null | undefined) =>
  Boolean(e && (e.code === '42703' || e.code === 'PGRST204' || /column .* does not exist/i.test(e.message ?? '')));

const SALES_STATES: SalesState[] = ['on_sale', 'upcoming', 'paused', 'sold_out', 'ended', 'none'];

const n = (v: unknown) => (v === null || v === undefined ? null : Number(v));

/** Casa "fantasma" usada quando o local está oculto ou a festa não é numa casa cadastrada. */
export function placeholderVenue(opts: { id: string; name: string; city: string; state: string; category?: VenueCategory; address?: string | null; cover?: string }): Venue {
  return {
    id: `placeholder:${opts.id}`,
    name: opts.name,
    slug: '',
    description: '',
    category: opts.category ?? 'festa',
    city: opts.city,
    state: opts.state,
    neighborhood: '',
    address: opts.address ?? '',
    latitude: 0,
    longitude: 0,
    cover_image: opts.cover ?? '',
    gallery: [],
    instagram_url: null,
    website_url: null,
    price_range: 2,
    music_styles: [],
    opening_days: [],
    approved: false,
    is_demo: false,
    created_at: new Date(0).toISOString(),
  };
}

/** Marcador de casa? (sem página própria, sem mapa). */
export const isPlaceholderVenue = (v: Pick<Venue, 'id'>) => v.id.startsWith('placeholder:');

export function mapPublicEvent(row: Record<string, unknown>, venues: Map<string, Venue>): EventWithVenue {
  const hidden: HiddenFields = {
    name: Boolean(row.name_hidden),
    price: Boolean(row.price_hidden),
    location: Boolean(row.location_hidden),
    capacity: Boolean(row.capacity_hidden),
  };
  const id = String(row.id);
  const city = (row.city as string) ?? '';
  const state = (row.state as string) ?? '';
  const venueId = (row.venue_id as string) ?? null;
  const real = venueId ? venues.get(venueId) : undefined;
  const venue =
    real ??
    placeholderVenue({
      id,
      name: hidden.location ? HIDDEN_TEXT.location : ((row.location_name as string) || 'Local a confirmar'),
      city,
      state,
      category: (row.category as VenueCategory) ?? 'festa',
      address: hidden.location ? null : ((row.address as string) ?? null),
      cover: (row.cover_image as string) ?? '',
    });
  return {
    id,
    venue_id: venueId,
    name: hidden.name ? HIDDEN_TEXT.name : String(row.name ?? ''),
    slug: String(row.slug),
    description: (row.description as string) ?? '',
    cover_image: (row.cover_image as string) ?? '',
    gallery: (row.gallery as string[]) ?? [],
    event_date: String(row.event_date),
    start_time: (row.start_time as string) ?? '23:00',
    category: (row.category as VenueCategory) ?? 'festa',
    ticket_price: n(row.ticket_price),
    ticket_url: (row.ticket_url as string) ?? null,
    location_name: (row.location_name as string) ?? null,
    address: (row.address as string) ?? null,
    city,
    state,
    capacity: n(row.capacity),
    tickets_sold: n(row.tickets_sold),
    dj_names: (row.dj_names as string[]) ?? [],
    music_styles: (row.music_styles as string[]) ?? [],
    is_demo: Boolean(row.is_demo),
    created_at: String(row.created_at),
    has_tickets: Boolean(row.has_tickets),
    featured: Boolean(row.featured),
    featured_order: n(row.featured_order) ?? 0,
    // Sem a 0009 a coluna não existe: undefined = estado desconhecido (a interface não inventa).
    sales_state: SALES_STATES.includes(row.sales_state as SalesState) ? (row.sales_state as SalesState) : undefined,
    hidden,
    venue,
  };
}

// ------------------------------------------------------------------ Home / cards

/** Selo de venda exibido nos cards. null = nada a destacar (venda normal ou estado desconhecido). */
export function salesBadge(e: Pick<EventWithVenue, 'sales_state'>): { label: string; tone: 'muted' | 'brand' } | null {
  switch (e.sales_state) {
    case 'sold_out':
      return { label: 'Ingressos esgotados', tone: 'muted' };
    case 'upcoming':
      return { label: 'Em breve', tone: 'brand' };
    case 'paused':
      return { label: 'Vendas pausadas', tone: 'muted' };
    case 'ended':
      return { label: 'Vendas encerradas', tone: 'muted' };
    default:
      return null;
  }
}

/** Evento ainda vendendo (ou estado desconhecido, sem a 0009)? */
export const isBuyable = (e: Pick<EventWithVenue, 'sales_state'>) => e.sales_state === undefined || e.sales_state === 'on_sale';

/**
 * Eventos do banner principal:
 * 1. marcados como destaque pelo super admin (ordem definida por ele, depois data);
 * 2. sem destaque marcado → o próximo evento com vendas abertas;
 * 3. sem vendas abertas → o próximo evento publicado.
 * `events` já vem só com festas públicas (view) e futuras.
 */
export function pickFeatured<T extends Pick<EventWithVenue, 'featured' | 'featured_order' | 'event_date' | 'start_time' | 'sales_state'>>(events: T[], max = 5): T[] {
  const byDate = (a: T, b: T) => a.event_date.localeCompare(b.event_date) || a.start_time.localeCompare(b.start_time);
  const marked = events.filter((e) => e.featured).sort((a, b) => (a.featured_order ?? 0) - (b.featured_order ?? 0) || byDate(a, b));
  if (marked.length) return marked.slice(0, max);
  const sorted = [...events].sort(byDate);
  const selling = sorted.find((e) => e.sales_state === 'on_sale');
  return selling ? [selling] : sorted.slice(0, 1);
}

/** Normaliza para busca sem acento/maiúsculas. */
export const normalizeSearch = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

/** Busca por nome do evento, artista, local, endereço, cidade ou UF (todos os termos precisam aparecer). */
export function matchesEvent(e: Pick<EventWithVenue, 'name' | 'dj_names' | 'location_name' | 'address' | 'city' | 'state' | 'venue' | 'music_styles'>, query: string): boolean {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const hay = normalizeSearch(
    [e.name, ...(e.dj_names ?? []), ...(e.music_styles ?? []), e.location_name, e.address, e.city, e.state, e.venue?.name, e.venue?.city, e.venue?.neighborhood]
      .filter(Boolean)
      .join(' '),
  );
  return terms.every((t) => hay.includes(t));
}

/** "+250 mil" — número real arredondado PARA BAIXO (nunca infla). */
export function compactCount(n: number): string {
  if (n >= 1_000_000) {
    const v = Math.floor(n / 100_000) / 10;
    return `${v.toLocaleString('pt-BR')} ${v >= 2 ? 'milhões' : 'milhão'}`;
  }
  if (n >= 1000) return `${Math.floor(n / 1000).toLocaleString('pt-BR')} mil`;
  return n.toLocaleString('pt-BR');
}

/** Mínimo de compradores reais para exibir o número na Home (abaixo disso, mensagem institucional). */
export const BUYERS_MIN_TO_SHOW = 100;

/** Preço curto para listas/cards: "Em breve" quando oculto (nunca "Gratuito" por engano). */
export function eventPriceText(e: Pick<EventWithVenue, 'ticket_price' | 'hidden' | 'has_tickets'>, fmt: (n: number | null) => string): string {
  if (e.hidden?.price) return HIDDEN_TEXT.price;
  if (e.ticket_price === null || e.ticket_price === undefined) return e.has_tickets ? '—' : fmt(null);
  return fmt(e.ticket_price);
}

/** Rótulo de preço para cards ("a partir de"), respeitando campos ocultos. */
export function priceLabel(e: Pick<EventWithVenue, 'ticket_price' | 'hidden'>, fmt: (n: number) => string): string | null {
  if (e.hidden?.price) return HIDDEN_TEXT.price;
  if (e.ticket_price === null || e.ticket_price === undefined) return null;
  return e.ticket_price === 0 ? 'Gratuito' : `a partir de ${fmt(e.ticket_price)}`;
}
