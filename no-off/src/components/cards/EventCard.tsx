import Link from 'next/link';
import { clsx } from 'clsx';
import { ArrowRight, MapPin } from 'lucide-react';
import { Photo } from '@/components/ui/Photo';
import { FavoriteButton } from '@/components/actions/Actions';
import { formatBRL, formatEventDate } from '@/lib/format';
import { HIDDEN_TEXT, salesBadge } from '@/lib/public-events';
import type { EventWithVenue } from '@/types';

/** Preço "A partir de" — sempre do banco (menor lote ativo, via view); oculto → "Em breve". */
function priceParts(e: EventWithVenue): { label: string | null; value: string } | null {
  if (e.hidden?.price) return { label: 'Preço', value: HIDDEN_TEXT.price };
  if (e.ticket_price === null || e.ticket_price === undefined) return null;
  if (e.ticket_price === 0) return { label: null, value: 'Gratuito' };
  return { label: 'A partir de', value: formatBRL(e.ticket_price) };
}

export function EventCard({ event, className, priority }: { event: EventWithVenue; className?: string; priority?: boolean }) {
  const d = formatEventDate(event.event_date);
  const price = priceParts(event);
  const badge = salesBadge(event);
  const city = event.city || event.venue.city;
  const state = event.state || event.venue.state;
  const place = [city, state].filter(Boolean).join(', ');
  const soldOut = event.sales_state === 'sold_out' || event.sales_state === 'ended';
  const name = event.hidden?.name ? HIDDEN_TEXT.name : event.name;

  return (
    <article className={clsx('group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-panel shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/45 hover:shadow-glow', className)}>
      <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/6]">
        <Photo src={event.cover_image} alt={name} priority={priority} className={clsx(soldOut && 'opacity-60 grayscale-[40%]')} />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-panel via-panel/10 to-ink/30" />

        {/* Data em destaque */}
        <div className="absolute left-3 top-3 min-w-[58px] rounded-2xl border border-white/10 bg-ink/70 px-3 py-2 text-center backdrop-blur-md">
          <p className="font-display text-[22px] font-extrabold leading-none tracking-[-0.03em]">{d.day}</p>
          <p className="mt-1 text-[11px] font-extrabold tracking-[0.12em] text-brand-bright">{d.month}</p>
        </div>

        <FavoriteButton eventId={event.id} variant="icon" className="absolute right-3 top-3 z-10" />

        {badge && (
          <span className={clsx('absolute bottom-3 left-3', badge.tone === 'brand' ? 'badge-brand' : 'badge-muted')}>{badge.label}</span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 font-display text-[18px] font-extrabold leading-[1.2] tracking-[-0.02em]">
          <Link href={`/eventos/${event.slug}`} className="after:absolute after:inset-0 after:content-[''] focus:outline-none">
            {name}
          </Link>
        </h3>
        {place && (
          <p className="mt-1.5 flex items-center gap-1.5 truncate text-[13px] text-mute">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            {place}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div className="min-w-0">
            {price ? (
              <>
                {price.label && <p className="text-[12px] text-mute">{price.label}</p>}
                <p className={clsx('truncate font-display text-[19px] font-extrabold tracking-[-0.02em]', soldOut ? 'text-mute line-through decoration-1' : 'text-bone')}>{price.value}</p>
              </>
            ) : (
              <p className="text-[13px] font-semibold text-soft">{event.start_time ? `${d.weekday.toLowerCase()} · ${event.start_time}` : 'Ver detalhes'}</p>
            )}
          </div>
          <span aria-hidden="true" className="btn-round relative group-hover:shadow-glow-lg">
            <ArrowRight className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}

/** Esqueleto do card (mesmas proporções). */
export function EventCardSkeleton() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-card border border-line bg-panel">
      <div className="skeleton aspect-[4/5] sm:aspect-[5/6]" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-5 w-4/5 rounded-full" />
        <div className="skeleton h-4 w-1/2 rounded-full" />
        <div className="flex items-end justify-between pt-3">
          <div className="skeleton h-6 w-24 rounded-full" />
          <div className="skeleton h-11 w-11 rounded-full" />
        </div>
      </div>
    </div>
  );
}
