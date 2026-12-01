import { clsx } from 'clsx';
import Link from 'next/link';
import type { ReactNode } from 'react';

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={clsx('skeleton rounded-card', className)} />;
}

export function EmptyState({ title, text, action, icon }: { title: string; text?: string; action?: { href: string; label: string }; icon?: ReactNode }) {
  return (
    <div className="card surface-glow flex flex-col items-center justify-center px-6 py-16 text-center">
      {icon && <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-brand/30 bg-brand-soft text-brand-bright">{icon}</div>}
      <p className="font-display text-[20px] font-extrabold tracking-[-0.02em]">{title}</p>
      {text && <p className="mt-2 max-w-md text-[14px] leading-relaxed text-mute">{text}</p>}
      {action && (
        <Link href={action.href} className="btn-primary btn-sm mt-7">
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="card px-6 py-10 text-center">
      <p className="text-[14px] text-bone">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-ghost btn-sm mt-5">
          Tentar novamente
        </button>
      )}
    </div>
  );
}

/** Avaliação/perfil real coletado antes do lançamento e importado pela equipe. */
export function PreLaunchTag({ className }: { className?: string }) {
  return (
    <span
      title="Avaliação real coletada antes do lançamento do app e publicada com autorização do autor"
      className={clsx('inline-flex items-center rounded-full border border-line px-2 py-[2px] text-[9px] font-bold uppercase tracking-nav text-mute', className)}
    >
      Coletada no pré-lançamento
    </span>
  );
}

/** Cabeçalho das páginas internas: título forte, subtítulo discreto e luz roxa. */
export function PageIntro({ eyebrow, title, subtitle, children, image }: { eyebrow?: string; title: ReactNode; subtitle?: string; children?: ReactNode; image?: string }) {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="hero-light pointer-events-none absolute inset-0" />
      {image && (
        <div aria-hidden="true" className="absolute inset-y-0 right-0 w-full sm:w-[62%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" className="photo hero-mask h-full w-full object-cover opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/40" />
        </div>
      )}
      <div className="container-site relative pb-12 pt-14 sm:pb-16 sm:pt-20">
        {eyebrow && <p className="eyebrow-brand mb-5 animate-fade-up">{eyebrow}</p>}
        <h1 className="page-title max-w-3xl animate-fade-up">{title}</h1>
        {subtitle && <p className="mt-5 max-w-xl animate-fade-up text-[16px] leading-relaxed text-soft [animation-delay:120ms]">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
