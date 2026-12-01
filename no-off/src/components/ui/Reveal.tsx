'use client';
import { clsx } from 'clsx';
import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react';

/** Fade-in discreto quando a seção entra na tela (uma vez; respeita prefers-reduced-motion via CSS). */
export function Reveal({ children, className, as: Tag = 'div', delay = 0 }: { children: ReactNode; className?: string; as?: ElementType; delay?: number }) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') return setVisible(true);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} style={delay ? { transitionDelay: `${delay}ms` } : undefined} className={clsx('reveal', visible && 'is-visible', className)}>
      {children}
    </Tag>
  );
}
