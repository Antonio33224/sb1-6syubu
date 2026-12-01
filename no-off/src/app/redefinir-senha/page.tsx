'use client';
import { Suspense, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp, useToast } from '@/components/providers/AppProviders';
import { FieldError } from '@/components/ui/Controls';

export default function RedefinirSenhaPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}

function ResetForm() {
  const router = useRouter();
  const { data } = useApp();
  const toast = useToast();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) return setError('As senhas não conferem.');
    setBusy(true);
    setError(null);
    try {
      // Supabase: a sessão de recuperação vem do link do e-mail (detectSessionInUrl).
      await data.updatePassword(password);
      toast('Senha atualizada.');
      router.replace('/entrar');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível atualizar a senha.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="hero-light pointer-events-none absolute inset-0 -z-10" />
      <div className="container-site flex min-h-[70vh] items-center justify-center py-16">
      <form onSubmit={submit} className="card flex w-full max-w-md flex-col gap-5 p-6 sm:p-9">
        <p className="eyebrow-brand">Conta</p>
        <h1 className="font-display text-[32px] font-extrabold leading-[1.05] tracking-[-0.035em]">Crie uma nova senha</h1>
        <div>
          <label htmlFor="pw" className="field-label">Nova senha</label>
          <input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" minLength={8} required autoComplete="new-password" />
        </div>
        <div>
          <label htmlFor="pw2" className="field-label">Confirmar senha</label>
          <input id="pw2" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="field" minLength={8} required autoComplete="new-password" />
        </div>
        <FieldError message={error} />
        <button disabled={busy} className="btn-primary w-full">{busy ? 'Salvando…' : 'Salvar nova senha'}</button>
      </form>
      </div>
    </section>
  );
}
