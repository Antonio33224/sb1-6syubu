'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, MapPin, Search, X } from 'lucide-react';
import { useApp } from '@/components/providers/AppProviders';
import { Photo } from '@/components/ui/Photo';
import { CATEGORY_LABEL, formatEventDate } from '@/lib/format';
import { HIDDEN_TEXT, matchesEvent, normalizeSearch } from '@/lib/public-events';
import type { EventWithVenue, Venue } from '@/types';

/** Busca global (Ctrl+K / "/"): eventos e casas reais, sem acento/maiúsculas. */
export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data } = useApp();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [venues, setVenues] = useState<Venue[]>([]);
  const [events, setEvents] = useState<EventWithVenue[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 30);
    setLoading(true);
    Promise.all([data.listVenues(), data.listEvents({ upcomingOnly: true })])
      .then(([v, e]) => {
        setVenues(v);
        setEvents(e);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, data, onClose]);

  const term = q.trim();
  const results = useMemo(() => {
    if (!term) return { events: events.slice(0, 6), venues: venues.slice(0, 4) };
    const t = normalizeSearch(term);
    return {
      events: events.filter((e) => matchesEvent(e, term)).slice(0, 8),
      venues: venues.filter((v) => normalizeSearch(`${v.name} ${v.city} ${v.neighborhood} ${v.music_styles.join(' ')}`).includes(t)).slice(0, 5),
    };
  }, [term, venues, events]);

  if (!open) return null;

  const seeAll = () => {
    onClose();
    router.push(term ? `/eventos?q=${encodeURIComponent(term)}` : '/eventos');
  };

  return (
    <div className="fixed inset-0 z-[60] animate-fade-in bg-ink/90 backdrop-blur-xl" role="dialog" aria-modal="true" aria-label="Pesquisar">
      <div aria-hidden="true" className="hero-light pointer-events-none absolute inset-0 opacity-60" />
      <div className="container-site relative flex h-full max-w-4xl flex-col pt-6 sm:pt-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            seeAll();
          }}
          className="flex items-center gap-3 rounded-full border border-white/10 bg-panel/90 py-2 pl-5 pr-2 shadow-glow"
        >
          <Search className="h-5 w-5 shrink-0 text-mute" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Busque por artista, evento ou cidade..."
            aria-label="Buscar"
            className="min-w-0 flex-1 bg-transparent text-[16px] text-bone placeholder:text-mute focus:outline-none sm:text-[18px]"
          />
          <button type="button" onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-mute hover:text-bone" aria-label="Fechar">
            <X className="h-4 w-4" />
          </button>
        </form>

        <div className="no-scrollbar mt-6 flex-1 overflow-y-auto pb-10">
          <p className="mb-3 px-2 text-[12px] font-bold text-mute">{term ? 'Eventos' : 'Próximos eventos'}</p>
          {loading && !events.length ? (
            <p className="px-2 text-sm text-mute">Carregando…</p>
          ) : results.events.length === 0 ? (
            <p className="px-2 text-sm text-mute">Nenhum evento para “{term}”.</p>
          ) : (
            <ul className="grid gap-1.5">
              {results.events.map((e) => {
                const d = formatEventDate(e.event_date);
                return (
                  <li key={e.id}>
                    <Link href={`/eventos/${e.slug}`} onClick={onClose} className="group flex items-center gap-4 rounded-2xl p-2.5 transition-colors hover:bg-panel">
                      <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                        <Photo src={e.cover_image} alt="" zoom={false} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-bold group-hover:text-brand-bright">{e.hidden?.name ? HIDDEN_TEXT.name : e.name}</span>
                        <span className="mt-0.5 flex items-center gap-1 truncate text-[12px] text-mute">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {e.venue.name} · {e.city || e.venue.city}
                        </span>
                      </span>
                      <span className="shrink-0 rounded-xl border border-line bg-ink px-3 py-1.5 text-center">
                        <span className="block font-display text-[16px] font-extrabold leading-none">{d.day}</span>
                        <span className="text-[10px] font-bold tracking-[0.12em] text-brand-bright">{d.month}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <button onClick={seeAll} className="mt-3 flex w-full items-center justify-between rounded-2xl border border-line px-4 py-3 text-[13px] font-semibold text-brand-bright transition-colors hover:border-brand/50">
            {term ? `Ver todos os resultados para “${term}”` : 'Ver todos os eventos'}
            <ArrowRight className="h-4 w-4" />
          </button>

          {results.venues.length > 0 && (
            <>
              <p className="mb-3 mt-8 px-2 text-[12px] font-bold text-mute">Lugares</p>
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {results.venues.map((v) => (
                  <li key={v.id}>
                    <Link href={`/boates/${v.slug}`} onClick={onClose} className="group flex items-center gap-3 rounded-2xl p-2.5 transition-colors hover:bg-panel">
                      <span className="h-11 w-14 shrink-0 overflow-hidden rounded-xl">
                        <Photo src={v.cover_image} alt="" zoom={false} />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-bold group-hover:text-brand-bright">{v.name}</span>
                        <span className="text-[12px] text-mute">{CATEGORY_LABEL[v.category]} · {v.city}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
