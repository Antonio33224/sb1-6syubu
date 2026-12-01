import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Favoritos', description: 'Seus eventos e lugares salvos.', robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
