'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '@/components/providers/AppProviders';
import { FieldError } from '@/components/ui/Controls';

export default function RecuperarSenhaPage() {
  const { data } = useApp();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await data.requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao solicitar.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="hero-light pointer-events-none absolute inset-0 -z-10" />
      <div className="container-site flex min-h-[70vh] items-center justify-center py-16">
      <div className="card w-full max-w-md p-6 sm:p-9">
        <p className="eyebrow-brand">Conta</p>
        <h1 className="mt-4 font-display text-[32px] font-extrabold leading-[1.05] tracking-[-0.035em]">Recuperar senha</h1>
        {sent ? (
          <div className="mt-8 space-y-4 text-sm text-mute">
            <p>Se houver uma conta com <span className="text-bone">{email}</span>, enviaremos um link para redefinir a senha.</p>
            <Link href="/entrar" className="btn-outline btn-sm">Voltar ao login</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 flex flex-col gap-5">
            <p className="text-sm text-mute">Informe o e-mail da sua conta.</p>
            <div>
              <label htmlFor="email" className="field-label">E-mail</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" required autoComplete="email" />
            </div>
            <FieldError message={error} />
            <button disabled={busy} className="btn-primary w-full">{busy ? 'Enviando…' : 'Enviar link'}</button>
            <Link href="/entrar" className="text-center text-[13px] text-mute hover:text-bone">Voltar ao login</Link>
          </form>
        )}
      </div>
      </div>
    </section>
  );
}
