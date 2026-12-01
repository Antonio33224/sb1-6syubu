import Link from 'next/link';
import { clsx } from 'clsx';
import { SITE_NAME } from '@/lib/brand';

/** Logotipo textual: "ingressos" branco + símbolo "+" em roxo vibrante. */
export function Logo({ className, href = '/', size = 'md' }: { className?: string; href?: string | null; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const sizes = { sm: 'text-[18px]', md: 'text-[22px]', lg: 'text-[28px]', xl: 'text-[40px] sm:text-[46px]' };
  const mark = (
    <span className={clsx('inline-flex items-start font-display font-extrabold leading-none tracking-[-0.045em] text-bone', sizes[size], className)}>
      ingressos
      <span aria-hidden="true" className="ml-[0.04em] -translate-y-[0.08em] text-brand-vivid [text-shadow:0_0_18px_rgba(146,0,255,0.65)]">
        +
      </span>
    </span>
  );
  if (href === null) return <span aria-label={SITE_NAME}>{mark}</span>;
  return (
    <Link href={href} aria-label={`${SITE_NAME} — início`} className="inline-flex items-center">
      {mark}
    </Link>
  );
}
