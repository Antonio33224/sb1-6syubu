import Link from 'next/link';
import { Lock } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { SITE_NAME, SLOGAN } from '@/lib/brand';
import { SocialIcon, SOCIALS } from './SocialIcons';
import { FooterNewsletter } from './FooterNewsletter';

const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: 'Links úteis',
    links: [
      { href: '/sobre', label: 'Sobre nós' },
      { href: '/ajuda', label: 'Ajuda' },
      { href: '/contato', label: 'Fale conosco' },
      { href: '/produtor', label: 'Para produtores' },
    ],
  },
  {
    title: 'Suporte',
    links: [
      { href: '/ajuda#faq', label: 'FAQ' },
      { href: '/privacidade', label: 'Política de Privacidade' },
      { href: '/termos', label: 'Termos de Uso' },
    ],
  },
];

/** Páginas que saíram da Home mas continuam no ar. */
const EXPLORE = [
  { href: '/descobrir', label: 'Casas noturnas e mapa' },
  { href: '/rankings', label: 'Rankings' },
  { href: '/reviews', label: 'Avaliações' },
  { href: '/editorial', label: 'Editorial' },
];

export function Footer() {
  return (
    <footer className="relative mt-10 overflow-hidden border-t border-line bg-ink">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-72 w-[70%] -translate-x-1/2 rounded-full bg-brand/10 blur-[110px]" />
      <div className="container-site relative">
        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_0.8fr_1.3fr] lg:gap-10 lg:py-16">
          <div>
            <Logo size="lg" />
            <p className="mt-4 text-[15px] font-semibold text-soft">{SLOGAN}</p>
            {SOCIALS.length > 0 && (
              <ul className="mt-6 flex items-center gap-2.5">
                {SOCIALS.map((s) => (
                  <li key={s.key}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${SITE_NAME} no ${s.label}`}
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-panel text-soft transition-all hover:-translate-y-0.5 hover:border-brand/60 hover:text-bone hover:shadow-glow"
                    >
                      <SocialIcon name={s.key} className="h-[16px] w-[16px]" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-[15px] font-bold">{col.title}</p>
              <ul className="mt-5 flex flex-col gap-3.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-[14px] text-mute transition-colors hover:text-bone">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <FooterNewsletter />
        </div>

        <nav aria-label="Explorar" className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line py-5 text-[13px] text-mute">
          <span className="font-semibold text-soft">Explorar:</span>
          {EXPLORE.map((l) => (
            <Link key={l.href} href={l.href} className="transition-colors hover:text-bone">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col-reverse items-start justify-between gap-4 border-t border-line pb-10 pt-6 sm:flex-row sm:items-center">
          <p className="text-[13px] text-mute">
            © {new Date().getFullYear()} {SITE_NAME}. Todos os direitos reservados.
          </p>
          <p className="flex items-center gap-2 text-[13px] font-semibold text-soft">
            <Lock className="h-4 w-4 text-brand-bright" /> Compra 100% segura
          </p>
        </div>
      </div>
    </footer>
  );
}
