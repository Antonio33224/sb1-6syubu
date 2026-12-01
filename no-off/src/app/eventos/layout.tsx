import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Descobrir eventos', description: 'Encontre shows, festas e festivais perto de você e compre ingressos com segurança.' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
