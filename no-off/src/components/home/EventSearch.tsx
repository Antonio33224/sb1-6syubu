'use client';
import { useRouter } from 'next/navigation';
import { useId, useMemo, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import { Photo } from '@/components/ui/Photo';
import { formatEventDate } from '@/lib/format';
import { HIDDEN_TEXT, matchesEvent } from '@/lib/public-events';
import type { EventWithVenue } from '@/types';

/**
 * Busca por artista, evento, local ou cidade — filtra os eventos REAIS já
 * carregados da view pública e sugere enquanto o usuário digita.
 * Enter/seta → /eventos?q=… (página de descoberta com a mesma busca).
 */
export function EventSearch({
  events,
  initial = '',
  size = 'lg',
  onSearch,
  className,
}: {
  events: EventWithVenue[] | null;
  initial?: string;
  size?: 'lg' | 'md';
  /** Sem onSearch, navega para /eventos?q=. */
  onSearch?: (q: string) => void;
  className?: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const blurTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const suggestions = useMemo(() => {
    if (!events || q.trim().length < 2) return [];
    return events.filter((e) => matchesEvent(e, q)).slice(0, 6);
  }, [events, q]);

  const submit = (value = q) => {
    const term = value.trim();
    setOpen(false);
    if (onSearch) return onSearch(term);
    router.push(term ? `/eventos?q=${encodeURIComponent(term)}` : '/eventos');
  };

  const go = (e: EventWithVenue) => {
    setOpen(false);
    router.push(`/eventos/${e.slug}`);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || !suggestions.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      go(suggestions[active]!);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const showList = open && q.trim().length >= 2;

  return (
    <div className={clsx('relative w-full', className)}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className={clsx(
          'flex items-center gap-3 rounded-full border border-white/10 bg-panel/90 pl-5 shadow-card backdrop-blur-md transition-all focus-within:border-brand/60 focus-within:shadow-glow',
          size === 'lg' ? 'h-[64px] pr-2' : 'h-[54px] pr-1.5',
        )}
      >
        <Search className="h-5 w-5 shrink-0 text-mute" aria-hidden="true" />
        <label htmlFor={`${listId}-input`} className="sr-only">
          Buscar eventos
        </label>
        <input
          id={`${listId}-input`}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => {
            clearTimeout(blurTimer.current);
            setOpen(true);
          }}
          onBlur={() => {
            blurTimer.current = setTimeout(() => setOpen(false), 150);
          }}
          onKeyDown={onKeyDown}
          placeholder="Busque por artista, evento ou cidade..."
          autoComplete="off"
          enterKeyHint="search"
          className={clsx('min-w-0 flex-1 bg-transparent text-bone placeholder:text-mute focus:outline-none', size === 'lg' ? 'text-[15px] sm:text-[16px]' : 'text-[14px]')}
        />
        <button type="submit" aria-label="Buscar" className={clsx('btn-round', size === 'lg' ? 'h-12 w-12' : 'h-11 w-11')}>
          <ArrowRight className="h-5 w-5" />
        </button>
      </form>

      {showList && (
        <div
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-[calc(100%+10px)] z-30 animate-fade-in overflow-hidden rounded-3xl border border-line bg-ink-2/95 p-2 shadow-glow backdrop-blur-xl"
        >
          {!events ? (
            <p className="px-4 py-4 text-[13px] text-mute">Carregando eventos…</p>
          ) : suggestions.length === 0 ? (
            <p className="px-4 py-4 text-[13px] text-mute">Nenhum evento encontrado para “{q.trim()}”.</p>
          ) : (
            <>
              {suggestions.map((e, i) => {
                const d = formatEventDate(e.event_date);
                const name = e.hidden?.name ? HIDDEN_TEXT.name : e.name;
                return (
                  <button
                    key={e.id}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={active === i}
                    type="button"
                    onMouseDown={(ev) => ev.preventDefault()}
                    onClick={() => go(e)}
                    onMouseEnter={() => setActive(i)}
                    className={clsx('flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors', active === i ? 'bg-panel-2' : 'hover:bg-panel')}
                  >
                    <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                      <Photo src={e.cover_image} alt="" zoom={false} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-bold">{name}</span>
                      <span className="mt-0.5 flex items-center gap-1 truncate text-[12px] text-mute">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {[e.location_name && !e.hidden?.location ? e.location_name : null, e.city].filter(Boolean).join(' · ')}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block font-display text-[15px] font-extrabold leading-none">{d.day}</span>
                      <span className="text-[10px] font-bold tracking-[0.12em] text-brand-bright">{d.month}</span>
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                onMouseDown={(ev) => ev.preventDefault()}
                onClick={() => submit()}
                className="mt-1 flex w-full items-center justify-between rounded-2xl px-4 py-3 text-[13px] font-semibold text-brand-bright transition-colors hover:bg-panel"
              >
                Ver todos os resultados para “{q.trim()}”
                <ArrowRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
