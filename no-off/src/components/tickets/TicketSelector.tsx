'use client';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { clsx } from 'clsx';
import { Minus, Plus, ShieldCheck, Ticket } from 'lucide-react';
import { useApp } from '@/components/providers/AppProviders';
import { Skeleton } from '@/components/ui/States';
import { useAsync } from '@/hooks/useAsync';
import { brlCents, formatDate } from '@/lib/format';
import { HIDDEN_TEXT } from '@/lib/public-events';
import { ticketService } from '@/services/ticket-service';
import { BATCH_STATE_LABEL, TICKET_TYPE_LABEL, type EventWithVenue, type PublicBatch, type TicketType } from '@/types';

const TYPE_ORDER: TicketType[] = ['pista', 'meia', 'vip', 'camarote', 'outro'];
const MAX_PER_ORDER = 10;

/** Escolha de lote e quantidade. Preços/estoque vêm do banco (mascarados se ocultos). */
export function TicketSelector({ event }: { event: EventWithVenue }) {
  const { user } = useApp();
  const router = useRouter();
  const [qty, setQty] = useState<Record<string, number>>({});
  const { data: batches, error } = useAsync(() => ticketService.batches(event.id), [event.id]);

  const groups = useMemo(() => {
    const by = new Map<TicketType, PublicBatch[]>();
    for (const b of batches ?? []) by.set(b.ticket_type, [...(by.get(b.ticket_type) ?? []), b]);
    return TYPE_ORDER.filter((t) => by.has(t)).map((t) => ({ type: t, batches: by.get(t)! }));
  }, [batches]);

  const total = (batches ?? []).reduce((s, b) => s + (qty[b.batch_id] ?? 0) * (b.price ?? 0), 0);
  const count = Object.values(qty).reduce((s, n) => s + n, 0);
  const locked = (batches ?? []).some((b) => b.sales_locked);

  const change = (b: PublicBatch, delta: number) => {
    setQty((q) => {
      const cur = q[b.batch_id] ?? 0;
      const others = count - cur;
      const limit = Math.min(b.max_per_order, b.available ?? b.max_per_order, MAX_PER_ORDER - others);
      const next = Math.max(0, Math.min(limit, cur + delta));
      return { ...q, [b.batch_id]: next };
    });
  };

  const proceed = () => {
    const items = Object.entries(qty).filter(([, n]) => n > 0).map(([id, n]) => `${id}:${n}`).join(',');
    const target = `/checkout?evento=${encodeURIComponent(event.slug)}&itens=${encodeURIComponent(items)}`;
    router.push(user ? target : `/entrar?next=${encodeURIComponent(target)}`);
  };

  const selected = (batches ?? []).filter((b) => (qty[b.batch_id] ?? 0) > 0);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
      <div>
        <p className="eyebrow-brand">Ingressos</p>
        <h2 className="section-title mt-4">Escolha seus ingressos</h2>
        {error ? (
          <p className="mt-6 text-sm text-mute">Não foi possível carregar os lotes agora.</p>
        ) : !batches ? (
          <div className="mt-8 flex flex-col gap-3">{[0, 1].map((i) => <Skeleton key={i} className="h-24" />)}</div>
        ) : groups.length === 0 ? (
          <p className="mt-6 text-sm text-mute">Nenhum lote disponível no momento.</p>
        ) : (
          <div className="mt-8 flex flex-col gap-8">
            {locked && event.hidden?.price && (
              <p className="rounded-2xl border border-brand/40 bg-brand-soft px-5 py-4 text-[14px]">Preços revelados em breve — as vendas abrem quando os valores forem divulgados.</p>
            )}
            {groups.map((g) => (
              <div key={g.type}>
                <p className="mb-3 flex items-center gap-2 text-[13px] font-bold text-soft">
                  <span className="h-2 w-2 rounded-full bg-brand-vivid shadow-[0_0_10px_rgba(146,0,255,0.9)]" />
                  {TICKET_TYPE_LABEL[g.type]}
                </p>
                <ul className="flex flex-col gap-3">
                  {g.batches.map((b) => {
                    const onSale = b.state === 'on_sale' && !b.sales_locked;
                    const n = qty[b.batch_id] ?? 0;
                    return (
                      <li
                        key={b.batch_id}
                        className={clsx(
                          'flex flex-wrap items-center justify-between gap-4 rounded-card border bg-panel p-5 transition-all duration-300',
                          n > 0 ? 'border-brand/70 shadow-glow' : 'border-line',
                          !onSale && 'opacity-60',
                        )}
                      >
                        <div className="min-w-0">
                          <p className="text-[16px] font-extrabold tracking-[-0.01em]">{b.name}</p>
                          <p className="mt-1 text-[13px] text-mute">
                            {onSale ? (
                              <>
                                {b.available !== null && b.available <= 20 ? <span className="font-semibold text-amber-300">Últimos {b.available}</span> : <span className="text-emerald-300">À venda</span>}
                                {b.sales_end && <> · até {formatDate(b.sales_end)} {new Date(b.sales_end).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</>}
                              </>
                            ) : b.state === 'upcoming' && b.sales_start ? (
                              <>Vendas a partir de {formatDate(b.sales_start)} {new Date(b.sales_start).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</>
                            ) : (
                              BATCH_STATE_LABEL[b.state]
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-5">
                          <p className="font-display text-[20px] font-extrabold tracking-[-0.02em]">{b.price === null ? HIDDEN_TEXT.price : brlCents(b.price)}</p>
                          {onSale && (
                            <div className="flex items-center gap-1 rounded-full border border-line bg-ink p-1" role="group" aria-label={`Quantidade — ${b.name}`}>
                              <button type="button" onClick={() => change(b, -1)} disabled={!n} className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-panel-2 disabled:opacity-30" aria-label="Diminuir"><Minus className="h-4 w-4" /></button>
                              <span className="w-7 text-center font-display text-[17px] font-extrabold tabular-nums" aria-live="polite">{n}</span>
                              <button type="button" onClick={() => change(b, 1)} className="btn-round h-10 w-10" aria-label="Aumentar"><Plus className="h-4 w-4" /></button>
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      <aside className="lg:pt-[68px]">
        <div className="accent-frame sticky top-24 p-6 shadow-glow sm:p-7">
          <p className="text-[15px] font-extrabold">Resumo do pedido</p>
          {selected.length > 0 ? (
            <ul className="mt-4 flex flex-col gap-2 border-b border-line pb-4 text-[13px] text-soft">
              {selected.map((b) => (
                <li key={b.batch_id} className="flex justify-between gap-3">
                  <span className="truncate">{qty[b.batch_id]}× {TICKET_TYPE_LABEL[b.ticket_type]} · {b.name}</span>
                  <span className="shrink-0 font-semibold text-bone">{brlCents((qty[b.batch_id] ?? 0) * (b.price ?? 0))}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[13px] text-mute">Selecione ao menos um ingresso.</p>
          )}
          <div className="mt-4 flex items-end justify-between">
            <span className="text-[13px] text-mute">Total</span>
            <span className="font-display text-[34px] font-extrabold leading-none tracking-[-0.03em]">{brlCents(total)}</span>
          </div>
          <p className="mt-2 text-right text-[12px] text-mute">{count ? `${count} ${count === 1 ? 'ingresso' : 'ingressos'}` : '0 ingressos'} · máx. {MAX_PER_ORDER} por pedido</p>
          <button onClick={proceed} disabled={!count} className="btn-primary mt-6 h-[52px] w-full"><Ticket className="h-4 w-4" /> Continuar</button>
          <ul className="mt-6 flex flex-col gap-2.5 text-[12px] text-mute">
            <li className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-bright" /> Pagamento seguro por Pix, processado pela MisticPay.</li>
            <li className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-bright" /> Seus ingressos ficam reservados por 10 minutos durante o pagamento.</li>
            <li className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-bright" /> QR Code único, enviado por e-mail e em Meus ingressos.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}

