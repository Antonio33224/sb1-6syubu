'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { clsx } from 'clsx';
import QRCode from 'qrcode';
import { ArrowRight, CalendarDays, CheckCircle2, Clock, Maximize2, MapPin, Ticket, User, XCircle } from 'lucide-react';
import { useApp } from '@/components/providers/AppProviders';
import { Modal, Tabs } from '@/components/ui/Controls';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States';
import { useAsync } from '@/hooks/useAsync';
import { brlCents, formatEventDate } from '@/lib/format';
import { ticketService, type MyOrder, type MyTicket } from '@/services/ticket-service';
import { ORDER_STATUS_LABEL, TICKET_TYPE_LABEL } from '@/types';

const today = () => new Date().toISOString().slice(0, 10);

/** Ingressos do usuário autenticado (RLS: tickets.user_id = auth.uid()). */
export default function MeusIngressosPage() {
  const { user, authReady } = useApp();
  const router = useRouter();
  const [tab, setTab] = useState<'proximos' | 'passados' | 'pedidos'>('proximos');
  const [open, setOpen] = useState<MyTicket | null>(null);

  useEffect(() => {
    if (authReady && !user) router.replace('/entrar?next=/meus-ingressos');
  }, [authReady, user, router]);

  const { data, error, reload } = useAsync(async () => {
    if (!user) return null;
    const [tickets, orders] = await Promise.all([ticketService.myTickets(), ticketService.myOrders()]);
    return { tickets, orders };
  }, [user?.id]);

  const list = useMemo(() => {
    if (!data) return [];
    const t = today();
    return data.tickets.filter((x) => (tab === 'passados' ? (x.event?.event_date ?? '') < t : (x.event?.event_date ?? t) >= t));
  }, [data, tab]);

  // Pedidos aguardando pagamento com a reserva ainda aberta.
  const pendingOrders = useMemo(
    () => (data?.orders ?? []).filter((o) => o.status === 'pending' && new Date(o.expires_at).getTime() > Date.now()),
    [data],
  );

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
        <h1 className="page-title mt-4">Meus ingressos</h1>
        <p className="mt-3 text-[15px] text-soft">Apresente o QR Code na entrada. Cada código vale uma entrada.</p>
        <Tabs
          className="mt-8"
          value={tab}
          onChange={setTab}
          items={[
            { value: 'proximos', label: 'Próximos' },
            { value: 'passados', label: 'Passados' },
            { value: 'pedidos', label: 'Pedidos' },
          ]}
        />
        <div className="mt-8">
          {error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : !data ? (
            <div className="grid gap-5 lg:grid-cols-2">
              {[0, 1].map((i) => (
                <Skeleton key={i} className="h-60" />
              ))}
            </div>
          ) : tab === 'pedidos' ? (
            <OrdersList orders={data.orders} />
          ) : (
            <>
              {tab === 'proximos' && pendingOrders.length > 0 && (
                <div className="mb-6 flex flex-col gap-3">
                  {pendingOrders.map((o) => (
                    <Link key={o.id} href={`/pedido/${o.id}`} className="group flex flex-wrap items-center justify-between gap-4 rounded-card border border-amber-400/30 bg-amber-400/[0.06] p-5 transition-colors hover:border-amber-400/60">
                      <div className="flex items-center gap-4">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-400/15 text-amber-300"><Clock className="h-5 w-5" /></span>
                        <div>
                          <p className="text-[15px] font-bold">{o.event?.name ?? 'Evento'}</p>
                          <p className="text-[13px] text-mute">Pagamento pendente · {brlCents(o.total)}</p>
                        </div>
                      </div>
                      <span className="badge-warning">Pendente — concluir pagamento <ArrowRight className="h-3.5 w-3.5" /></span>
                    </Link>
                  ))}
                </div>
              )}
              {list.length === 0 ? (
                <EmptyState
                  icon={<Ticket className="h-6 w-6" />}
                  title={tab === 'passados' ? 'Nenhum ingresso passado' : 'Nenhum ingresso por aqui'}
                  text="Quando você comprar, os ingressos aparecem aqui com o QR Code."
                  action={{ href: '/eventos', label: 'Descobrir eventos' }}
                />
              ) : (
                <div className="grid gap-5 lg:grid-cols-2">
                  {list.map((t) => (
                    <TicketCard key={t.id} t={t} onOpen={() => setOpen(t)} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} title="Apresente na entrada">
        {open && (
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="rounded-3xl bg-white p-4 shadow-glow-lg">
              <QrImage code={open.code} size={280} />
            </div>
            {open.event && <p className="text-[13px] font-bold text-brand-bright">{open.event.name}</p>}
            <p className="font-display text-[20px] font-extrabold">{open.holder_name}</p>
            <p className="font-mono text-[12px] text-mute">{open.code}</p>
            <p className="text-[12px] text-mute">Aumente o brilho da tela. Cada QR vale uma entrada.</p>
          </div>
        )}
      </Modal>
    </section>
  );
}

const TICKET_STATUS = {
  valid: { label: 'Confirmado', className: 'badge-success', icon: CheckCircle2 },
  used: { label: 'Utilizado', className: 'badge-muted', icon: CheckCircle2 },
  cancelled: { label: 'Cancelado', className: 'badge-danger', icon: XCircle },
} as const;

function TicketCard({ t, onOpen }: { t: MyTicket; onOpen: () => void }) {
  const d = t.event ? formatEventDate(t.event.event_date) : null;
  const usable = t.status === 'valid';
  const status = TICKET_STATUS[t.status];
  const StatusIcon = status.icon;

  return (
    <article className={clsx('relative flex flex-col overflow-hidden rounded-card border bg-panel shadow-card sm:flex-row', usable ? 'border-brand/30' : 'border-line')}>
      {/* Lado do evento */}
      <div className={clsx('relative min-w-0 flex-1 p-6', !usable && 'opacity-70')}>
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(80%_100%_at_0%_0%,rgba(121,0,255,0.18),transparent_60%)]" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span className={status.className}>
              <StatusIcon className="h-3.5 w-3.5" />
              {status.label}
              {t.status === 'used' && t.used_at && ` · ${new Date(t.used_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}`}
            </span>
            <span className="badge-soft">{t.batch ? `${TICKET_TYPE_LABEL[t.batch.ticket_type]} · ${t.batch.name}` : 'Ingresso'}</span>
          </div>
          {t.event ? (
            <Link href={`/eventos/${t.event.slug}`} className="mt-4 block font-display text-[20px] font-extrabold leading-tight tracking-[-0.02em] hover:text-brand-bright">
              {t.event.name}
            </Link>
          ) : (
            <p className="mt-4 font-display text-[20px] font-extrabold">Evento</p>
          )}
          <ul className="mt-4 flex flex-col gap-2 text-[13px] text-soft">
            {d && t.event && (
              <li className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-brand-bright" />
                {d.full} · {t.event.start_time}
              </li>
            )}
            {t.event && (
              <li className="flex min-w-0 items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-brand-bright" />
                <span className="truncate">{t.event.venue.name} · {t.event.city ?? t.event.venue.city}</span>
              </li>
            )}
            <li className="flex items-center gap-2">
              <User className="h-4 w-4 text-brand-bright" />
              {t.holder_name}
            </li>
          </ul>
        </div>
      </div>

      {/* Picote */}
      <div aria-hidden="true" className="relative hidden w-0 border-l border-dashed border-line sm:block">
        <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full border border-line bg-ink" />
        <span className="absolute -bottom-3 -left-3 h-6 w-6 rounded-full border border-line bg-ink" />
      </div>
      <div aria-hidden="true" className="border-t border-dashed border-line sm:hidden" />

      {/* QR */}
      <div className="flex items-center justify-center gap-4 p-6 sm:w-[200px] sm:flex-col">
        <button
          onClick={onOpen}
          disabled={!usable}
          className={clsx('relative shrink-0 rounded-2xl bg-white p-2.5 transition-transform', usable ? 'hover:scale-[1.03]' : 'opacity-40 grayscale')}
          aria-label="Ampliar QR Code"
        >
          <QrImage code={t.code} size={128} />
          {usable && <Maximize2 className="absolute -right-2 -top-2 h-7 w-7 rounded-full bg-brand p-1.5 text-bone shadow-glow" />}
        </button>
        <p className="max-w-[140px] break-all text-center font-mono text-[10px] text-mute">{t.code}</p>
      </div>
    </article>
  );
}

function OrdersList({ orders }: { orders: MyOrder[] }) {
  const visible = orders.filter((o) => o.status !== 'cancelled' || o.provider_payment_id || o.mp_payment_id);
  if (visible.length === 0) return <EmptyState icon={<Ticket className="h-6 w-6" />} title="Nenhum pedido" text="Seus pedidos aparecem aqui." action={{ href: '/eventos', label: 'Descobrir eventos' }} />;
  const tone = (s: MyOrder['status']) => (s === 'paid' ? 'badge-success' : s === 'pending' ? 'badge-warning' : s === 'expired' ? 'badge-muted' : 'badge-danger');
  return (
    <ul className="card divide-y divide-line overflow-hidden">
      {visible.map((o) => (
        <li key={o.id}>
          <Link href={`/pedido/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 p-5 transition-colors hover:bg-panel-2">
            <div className="min-w-0">
              <p className="truncate font-bold">{o.event?.name ?? 'Evento'}</p>
              <p className="text-[12px] text-mute">
                {new Date(o.created_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })} · {o.items.reduce((s, i) => s + i.quantity, 0)} ingresso(s)
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className={tone(o.status)}>{ORDER_STATUS_LABEL[o.status]}</span>
              <p className="font-display text-[16px] font-extrabold">{brlCents(o.total)}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function QrImage({ code, size }: { code: string; size: number }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    QRCode.toDataURL(code, { errorCorrectionLevel: 'M', margin: 1, width: size * 2 }).then(setSrc).catch(() => setSrc(null));
  }, [code, size]);
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={`QR Code ${code}`} width={size} height={size} /> : <div style={{ width: size, height: size }} className="animate-pulse rounded-lg bg-line" />;
}
