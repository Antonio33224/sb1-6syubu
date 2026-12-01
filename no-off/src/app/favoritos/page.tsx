'use client';
import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Heart } from 'lucide-react';
import { useApp } from '@/components/providers/AppProviders';
import { EventCard, EventCardSkeleton } from '@/components/cards/EventCard';
import { VenueCard } from '@/components/cards/VenueCard';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States';
import { useAsync } from '@/hooks/useAsync';

/**
 * Favoritos do usuário — tabela `favorites` (RLS por usuário), mesmos cards da Home.
 * Desfavoritar no coração do card remove daqui na hora (estado global do AppProviders).
 */
export default function FavoritosPage() {
  const { data, user, authReady, favorites } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (authReady && !user) router.replace('/entrar?next=/favoritos');
  }, [authReady, user, router]);

  const { data: catalog, error, reload } = useAsync(async () => {
    if (!user) return null;
    const [events, venues, stats] = await Promise.all([data.listEvents(), data.listVenues(), data.getAllStats()]);
    return { events, venues, stats };
  }, [data, user?.id]);

  const today = new Date().toISOString().slice(0, 10);
  const favEvents = useMemo(() => {
    const ids = new Set(favorites.map((f) => f.event_id).filter(Boolean));
    return (catalog?.events ?? [])
      .filter((e) => ids.has(e.id))
      .sort((a, b) => {
        const pa = a.event_date < today ? 1 : 0;
        const pb = b.event_date < today ? 1 : 0;
        return pa - pb || a.event_date.localeCompare(b.event_date);
      });
  }, [catalog, favorites, today]);
  const favVenues = useMemo(() => {
    const ids = new Set(favorites.map((f) => f.venue_id).filter(Boolean));
    return (catalog?.venues ?? []).filter((v) => ids.has(v.id));
  }, [catalog, favorites]);

  if (!authReady || !user)
    return (
      <div className="container-site py-16">
        <Skeleton className="h-80" />
      </div>
    );

  return (
    <section className="relative">
      <div aria-hidden="true" className="hero-light pointer-events-none absolute inset-x-0 top-0 h-[360px] opacity-70" />
      <div className="container-site relative py-10 sm:py-14">
        <p className="eyebrow-brand">Sua conta</p>
        <h1 className="page-title mt-4">Favoritos</h1>
        <p className="mt-3 text-[15px] text-soft">Os eventos e lugares que você salvou. Toque no coração para remover.</p>

        <div className="mt-10">
          {error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : !catalog ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : favEvents.length === 0 && favVenues.length === 0 ? (
            <EmptyState
              icon={<Heart className="h-6 w-6" />}
              title="Nenhum favorito ainda"
              text="Toque no coração dos eventos para salvar e acompanhar aqui."
              action={{ href: '/eventos', label: 'Descobrir eventos' }}
            />
          ) : (
            <>
              {favEvents.length > 0 && (
                <>
                  <h2 className="text-[20px] font-extrabold tracking-[-0.02em]">
                    Eventos <span className="text-mute">({favEvents.length})</span>
                  </h2>
                  <div className="mt-5 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4">
                    {favEvents.map((e) => (
                      <EventCard key={e.id} event={e} className={e.event_date < today ? 'opacity-70' : undefined} />
                    ))}
                  </div>
                </>
              )}
              {favVenues.length > 0 && (
                <div className={favEvents.length ? 'mt-14' : ''}>
                  <h2 className="text-[20px] font-extrabold tracking-[-0.02em]">
                    Lugares <span className="text-mute">({favVenues.length})</span>
                  </h2>
                  <div className="mt-5 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4">
                    {favVenues.map((v) => (
                      <VenueCard key={v.id} venue={v} stats={catalog.stats[v.id]} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
