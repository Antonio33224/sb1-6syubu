/**
 * Home Ingressos+: escolha do banner em destaque, selos de venda, busca,
 * contador de compradores (nunca inflado) e compatibilidade sem a migração 0009.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  compactCount,
  isBuyable,
  isMissingColumnError,
  mapPublicEvent,
  matchesEvent,
  pickFeatured,
  PUBLIC_EVENT_COLUMNS,
  PUBLIC_EVENT_COLUMNS_LEGACY,
  salesBadge,
} from '../src/lib/public-events';
import type { EventWithVenue, SalesState } from '../src/types';

const row = (o: Record<string, unknown> = {}) => ({
  id: String(o.id ?? 'e1'),
  slug: String(o.slug ?? 'festa'),
  name: 'Vintage Culture',
  description: '',
  cover_image: '/x.jpg',
  gallery: [],
  event_date: '2026-12-15',
  start_time: '23:00',
  category: 'festa',
  ticket_price: 120,
  ticket_url: null,
  venue_id: null,
  location_name: 'Allianz Parque',
  address: 'Av. Francisco Matarazzo, 1705',
  city: 'São Paulo',
  state: 'SP',
  capacity: null,
  tickets_sold: 0,
  dj_names: ['Vintage Culture', 'Alok'],
  music_styles: ['House'],
  is_demo: false,
  created_at: '2026-11-01T00:00:00Z',
  name_hidden: false,
  price_hidden: false,
  location_hidden: false,
  capacity_hidden: false,
  has_tickets: true,
  ...o,
});
const ev = (o: Record<string, unknown> = {}) => mapPublicEvent(row(o), new Map());

test('mapPublicEvent lê featured/sales_state da 0009 e tolera a view antiga', () => {
  const e = ev({ featured: true, featured_order: 3, sales_state: 'sold_out' });
  assert.equal(e.featured, true);
  assert.equal(e.featured_order, 3);
  assert.equal(e.sales_state, 'sold_out');

  const legacy = ev(); // sem as colunas novas
  assert.equal(legacy.featured, false);
  assert.equal(legacy.sales_state, undefined, 'estado desconhecido — a interface não inventa');
  assert.equal(isBuyable(legacy), true);

  assert.equal(ev({ sales_state: 'qualquer-coisa' }).sales_state, undefined, 'valor inesperado é descartado');
});

test('colunas: a lista nova estende a antiga; erro de coluna inexistente é detectado', () => {
  assert.ok(PUBLIC_EVENT_COLUMNS.startsWith(PUBLIC_EVENT_COLUMNS_LEGACY));
  for (const c of ['featured', 'featured_order', 'sales_state']) assert.ok(PUBLIC_EVENT_COLUMNS.includes(c));
  assert.equal(isMissingColumnError({ code: '42703', message: 'column public_events.featured does not exist' }), true);
  assert.equal(isMissingColumnError({ message: 'column "sales_state" does not exist' }), true);
  assert.equal(isMissingColumnError({ code: '42501', message: 'permission denied' }), false);
  assert.equal(isMissingColumnError(null), false);
});

test('selos de venda: esgotado, em breve, pausado, encerrado; venda normal sem selo', () => {
  const badge = (s: SalesState | undefined) => salesBadge({ sales_state: s });
  assert.deepEqual(badge('sold_out'), { label: 'Ingressos esgotados', tone: 'muted' });
  assert.deepEqual(badge('upcoming'), { label: 'Em breve', tone: 'brand' });
  assert.equal(badge('paused')?.label, 'Vendas pausadas');
  assert.equal(badge('ended')?.label, 'Vendas encerradas');
  assert.equal(badge('on_sale'), null);
  assert.equal(badge('none'), null);
  assert.equal(badge(undefined), null);
});

test('banner: destaques do admin primeiro (ordem, depois data); senão próximo à venda; senão próximo', () => {
  const a = ev({ id: 'a', event_date: '2026-12-20', featured: true, featured_order: 1, sales_state: 'on_sale' });
  const b = ev({ id: 'b', event_date: '2026-12-10', featured: true, featured_order: 0, sales_state: 'sold_out' });
  const c = ev({ id: 'c', event_date: '2026-12-05', sales_state: 'on_sale' });
  const d = ev({ id: 'd', event_date: '2026-12-01', sales_state: 'upcoming' });
  assert.deepEqual(pickFeatured([a, b, c, d]).map((e) => e.id), ['b', 'a']);

  assert.deepEqual(pickFeatured([c, d]).map((e) => e.id), ['c'], 'sem destaque: próximo com vendas abertas');
  assert.deepEqual(pickFeatured([d]).map((e) => e.id), ['d'], 'sem vendas abertas: próximo publicado');
  assert.deepEqual(pickFeatured([]), []);

  const many: EventWithVenue[] = Array.from({ length: 8 }, (_, i) => ev({ id: `f${i}`, featured: true, featured_order: i }));
  assert.equal(pickFeatured(many).length, 5, 'carrossel limitado');
});

test('busca: nome, artista, local, cidade e UF — sem acento e com vários termos', () => {
  const e = ev();
  for (const q of ['vintage', 'ALOK', 'allianz', 'sao paulo', 'São Paulo SP', 'house', 'matarazzo', '']) assert.equal(matchesEvent(e, q), true, q);
  for (const q of ['rio de janeiro', 'vintage curitiba']) assert.equal(matchesEvent(e, q), false, q);
});

test('contador de compradores arredonda PARA BAIXO (nunca infla)', () => {
  assert.equal(compactCount(347), '347');
  assert.equal(compactCount(1999), '1 mil');
  assert.equal(compactCount(250_999), '250 mil');
  assert.equal(compactCount(1_290_000), '1,2 milhão');
  assert.equal(compactCount(2_000_000), '2 milhões');
});
