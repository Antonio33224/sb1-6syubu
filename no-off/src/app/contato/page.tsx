import type { Metadata } from 'next';
import Link from 'next/link';
import { StaticPage } from '@/components/layout/StaticPage';
import { SITE_NAME, SUPPORT_EMAIL } from '@/lib/brand';

export const metadata: Metadata = { title: 'Fale conosco', description: `Atendimento ${SITE_NAME}: pedidos, ingressos, produtores e parcerias.` };

export default function ContatoPage() {
  const mail = <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>;
  return (
    <StaticPage eyebrow="Fale conosco" title="Fale com a gente.">
      <p>Ingressos, produtores, imprensa, parcerias, correções de cadastro ou dúvidas sobre moderação. Antes, veja se a resposta está na <Link href="/ajuda">central de ajuda</Link>.</p>
      <h2>Ingressos e pedidos</h2>
      <p>Seus ingressos ficam em <Link href="/meus-ingressos">Meus ingressos</Link> e também chegam por e-mail. Para dúvidas sobre um pedido, escreva para {mail} informando o número do pedido.</p>
      <h2>Produtores</h2>
      <p>Quer vender ingressos dos seus eventos no {SITE_NAME}? Crie sua conta (celular ou Google) e envie o seu @ para {mail} para liberarmos o painel do produtor.</p>
      <h2>Comunidade e moderação</h2>
      <p>Use o botão “Denunciar” em qualquer avaliação. Cada denúncia é analisada pela equipe.</p>
      <h2>Estabelecimentos, imprensa e parcerias</h2>
      <p>Para corrigir informações de cadastro (endereço, horários, links) ou falar sobre imprensa e parcerias, escreva para {mail}.</p>
    </StaticPage>
  );
}
