import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Nova senha', description: 'Defina uma nova senha.', robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
