import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Entrar', description: 'Entre ou crie sua conta para comprar ingressos.', robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
