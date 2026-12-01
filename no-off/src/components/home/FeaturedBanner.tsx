'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { clsx } from 'clsx';
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Clock, MapPin, Sparkles } from 'lucide-react';
import { Photo } from '@/components/ui/Photo';
import { Skeleton } from '@/components/ui/States';
import { Reveal } from '@/components/ui/Reveal';
import { formatBRL } from '@/lib/format';
import { HIDDEN_TEXT, salesBadge } from '@/lib/public-events';
import type { EventWithVenue } from '@/types';

const WEEKDAY_LONG = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const MONTH_LONG = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const INTERVAL = 7000;

function longDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  return `${WEEKDAY_LONG[d.getDay()]}, ${d.getDate()} de ${MONTH_LONG[d.getMonth()]}`;
}

/**
 * Banner principal — eventos REAIS escolhidos por pickFeatured()
 * (destaques do super admin → próximo com vendas abertas → próximo publicado).
 */
export function FeaturedBanner({ events }: { events: EventWithVenue[] | null }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = events?.length ?? 0;

  const goTo = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (index >= count) setIndex(0);
  }, [count, index]);

  useEffect(() => {
    if (count < 2 || paused) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), INTERVAL);
    return () => clearInterval(t);
  }, [count, paused]);

  if (events === null)
    return (
      <section className="container-site py-6" aria-hidden="true">
        <Skeleton className="h-[420px] rounded-[28px] sm:h-[380px]" />
      </section>
    );
  if (!count) return null;

  return (
    <section className="container-site py-6" aria-roledescription="carrossel" aria-label="Eventos em destaque"><Reveal>
      <div
        className="relative overflow-hidden rounded-[28px] border border-brand/35 bg-panel shadow-glow-lg"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div className="relative h-[460px] sm:h-[400px] lg:h-[420px]">
          {events.map((e, i) => (
            <Slide key={e.id} event={e} active={i === index} position={`${i + 1} de ${count}`} />
          ))}
        </div>

        {count > 1 && (
          <div className="absolute bottom-5 right-5 z-20 flex items-center gap-3 sm:bottom-8 sm:right-8">
            <div className="hidden items-center gap-1.5 sm:flex" role="tablist" aria-label="Escolher destaque">
              {events.map((e, i) => (
                <button
                  key={e.id}
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Destaque ${i + 1}`}
                  onClick={() => goTo(i)}
                  className={clsx('h-2 rounded-full transition-all duration-500', i === index ? 'w-7 bg-brand-vivid' : 'w-2 bg-white/30 hover:bg-white/60')}
                />
              ))}
            </div>
            <button onClick={() => goTo(index - 1)} aria-label="Destaque anterior" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-ink/60 backdrop-blur-md transition-colors hover:border-brand-bright">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={() => goTo(index + 1)} aria-label="Próximo destaque" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-ink/60 backdrop-blur-md transition-colors hover:border-brand-bright">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </Reveal></section>
  );
}

function Slide({ event: e, active, position }: { event: EventWithVenue; active: boolean; position: string }) {
  const name = e.hidden?.name ? HIDDEN_TEXT.name : e.name;
  const place = e.hidden?.location ? HIDDEN_TEXT.location : e.location_name || (e.venue.slug ? e.venue.name : null);
  const cityState = [e.city || e.venue.city, e.state || e.venue.state].filter(Boolean).join(', ');
  const badge = salesBadge(e);
  const soldOut = e.sales_state === 'sold_out' || e.sales_state === 'ended';
  const price = e.hidden?.price ? null : e.ticket_price;

  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={position}
      aria-hidden={!active}
      className={clsx('absolute inset-0 transition-opacity duration-700 ease-out', active ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0')}
    >
      <div className="absolute inset-0">
        <Photo src={e.cover_image} alt="" zoom={false} className={clsx('transition-transform duration-[7000ms] ease-out', active ? 'scale-100' : 'scale-105')} />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/10" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent sm:from-ink/50" />
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_90%_at_0%_100%,rgba(121,0,255,0.35),transparent_60%)]" />

      <div className="relative flex h-full flex-col justify-end p-6 sm:justify-center sm:p-10 lg:p-14">
        <div className="max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge-soft"><Sparkles className="h-3.5 w-3.5" /> Evento em destaque</span>
            {badge && <span className={badge.tone === 'brand' ? 'badge-brand' : 'badge-muted'}>{badge.label}</span>}
          </div>
          <h2 className="mt-4 line-clamp-2 font-display text-[34px] font-extrabold leading-[1] tracking-[-0.04em] sm:text-[48px] lg:text-[56px]">{name}</h2>

          <ul className="mt-5 flex flex-col gap-2 text-[14px] text-soft sm:flex-row sm:flex-wrap sm:gap-x-6">
            <li className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-brand-bright" />{longDate(e.event_date)}</li>
            {e.start_time && <li className="flex items-center gap-2"><Clock className="h-4 w-4 text-brand-bright" />{e.start_time}</li>}
            {(place || cityState) && (
              <li className="flex min-w-0 items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-brand-bright" />
                <span className="truncate">{[place, cityState].filter(Boolean).join(' · ')}</span>
              </li>
            )}
          </ul>
          {e.dj_names.length > 0 && <p className="mt-3 line-clamp-1 text-[13px] text-mute">{e.dj_names.join(' · ')}</p>}

          <div className="mt-7 flex flex-wrap items-center gap-5">
            <Link href={`/eventos/${e.slug}`} tabIndex={active ? 0 : -1} className="btn-primary group h-[52px] px-7">
              {soldOut ? 'Ver evento' : 'Garantir ingressos'}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            {price !== null && price !== undefined && !soldOut && (
              <p className="text-[13px] text-mute">
                {price === 0 ? 'Entrada gratuita' : <>A partir de <strong className="font-display text-[17px] font-extrabold text-bone">{formatBRL(price)}</strong></>}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
