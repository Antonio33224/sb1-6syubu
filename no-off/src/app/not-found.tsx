import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="hero-light pointer-events-none absolute inset-0 -z-10" />
      <div className="container-site flex min-h-[70vh] flex-col items-start justify-center py-20">
        <p className="eyebrow-brand">Erro 404</p>
        <h1 className="mt-5 font-display text-[52px] font-extrabold leading-[0.95] tracking-[-0.05em] sm:text-[88px]">
          A festa
          <br />
          acabou <span className="text-brand-vivid">aqui.</span>
        </h1>
        <p className="mt-6 max-w-md text-[16px] text-soft">A página que você procura não existe ou foi movida.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/" className="btn-primary">Voltar ao início</Link>
          <Link href="/eventos" className="btn-outline">Descobrir eventos</Link>
        </div>
      </div>
    </section>
  );
}