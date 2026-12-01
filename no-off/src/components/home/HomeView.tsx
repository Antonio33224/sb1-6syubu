'use client';
import { useMemo } from 'react';
import { useApp } from '@/components/providers/AppProviders';
import { ErrorState } from '@/components/ui/States';
import { useAsync } from '@/hooks/useAsync';
import { localIso } from '@/lib/week';
import { pickFeatured } from '@/lib/public-events';
import type { EventItem, EventWithVenue, ReviewWithMeta, Venue, VenueStats } from '@/types';
import { HeroSection } from './HeroSection';
import { FeaturedBanner } from './FeaturedBanner';
import { EventsShowcase } from './EventsShowcase';
import { AppPromo } from './AppPromo';

export type HomeEvent = EventItem & { venue: Venue };

/** Formato usado pelas seções antigas da Home (rankings/avaliações), mantidas fora da Home nova. */
export interface HomeData {
  venues: Venue[];
  stats: Record<string, VenueStats>;
  events: HomeEvent[];
  reviews: ReviewWithMeta[];
  cities: { city: string; state: string }[];
}

/**
 * Home do Ingressos+ — tudo vem da view pública `public_events`, a mesma
 * alimentada pelo painel: publicar/despublicar, destacar, trocar imagem,
 * nome, preço ou data reflete aqui no próximo carregamento.
 */
export function HomeView() {
  const { data, version } = useApp();

  const { data: events, error, reload } = useAsync<EventWithVenue[]>(
    () => data.listEvents({ from: localIso(new Date()) }),
    [data, version],
  );
  const { data: buyers } = useAsync<number | null>(() => data.getBuyersCount(), [data]);

  const sorted = useMemo(
    () => (events ? [...events].sort((a, b) => a.event_date.localeCompare(b.event_date) || a.start_time.localeCompare(b.start_time)) : null),
    [events],
  );
  const featured = useMemo(() => (sorted ? pickFeatured(sorted) : null), [sorted]);

  // Capa do hero: um evento real com imagem, diferente do banner principal; senão imagem institucional.
  const heroEvent = useMemo(() => {
    if (!sorted) return null;
    const bannerIds = new Set((featured ?? []).map((e) => e.id));
    return sorted.find((e) => e.cover_image && !bannerIds.has(e.id)) ?? sorted.find((e) => e.cover_image) ?? null;
  }, [sorted, featured]);

  return (
    <>
      <HeroSection events={sorted} heroEvent={heroEvent} buyers={buyers ?? null} />
      {error ? (
        <div className="container-site py-12">
          <ErrorState message="Não foi possível carregar os eventos agora." onRetry={reload} />
        </div>
      ) : (
        <>
          <FeaturedBanner events={featured} />
          <EventsShowcase events={sorted} />
        </>
      )}
      <AppPromo sample={featured?.[0] ?? sorted?.[0] ?? null} />
    </>
  );
}
