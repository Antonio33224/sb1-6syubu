import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Recuperar senha', description: 'Recupere o acesso à sua conta.', robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
