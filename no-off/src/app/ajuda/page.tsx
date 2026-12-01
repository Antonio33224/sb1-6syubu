import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronDown, CreditCard, LifeBuoy, QrCode, Ticket } from 'lucide-react';
import { SITE_NAME, SUPPORT_EMAIL } from '@/lib/brand';

export const metadata: Metadata = {
  title: 'Ajuda e FAQ',
  description: `Central de ajuda ${SITE_NAME}: como comprar, pagar com Pix, receber e usar seus ingressos.`,
};

/** Respostas baseadas no funcionamento real da plataforma (checkout, MisticPay, emissão e QR). */
const FAQ: { q: string; a: React.ReactNode }[] = [
  {
    q: 'Como compro um ingresso?',
    a: (
      <>
        Abra a página do evento, escolha o tipo e a quantidade em <strong>Escolha seus ingressos</strong> e toque em <strong>Continuar</strong>. Você precisa entrar
        na sua conta, informar nome completo, CPF, celular e e-mail e então pagar. Cada pedido aceita até 10 ingressos.
      </>
    ),
  },
  {
    q: 'Quais formas de pagamento são aceitas?',
    a: (
      <>
        O pagamento é feito por <strong>Pix</strong>, processado pela MisticPay: use o QR Code ou o código copia e cola no app do seu banco. A confirmação é
        automática. Quando o pagamento com cartão estiver disponível para o evento, o botão aparece na própria tela de pagamento.
      </>
    ),
  },
  {
    q: 'Por quanto tempo meus ingressos ficam reservados?',
    a: (
      <>
        Ao reservar, os ingressos ficam guardados para você por alguns minutos (o contador aparece no checkout). Se o pagamento não for confirmado nesse
        prazo, a reserva expira e os ingressos voltam a ficar disponíveis — nenhuma cobrança é feita.
      </>
    ),
  },
  {
    q: 'Quando recebo meu ingresso?',
    a: (
      <>
        Assim que o provedor confirma o pagamento. O ingresso, com QR Code único, é enviado para o e-mail informado e fica em{' '}
        <Link href="/meus-ingressos">Meus ingressos</Link>. A página do pedido atualiza sozinha enquanto aguarda a confirmação.
      </>
    ),
  },
  {
    q: 'Como uso o ingresso na entrada?',
    a: (
      <>
        Em <Link href="/meus-ingressos">Meus ingressos</Link>, toque no QR Code para ampliar e apresente na entrada. Cada QR vale <strong>uma entrada</strong>{' '}
        e é marcado como utilizado no check-in. Aumente o brilho da tela para agilizar a leitura.
      </>
    ),
  },
  {
    q: 'O ingresso é nominal?',
    a: <>Sim. O ingresso sai em nome do comprador informado no checkout, e os dados são compartilhados apenas com o produtor do evento para controle de acesso.</>,
  },
  {
    q: 'Paguei, mas o pedido ainda aparece como pendente.',
    a: (
      <>
        Algumas confirmações levam alguns instantes. Mantenha a página do pedido aberta — ela consulta o status automaticamente. Se passar muito tempo, escreva
        para <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> com o número do pedido. Não pague de novo.
      </>
    ),
  },
  {
    q: 'Posso cancelar ou pedir reembolso?',
    a: (
      <>
        As condições seguem os <Link href="/termos">Termos de Uso</Link> e a política do produtor do evento. Para solicitar, fale com a gente em{' '}
        <Link href="/contato">Fale conosco</Link> informando o número do pedido.
      </>
    ),
  },
  {
    q: 'Como salvo eventos para ver depois?',
    a: (
      <>
        Toque no coração de qualquer evento. Seus eventos salvos ficam em <Link href="/favoritos">Favoritos</Link>.
      </>
    ),
  },
  {
    q: 'Sou produtor. Como vendo ingressos aqui?',
    a: (
      <>
        Crie sua conta e peça a liberação do painel em <Link href="/contato">Fale conosco</Link>. No <Link href="/produtor">Painel do produtor</Link> você cria
        eventos, configura lotes e preços, gerencia a lista VIP e faz o check-in na entrada.
      </>
    ),
  },
];

const SHORTCUTS = [
  { href: '/meus-ingressos', label: 'Meus ingressos', icon: Ticket },
  { href: '#faq', label: 'Pagamento e Pix', icon: CreditCard },
  { href: '#faq', label: 'Usar o QR Code', icon: QrCode },
  { href: '/contato', label: 'Fale conosco', icon: LifeBuoy },
];

export default function AjudaPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="hero-light pointer-events-none absolute inset-0" />
        <div className="container-site relative pb-10 pt-14 sm:pt-20">
          <p className="eyebrow-brand">Central de ajuda</p>
          <h1 className="page-title mt-4">Como podemos ajudar?</h1>
          <ul className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {SHORTCUTS.map((s) => {
              const Icon = s.icon;
              return (
                <li key={s.label}>
                  <Link href={s.href} className="card card-hover flex h-full flex-col gap-4 p-5">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand-bright">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-[15px] font-bold">{s.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="faq" className="container-site scroll-mt-24 pb-16 sm:pb-24">
        <h2 className="section-title">Perguntas frequentes</h2>
        <div className="mt-8 flex max-w-3xl flex-col gap-3">
          {FAQ.map((item) => (
            <details key={item.q} className="group card overflow-hidden open:border-brand/40">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-[16px] font-bold marker:hidden sm:p-6 [&::-webkit-details-marker]:hidden">
                {item.q}
                <ChevronDown className="h-5 w-5 shrink-0 text-mute transition-transform duration-300 group-open:rotate-180 group-open:text-brand-bright" />
              </summary>
              <div className="px-5 pb-6 text-[15px] leading-relaxed text-soft sm:px-6 [&_a]:font-semibold [&_a]:text-brand-bright hover:[&_a]:underline [&_strong]:text-bone">{item.a}</div>
            </details>
          ))}
        </div>
        <p className="mt-10 text-[14px] text-mute">
          Não encontrou o que procurava? <Link href="/contato" className="font-semibold text-brand-bright hover:underline">Fale com a gente</Link>.
        </p>
      </section>
    </>
  );
}
