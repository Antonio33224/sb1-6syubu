import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Meus ingressos', description: 'Seus ingressos com QR Code.', robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
