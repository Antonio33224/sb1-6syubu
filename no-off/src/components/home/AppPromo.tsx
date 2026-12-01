'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ArrowRight, Check, Ticket } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Reveal } from '@/components/ui/Reveal';
import { useToast } from '@/components/providers/AppProviders';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import { formatEventDate } from '@/lib/format';
import { HIDDEN_TEXT } from '@/lib/public-events';
import type { EventWithVenue } from '@/types';

/**
 * "Ingressos na palma da sua mão." — não há app nas lojas: o botão instala o
 * PWA quando o navegador permite; senão leva a "Meus ingressos" (recurso real).
 */
export function AppPromo({ sample }: { sample: EventWithVenue | null }) {
  const { canInstall, installed, install } = usePwaInstall();
  const toast = useToast();

  const onInstall = async () => {
    if (await install()) toast('App instalado. Seus ingressos ficam a um toque.');
  };

  return (
    <section className="container-site py-10 sm:py-16">
      <Reveal>
        <div className="relative overflow-hidden rounded-[28px] border border-brand/30 bg-ink-2">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(70%_120%_at_100%_50%,rgba(121,0,255,0.55),transparent_60%),radial-gradient(50%_80%_at_0%_0%,rgba(146,0,255,0.18),transparent_60%)]" />
          <div className="relative grid items-center gap-8 p-7 sm:p-10 lg:grid-cols-[auto_1fr_auto] lg:gap-12 lg:p-12">
            {/* Ícone grande */}
            <div aria-hidden="true" className="hidden h-28 w-28 rotate-[-12deg] items-center justify-center rounded-[28px] bg-gradient-to-br from-brand-vivid to-brand-deep shadow-glow-lg lg:flex">
              <Ticket className="h-14 w-14 text-bone" strokeWidth={1.6} />
            </div>

            {/* Texto */}
            <div className="max-w-xl">
              <h2 className="font-display text-[30px] font-extrabold leading-[1.05] tracking-[-0.035em] sm:text-[40px]">
                Ingressos na palma da <span className="text-brand-bright">sua mão.</span>
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-soft sm:text-[16px]">Compre de forma rápida, segura e receba seus ingressos na hora.</p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                {installed ? (
                  <Link href="/meus-ingressos" className="btn-primary group">
                    <Check className="h-4 w-4" /> App instalado — abrir ingressos
                  </Link>
                ) : canInstall ? (
                  <button onClick={onInstall} className="btn-primary group">
                    Baixar app <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                ) : (
                  <Link href="/meus-ingressos" className="btn-primary group">
                    Acessar meus ingressos <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                )}
                <p className="text-[12px] text-mute">Funciona direto no navegador — sem ocupar espaço.</p>
              </div>
            </div>

            {/* Mockup do celular */}
            <div className="mx-auto lg:mx-0">
              <PhoneMockup sample={sample} />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function PhoneMockup({ sample }: { sample: EventWithVenue | null }) {
  const [qr, setQr] = useState<string | null>(null);
  useEffect(() => {
    QRCode.toDataURL(`${window.location.origin}/meus-ingressos`, { margin: 0, width: 220, color: { dark: '#050507', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(null));
  }, []);
  const d = sample ? formatEventDate(sample.event_date) : null;
  const name = sample ? (sample.hidden?.name ? HIDDEN_TEXT.name : sample.name) : 'Seu próximo evento';

  return (
    <div
      role="img"
      aria-label="Exemplo de ingresso digital no celular"
      className="relative h-[360px] w-[190px] rotate-[6deg] rounded-[36px] border-[6px] border-[#1d1a24] bg-ink p-3 shadow-glow-lg sm:h-[400px] sm:w-[210px]"
    >
      <span aria-hidden="true" className="absolute left-1/2 top-2 h-4 w-16 -translate-x-1/2 rounded-full bg-[#1d1a24]" />
      <div className="mt-5 flex items-center justify-between px-1">
        <Logo href={null} size="sm" />
        <span className="text-[9px] font-bold text-mute">Meus ingressos</span>
      </div>
      <div className="mt-4 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-vivid to-brand-deep p-3">
        <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-white/70">Pista · Ingresso digital</p>
        <p className="mt-1 line-clamp-2 text-[13px] font-extrabold leading-tight">{name}</p>
        {d && sample && <p className="mt-1 text-[9px] text-white/80">{d.full} · {sample.start_time}</p>}
        <div className="relative my-3 border-t border-dashed border-white/40">
          <span className="absolute -left-5 -top-2 h-4 w-4 rounded-full bg-ink" />
          <span className="absolute -right-5 -top-2 h-4 w-4 rounded-full bg-ink" />
        </div>
        <div className="mx-auto w-[108px] rounded-xl bg-white p-2 sm:w-[120px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {qr ? <img src={qr} alt="" className="h-auto w-full" /> : <div className="aspect-square w-full animate-pulse rounded bg-ink/10" />}
        </div>
        <p className="mt-2 text-center text-[8px] font-bold uppercase tracking-[0.18em] text-white/80">Válido · apresente na entrada</p>
      </div>
      <div className="mt-3 h-10 rounded-xl border border-line bg-panel" />
    </div>
  );
}
