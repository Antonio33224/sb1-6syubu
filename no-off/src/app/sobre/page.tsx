import type { Metadata } from 'next';
import Link from 'next/link';
import { StaticPage } from '@/components/layout/StaticPage';
import { SITE_NAME, TAGLINE } from '@/lib/brand';

export const metadata: Metadata = { title: 'Sobre nós', description: `${SITE_NAME}: ${TAGLINE}` };

export default function SobrePage() {
  return (
    <StaticPage eyebrow="Sobre nós" title="Viva mais. Com ingressos+.">
      <p>
        O {SITE_NAME} é uma plataforma de venda de ingressos para shows, festas, festivais e casas noturnas. {TAGLINE} Você descobre,
        compara pelas avaliações da comunidade e compra o ingresso com segurança — da festa de bairro ao maior festival do país.
      </p>
      <h2>Ingressos</h2>
      <p>
        O pagamento é feito por Pix, processado pela MisticPay. O ingresso digital, com QR Code único,
        é emitido somente após a confirmação do pagamento, enviado por e-mail e fica disponível em <Link href="/meus-ingressos">Meus ingressos</Link>.
      </p>
      <h2>Rankings e avaliações</h2>
      <p>
        Cada pessoa avalia sete critérios — música, público, ambiente, bebidas, atendimento, organização e experiência geral. A nota geral é
        calculada pelo servidor, e os rankings usam média bayesiana com peso de recência. <Link href="/editorial/como-calculamos-os-rankings">Leia a metodologia</Link>.
      </p>
      <h2>Independência</h2>
      <p>Estabelecimentos e produtores não pagam por posição, não podem editar nem excluir avaliações legítimas e não compram o Selo Approved.</p>
      <h2>Para produtores</h2>
      <p>
        Produtores criam os próprios eventos, configuram lotes, lista VIP e fazem o check-in na entrada pelo <Link href="/produtor">Painel do produtor</Link>.
      </p>
    </StaticPage>
  );
}
