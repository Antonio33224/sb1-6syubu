import Link from 'next/link';
import { ArrowRight, CalendarSearch } from 'lucide-react';
import { EventCard, EventCardSkeleton } from '@/components/cards/EventCard';
import { EmptyState } from '@/components/ui/States';
import { Reveal } from '@/components/ui/Reveal';
import type { EventWithVenue } from '@/types';

/**
 * Grade de eventos reais: 4 por linha no desktop, 2 no tablet e trilho
 * horizontal com rolagem no celular.
 */
export function EventsShowcase({ events, limit = 8 }: { events: EventWithVenue[] | null; limit?: number }) {
  const list = events?.slice(0, limit) ?? null;

  return (
    <section className="container-site py-14 sm:py-20" aria-labelledby="descubra-titulo">
      <Reveal>
        <div className="flex items-end justify-between gap-6">
          <div>
            <span aria-hidden="true" className="mb-4 block h-1 w-10 rounded-full bg-gradient-to-r from-brand-vivid to-brand shadow-[0_0_14px_rgba(146,0,255,0.7)]" />
            <h2 id="descubra-titulo" className="section-title">
              Descubra seu próximo <span className="text-brand-vivid">evento.</span>
            </h2>
          </div>
          <Link href="/eventos" className="link-arrow shrink-0 rounded-full border border-line px-5 py-2.5 hover:border-brand/50">
            Ver todos <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Reveal>

      <div className="mt-9">
        {list === null ? (
          <Rail>
            {[0, 1, 2, 3].map((i) => (
              <RailItem key={i}>
                <EventCardSkeleton />
              </RailItem>
            ))}
          </Rail>
        ) : list.length === 0 ? (
          <EmptyState
            icon={<CalendarSearch className="h-6 w-6" />}
            title="Nenhum evento divulgado por enquanto"
            text="Assim que novos eventos forem publicados, eles aparecem aqui. Ative a newsletter no rodapé para ser avisado."
          />
        ) : (
          <Rail>
            {list.map((e, i) => (
              <RailItem key={e.id}>
                <Reveal delay={Math.min(i, 3) * 70} className="h-full">
                  <EventCard event={e} priority={i < 2} />
                </Reveal>
              </RailItem>
            ))}
          </Rail>
        )}
      </div>
    </section>
  );
}

function Rail({ children }: { children: React.ReactNode }) {
  return (
    <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4">
      {children}
    </div>
  );
}

function RailItem({ children }: { children: React.ReactNode }) {
  return <div className="w-[78%] max-w-[320px] shrink-0 snap-start sm:w-auto sm:max-w-none">{children}</div>;
}
