import type { ReactNode } from 'react';

export function StaticPage({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="hero-light pointer-events-none absolute inset-0" />
        <div className="container-site relative pb-10 pt-14 sm:pb-12 sm:pt-20">
          <p className="eyebrow-brand">{eyebrow}</p>
          <h1 className="page-title mt-4 max-w-3xl">{title}</h1>
        </div>
      </section>
      <section className="container-site pb-16 sm:pb-24">
        <div className="card max-w-3xl space-y-6 p-6 text-[16px] leading-[1.75] text-soft sm:p-10 [&_a]:font-semibold [&_a]:text-brand-bright hover:[&_a]:underline [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-[20px] [&_h2]:font-extrabold [&_h2]:tracking-[-0.02em] [&_h2]:text-bone first:[&_h2]:mt-0 [&_strong]:text-bone">
          {children}
        </div>
      </section>
    </>
  );
}
