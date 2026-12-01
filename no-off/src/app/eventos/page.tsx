'use client';
import { useEffect, useMemo, useState } from 'react';
import { CalendarSearch, X } from 'lucide-react';
import { useApp } from '@/components/providers/AppProviders';
import { EventCard, EventCardSkeleton } from '@/components/cards/EventCard';
import { FilterSelect, Tabs } from '@/components/ui/Controls';
import { EmptyState, ErrorState } from '@/components/ui/States';
import { EventSearch } from '@/components/home/EventSearch';
import { useAsync } from '@/hooks/useAsync';
import { localIso, weekWindow } from '@/lib/week';
import { djKey } from '@/lib/format';
import { matchesEvent } from '@/lib/public-events';

type When = 'semana' | 'mes' | 'todos' | 'dia';
type Sort = 'data' | 'preco';

/** Atualiza a URL sem recarregar (busca/DJ compartilháveis). */
function syncUrl(q: string, dj: string) {
  const sp = new URLSearchParams();
  if (q) sp.set('q', q);
  if (dj) sp.set('dj', dj);
  const s = sp.toString();
  window.history.replaceState(null, '', s ? `/eventos?${s}` : '/eventos');
}

export default function EventosPage() {
  const { data, version } = useApp();
  const [when, setWhen] = useState<When>('todos');
  const [city, setCity] = useState('');
  const [day, setDay] = useState(localIso(new Date()));
  const [sort, setSort] = useState<Sort>('data');
  // ?q= vem da busca da Home/header; ?dj= vem do line-up da página do evento.
  const [q, setQ] = useState('');
  const [dj, setDj] = useState('');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    setQ((sp.get('q') ?? '').slice(0, 120));
    setDj((sp.get('dj') ?? '').slice(0, 120));
    setReady(true);
  }, []);

  const search = (term: string) => {
    setQ(term);
    syncUrl(term, dj);
  };
  const clearDj = () => {
    setDj('');
    syncUrl(q, '');
  };

  const { data: payload, error, reload } = useAsync(async () => {
    const [events, cities] = await Promise.all([data.listEvents({ from: localIso(new Date()) }), data.listCities()]);
    return { events, cities };
  }, [data, version]);

  // Cidades com eventos (inclui festas fora das casas cadastradas).
  const cityOptions = useMemo(() => {
    const m = new Map<string, string>();
    (payload?.cities ?? []).forEach((c) => m.set(c.city, c.state));
    (payload?.events ?? []).forEach((e) => e.city && !m.has(e.city) && m.set(e.city, e.state ?? ''));
    return [...m].sort((a, b) => a[0].localeCompare(b[0])).map(([c, s]) => ({ value: c, label: s ? `${c} — ${s}` : c }));
  }, [payload]);

  const list = useMemo(() => {
    if (!payload) return null;
    const week = weekWindow();
    const month = new Date();
    month.setDate(month.getDate() + 30);
    const to = when === 'semana' ? week.to : when === 'mes' ? localIso(month) : null;
    const filtered = payload.events
      .filter((e) => !city || (e.city ?? e.venue.city) === city)
      .filter((e) => when !== 'dia' || e.event_date === day)
      .filter((e) => !dj || e.dj_names.some((n) => djKey(n) === djKey(dj)))
      .filter((e) => !to || e.event_date <= to)
      .filter((e) => !q || matchesEvent(e, q));
    const byDate = (a: (typeof filtered)[number], b: (typeof filtered)[number]) => a.event_date.localeCompare(b.event_date) || a.start_time.localeCompare(b.start_time);
    if (sort === 'preco') {
      // Preço oculto/não informado vai para o fim (nunca tratado como R$ 0).
      const price = (e: (typeof filtered)[number]) => (e.hidden?.price || e.ticket_price === null ? Number.POSITIVE_INFINITY : e.ticket_price);
      return filtered.sort((a, b) => price(a) - price(b) || byDate(a, b));
    }
    return filtered.sort(byDate);
  }, [payload, when, city, dj, day, q, sort]);

  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="hero-light pointer-events-none absolute inset-0" />
        <div className="container-site relative pb-8 pt-12 sm:pb-10 sm:pt-16">
          <p className="eyebrow-brand">Descobrir</p>
          <h1 className="page-title mt-4">
            Encontre seu próximo <span className="text-brand-vivid">evento.</span>
          </h1>
          <p className="mt-4 max-w-xl text-[16px] text-soft">Shows, festas e festivais — compre com segurança e receba o ingresso na hora.</p>
          <div className="mt-8 max-w-2xl">
            {ready && <EventSearch key={q} events={payload?.events ?? null} initial={q} onSearch={search} size="md" />}
          </div>
        </div>
      </section>

      <section className="container-site pb-16">
        <div className="flex flex-col gap-5 rounded-card border border-line bg-panel/60 p-4 sm:p-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-end gap-4">
            <Tabs
              value={when}
              onChange={setWhen}
              items={[
                { value: 'todos', label: 'Todos os próximos' },
                { value: 'semana', label: 'Próximos 7 dias' },
                { value: 'mes', label: 'Próximos 30 dias' },
                { value: 'dia', label: 'Por dia' },
              ]}
            />
            {when === 'dia' && (
              <label className="block">
                <span className="field-label">Dia</span>
                <input type="date" min={localIso(new Date())} value={day} onChange={(e) => setDay(e.target.value || localIso(new Date()))} className="field h-11 w-auto" />
              </label>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <FilterSelect label="Cidade" value={city} onChange={setCity} options={[{ value: '', label: 'Todas as cidades' }, ...cityOptions]} />
            <FilterSelect<Sort>
              label="Ordenar por"
              value={sort}
              onChange={setSort}
              options={[
                { value: 'data', label: 'Data' },
                { value: 'preco', label: 'Menor preço' },
              ]}
            />
          </div>
        </div>

        {(dj || q) && (
          <div className="mt-6 flex flex-wrap items-center gap-2 text-[13px] text-mute">
            Filtros ativos:
            {q && (
              <span className="chip chip-active gap-2">
                “{q}”
                <button onClick={() => search('')} aria-label="Limpar busca" className="hover:text-brand-bright"><X className="h-3.5 w-3.5" /></button>
              </span>
            )}
            {dj && (
              <span className="chip chip-active gap-2">
                {dj}
                <button onClick={clearDj} aria-label="Remover filtro de artista" className="hover:text-brand-bright"><X className="h-3.5 w-3.5" /></button>
              </span>
            )}
          </div>
        )}

        <div className="mt-8">
          {error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : !list ? (
            <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : list.length === 0 ? (
            <EmptyState
              icon={<CalendarSearch className="h-6 w-6" />}
              title={q ? 'Nenhum evento encontrado' : 'Nenhum evento no período'}
              text={q ? 'Tente outro nome de artista, evento ou cidade.' : 'Ainda não há eventos divulgados para esses filtros.'}
              action={{ href: '/descobrir', label: 'Explorar casas noturnas' }}
            />
          ) : (
            <>
              <p className="mb-5 text-[13px] text-mute">
                {list.length} {list.length === 1 ? 'evento encontrado' : 'eventos encontrados'}
              </p>
              <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4">
                {list.map((e, i) => (
                  <EventCard key={e.id} event={e} priority={i < 4} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
