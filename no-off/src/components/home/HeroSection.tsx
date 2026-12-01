'use client';
import Link from 'next/link';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Photo } from '@/components/ui/Photo';
import { formatEventDate } from '@/lib/format';
import { BUYERS_MIN_TO_SHOW, compactCount, HIDDEN_TEXT } from '@/lib/public-events';
import type { EventWithVenue } from '@/types';
import { EventSearch } from './EventSearch';

/** Imagem institucional usada quando nenhum evento tem capa cadastrada. */
const FALLBACK_IMAGE = '/images/hero-crowd.jpg';

export function HeroSection({
  events,
  heroEvent,
  buyers,
}: {
  /** Eventos públicos futuros (null = carregando). */
  events: EventWithVenue[] | null;
  /** Evento real cuja capa ilustra o hero (null = imagem institucional). */
  heroEvent: EventWithVenue | null;
  /** Compradores reais (null = indisponível). */
  buyers: number | null;
}) {
  const image = heroEvent?.cover_image || FALLBACK_IMAGE;
  const avatars = (events ?? []).filter((e) => e.cover_image).slice(0, 4);

  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="hero-light pointer-events-none absolute inset-0 -z-10" />
      <div className="container-site grid items-center gap-10 pb-12 pt-8 sm:pt-12 lg:min-h-[640px] lg:grid-cols-[1.02fr_1fr] lg:gap-6 lg:pb-16 lg:pt-6">
        {/* Texto + busca */}
        <div className="relative z-10 order-2 lg:order-1">
          <h1 className="animate-fade-up font-display text-[52px] font-extrabold leading-[0.95] tracking-[-0.05em] sm:text-[76px] lg:text-[88px] xl:text-[96px]">
            Viva a
            <br />
            noite que
            <br />
            você <span className="text-brand-vivid [text-shadow:0_0_40px_rgba(146,0,255,0.55)]">ama.</span>
          </h1>
          <p className="mt-6 animate-fade-up text-[17px] text-soft [animation-delay:100ms] sm:text-[19px]">Os melhores eventos, em um só lugar.</p>

          <div className="mt-8 max-w-[560px] animate-fade-up [animation-delay:180ms]">
            <EventSearch events={events} />
          </div>

          {/* Indicador de confiança — número real ou mensagem institucional (nunca inventado). */}
          <div className="mt-8 flex animate-fade-up items-center gap-4 [animation-delay:260ms]">
            {avatars.length >= 2 ? (
              <div className="flex -space-x-3" aria-hidden="true">
                {avatars.map((e) => (
                  <span key={e.id} className="h-11 w-11 overflow-hidden rounded-full border-[3px] border-ink">
                    <Photo src={e.cover_image} alt="" zoom={false} />
                  </span>
                ))}
              </div>
            ) : (
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-brand/40 bg-brand-soft text-brand-bright" aria-hidden="true">
                <ShieldCheck className="h-5 w-5" />
              </span>
            )}
            {buyers !== null && buyers >= BUYERS_MIN_TO_SHOW ? (
              <p className="text-[14px] leading-snug text-soft">
                <strong className="font-extrabold text-bone">+{compactCount(buyers)} pessoas</strong>
                <br />
                já garantiram seus ingressos
              </p>
            ) : (
              <p className="text-[14px] leading-snug text-soft">
                <strong className="font-extrabold text-bone">Compra 100% segura</strong>
                <br />
                e ingresso direto no seu celular
              </p>
            )}
          </div>
        </div>

        {/* Imagem cinematográfica */}
        <div className="relative order-1 lg:order-2">
          <div className="relative aspect-[4/3] w-full sm:aspect-[16/11] lg:aspect-[5/6] lg:min-h-[560px] xl:aspect-square">
            <div className="hero-mask absolute inset-0 overflow-hidden rounded-[32px]">
              <Photo src={image} alt={heroEvent ? (heroEvent.hidden?.name ? HIDDEN_TEXT.name : heroEvent.name) : 'Show com luzes e multidão'} priority zoom={false} />
              <div aria-hidden="true" className="hero-tint-purple absolute inset-0" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-ink/60 via-transparent to-transparent lg:from-ink" />
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute -right-10 top-10 h-64 w-64 rounded-full bg-brand-vivid/30 blur-[90px]" />

            {heroEvent && (
              <Link
                href={`/eventos/${heroEvent.slug}`}
                className="group absolute bottom-4 right-4 flex max-w-[78%] items-center gap-3 rounded-2xl border border-white/10 bg-ink/70 p-2 pr-4 backdrop-blur-md transition-colors hover:border-brand/50 sm:bottom-8 sm:right-8"
              >
                <span className="rounded-xl bg-brand px-2.5 py-1.5 text-center leading-none">
                  <span className="block font-display text-[16px] font-extrabold">{formatEventDate(heroEvent.event_date).day}</span>
                  <span className="text-[9px] font-extrabold tracking-[0.12em]">{formatEventDate(heroEvent.event_date).month}</span>
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-bold">{heroEvent.hidden?.name ? HIDDEN_TEXT.name : heroEvent.name}</span>
                  <span className="block truncate text-[11px] text-mute">{[heroEvent.city, heroEvent.state].filter(Boolean).join(', ')}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-brand-bright transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
