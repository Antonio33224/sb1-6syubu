'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Calendar, Clock, MapPin, Ticket, Users } from 'lucide-react';
import { useApp, useToast } from '@/components/providers/AppProviders';
import { Photo } from '@/components/ui/Photo';
import { Score, ReviewCount } from '@/components/ui/Score';
import { Avatar } from '@/components/ui/Avatar';
import { FavoriteButton, ShareButton } from '@/components/actions/Actions';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { FieldError } from '@/components/ui/Controls';
import { TicketSelector } from '@/components/tickets/TicketSelector';
import { useAsync } from '@/hooks/useAsync';
import { formatBRL, formatEventDate, timeAgo } from '@/lib/format';
import { HIDDEN_TEXT, isPlaceholderVenue, priceLabel, salesBadge } from '@/lib/public-events';
import { round1 } from '@/lib/rating';

export function EventView({ slug }: { slug: string }) {
  const { data, version, user } = useApp();

  const { data: payload, loading, reload } = useAsync(async () => {
    const event = await data.getEvent(slug);
    if (!event) return null;
    const [reviews, venueStats] = await Promise.all([
      data.listEventReviews(event.id),
      event.venue_id ? data.getVenueStats(event.venue_id) : Promise.resolve(null),
    ]);
    return { event, reviews, venueStats };
  }, [data, slug, version]);

  if (loading && !payload) return <div className="container-site py-10"><Skeleton className="h-[60vh]" /></div>;
  if (!payload)
    return (
      <div className="container-site py-24">
        <EmptyState title="Evento não encontrado" action={{ href: '/eventos', label: 'Ver a agenda' }} />
      </div>
    );

  const { event, reviews, venueStats } = payload;
  const d = formatEventDate(event.event_date);
  const isPast = event.event_date < new Date().toISOString().slice(0, 10);
  const avg = reviews.length ? round1(reviews.reduce((s, r) => s + r.review.rating, 0) / reviews.length) : null;
  const mine = reviews.find((r) => r.author.id === user?.id)?.review;
  const venueLinked = !isPlaceholderVenue(event.venue);
  const hidden = event.hidden;
  const place = hidden?.location ? HIDDEN_TEXT.location : event.venue.name;
  const price = priceLabel(event, formatBRL) ?? (event.has_tickets ? '—' : formatBRL(event.ticket_price));
  const capacityText = hidden?.capacity ? HIDDEN_TEXT.capacity : event.capacity ? `${event.tickets_sold ?? 0} / ${event.capacity}` : null;

  const badge = salesBadge(event);
  const cityState = [event.city || event.venue.city, event.state || event.venue.state].filter(Boolean).join(', ');
  const canBuy = !isPast && event.has_tickets;

  return (
    <>
      {/* Banner */}
      <section className="container-site pt-4 sm:pt-6">
        <div className="relative isolate overflow-hidden rounded-[28px] border border-brand/25 shadow-glow-lg">
          <div className="absolute inset-0 -z-10">
            <Photo src={event.cover_image} alt={event.name} zoom={false} priority />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/10" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_0%_100%,rgba(121,0,255,0.35),transparent_60%)]" />
          </div>
          <div className="flex min-h-[460px] flex-col justify-end p-6 sm:min-h-[520px] sm:p-10 lg:p-14">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge-soft">{isPast ? 'Edição encerrada' : 'Próximo evento'}</span>
              {badge && <span className={badge.tone === 'brand' ? 'badge-brand' : 'badge-muted'}>{badge.label}</span>}
            </div>
            <h1 className="mt-5 max-w-4xl font-display text-[38px] font-extrabold leading-[0.98] tracking-[-0.045em] text-balance sm:text-[60px] lg:text-[72px]">{event.name}</h1>
            <div className="mt-6 flex flex-col gap-2.5 text-[14px] text-soft sm:flex-row sm:flex-wrap sm:gap-x-7">
              <span className="flex items-center gap-2"><Calendar className="h-4 w-4 text-brand-bright" /> {d.full}</span>
              <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-brand-bright" /> {event.start_time}</span>
              {venueLinked ? (
                <Link href={`/boates/${event.venue.slug}`} className="flex items-center gap-2 hover:text-bone"><MapPin className="h-4 w-4 text-brand-bright" /> {place} · {event.venue.city}</Link>
              ) : (
                <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-bright" /> {place}{event.city ? ` · ${event.city}` : ''}</span>
              )}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {canBuy && (
                <a href="#ingressos" className="btn-primary h-[52px]"><Ticket className="h-4 w-4" /> Comprar ingressos</a>
              )}
              {!isPast && !event.has_tickets && event.ticket_url && (
                <a href={event.ticket_url} target="_blank" rel="noopener noreferrer" className="btn-primary h-[52px]">
                  <Ticket className="h-4 w-4" /> Ingressos · {price}
                </a>
              )}
              <FavoriteButton eventId={event.id} className="h-[52px]" />
              <ShareButton title={event.name} className="h-[52px]" />
            </div>
          </div>
        </div>
      </section>

      {/* Informações */}
      <section className="container-site grid gap-10 py-12 lg:grid-cols-[1.45fr_1fr] lg:gap-12 lg:py-16">
        <div className="min-w-0">
          <p className="eyebrow-brand">Sobre o evento</p>
          <p className="mt-5 max-w-2xl whitespace-pre-line text-[16px] leading-[1.75] text-soft">{event.description || 'O produtor ainda não publicou a descrição deste evento.'}</p>

          {event.dj_names.length > 0 && (
            <div className="mt-12">
              <h2 className="text-[22px] font-extrabold tracking-[-0.02em]">Atrações</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {event.dj_names.map((dj) => (
                  <li key={dj} className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-panel px-5 py-4">
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[13px] font-extrabold text-brand-bright">{dj.slice(0, 1).toUpperCase()}</span>
                      <span className="truncate text-[16px] font-bold">{dj}</span>
                    </span>
                    <Link href={`/eventos?dj=${encodeURIComponent(dj)}`} className="shrink-0 text-[12px] font-semibold text-brand-bright hover:text-bone">Outras datas</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {event.music_styles.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {event.music_styles.map((s) => <span key={s} className="chip">{s}</span>)}
            </div>
          )}

          {!!event.gallery?.length && (
            <div className="mt-12">
              <h2 className="text-[22px] font-extrabold tracking-[-0.02em]">Galeria</h2>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {event.gallery.slice(0, 6).map((src) => (
                  <div key={src} className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-line"><Photo src={src} alt="" /></div>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-4">
          <div className="card surface-glow p-6">
            <p className="text-[13px] text-mute">{event.has_tickets && !hidden?.price ? 'Ingressos a partir de' : 'Preço'}</p>
            <p className="mt-1 font-display text-[30px] font-extrabold tracking-[-0.03em]">{hidden?.price ? HIDDEN_TEXT.price : event.ticket_price !== null ? formatBRL(event.ticket_price) : '—'}</p>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5 text-[13px]">
              <div><dt className="text-mute">Data</dt><dd className="mt-1 font-bold">{d.day} {d.month}</dd></div>
              <div><dt className="text-mute">Início</dt><dd className="mt-1 font-bold">{event.start_time}</dd></div>
              {capacityText && <div className="col-span-2"><dt className="flex items-center gap-1.5 text-mute"><Users className="h-3.5 w-3.5" /> Vendidos / capacidade</dt><dd className="mt-1 font-bold">{capacityText}</dd></div>}
            </dl>
            {canBuy && <a href="#ingressos" className="btn-primary mt-6 w-full"><Ticket className="h-4 w-4" /> Comprar ingressos</a>}
          </div>

          <div className="card p-6">
            <p className="text-[13px] font-bold">Local</p>
            <p className="mt-2 flex items-start gap-2 text-[15px] font-bold"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-bright" />{place}</p>
            {!hidden?.location && (event.address || event.venue.address) && <p className="ml-6 mt-1 text-[13px] text-mute">{event.address || event.venue.address}</p>}
            {cityState && <p className="ml-6 text-[13px] text-mute">{cityState}</p>}
            {venueLinked && (
              <Link href={`/boates/${event.venue.slug}`} className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-line bg-ink p-4 transition-colors hover:border-brand/40">
                <span>
                  <span className="block text-[12px] text-mute">Nota do local</span>
                  <span className="text-[14px] font-bold">{event.venue.name}</span>
                </span>
                <Score value={venueStats?.review_count ? venueStats.avg_rating : null} size="md" />
              </Link>
            )}
          </div>

          <div className="card p-6">
            <p className="text-[13px] font-bold">Nota desta edição</p>
            <Score value={avg} size="lg" className="mt-3" />
            <ReviewCount n={reviews.length} className="mt-2 block" />
            <p className="mt-3 text-[12px] leading-relaxed text-mute">Avaliação específica desta edição. Ela não altera a nota permanente do local.</p>
          </div>
        </aside>
      </section>

      {canBuy && (
        <section id="ingressos" className="scroll-mt-24 border-y border-line bg-ink-2/60">
          <div className="container-site py-12 sm:py-16">
            <TicketSelector event={event} />
          </div>
        </section>
      )}

      <section className="container-site py-12 lg:py-16">
        <h2 className="section-title mb-8">Comentários da edição</h2>
        <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
          <div className="flex flex-col gap-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-mute">{isPast ? 'Ninguém comentou esta edição ainda.' : 'Os comentários abrem depois que o evento acontecer.'}</p>
            ) : (
              reviews.map(({ review, author }) => (
                <article key={review.id} className="card p-5">
                  <div className="flex items-start justify-between gap-4">
                    <Link href={`/u/${author.username}`} className="flex items-center gap-3">
                      <Avatar profile={author} size={38} />
                      <div>
                        <p className="text-sm font-semibold">{author.full_name || author.username}</p>
                        <p className="text-[12px] text-mute">@{author.username} · {timeAgo(review.created_at)}</p>
                      </div>
                    </Link>
                    <Score value={review.rating} size="sm" />
                  </div>
                  {review.comment && <p className="mt-4 text-[14px] leading-relaxed text-soft">{review.comment}</p>}
                </article>
              ))
            )}
          </div>
          <div>{isPast ? <EventReviewForm eventId={event.id} initialRating={mine?.rating} initialComment={mine?.comment} onSaved={reload} /> : (
            <div className="card p-6">
              <p className="text-[15px] font-bold">Vai estar lá?</p>
              <p className="mt-2 text-sm text-mute">Favorite o evento para lembrar e volte depois para avaliar a edição.</p>
              {venueLinked && <Link href={`/boates/${event.venue.slug}`} className="link-arrow mt-5">Ver o local <ArrowRight className="h-3.5 w-3.5" /></Link>}
            </div>
          )}</div>
        </div>
      </section>
    </>
  );
}

function EventReviewForm({ eventId, initialRating, initialComment, onSaved }: { eventId: string; initialRating?: number; initialComment?: string; onSaved: () => void }) {
  const { data, user } = useApp();
  const toast = useToast();
  const [rating, setRating] = useState(initialRating ?? 8);
  const [comment, setComment] = useState(initialComment ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!user)
    return (
      <div className="card p-6">
        <p className="text-[15px] font-bold">Esteve nesta edição?</p>
        <p className="mt-3 text-sm text-mute">Entre na sua conta para avaliar.</p>
        <Link href={`/entrar?next=${encodeURIComponent(typeof location !== 'undefined' ? location.pathname : '/')}`} className="btn-outline btn-sm mt-5">Entrar</Link>
      </div>
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await data.upsertEventReview(eventId, rating, comment);
      toast(initialRating !== undefined ? 'Avaliação da edição atualizada.' : 'Avaliação da edição publicada.');
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card flex flex-col gap-5 p-6">
      <p className="text-[15px] font-bold">{initialRating !== undefined ? 'Sua avaliação da edição' : 'Avaliar esta edição'}</p>
      <div className="flex items-center gap-5">
        <input type="range" min={0} max={10} step={0.5} value={rating} onChange={(e) => setRating(Number(e.target.value))} className="flex-1 accent-brand-vivid" aria-label="Nota" />
        <Score value={rating} size="md" />
      </div>
      <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={4} maxLength={2000} placeholder="Como foi esta edição?" className="field h-auto resize-none py-3" />
      <FieldError message={error} />
      <button type="submit" disabled={busy} className="btn-primary">{busy ? 'Salvando…' : 'Publicar'}</button>
    </form>
  );
}
