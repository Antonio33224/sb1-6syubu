'use client';
import { useState } from 'react';
import { clsx } from 'clsx';
import { ArrowRight, Check } from 'lucide-react';
import { useApp } from '@/components/providers/AppProviders';
import { validateEmail } from '@/lib/moderation';

/** Newsletter do rodapé — grava na tabela `newsletter` existente (RLS: insert público, leitura só admin). */
export function FooterNewsletter() {
  const { data } = useApp();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'created' | 'exists' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      setState('error');
      setMessage('Informe um e-mail válido.');
      return;
    }
    setState('loading');
    try {
      const res = await data.subscribeNewsletter(email);
      setState(res);
      setMessage(res === 'created' ? 'Pronto! Você vai receber as novidades.' : 'Este e-mail já está inscrito.');
      if (res === 'created') setEmail('');
    } catch (err) {
      setState('error');
      setMessage(err instanceof Error ? err.message : 'Não foi possível concluir a inscrição.');
    }
  };

  const done = state === 'created' || state === 'exists';

  return (
    <div>
      <p className="text-[15px] font-bold">Receba novidades</p>
      <p className="mt-2 text-[13px] text-mute">Fique por dentro dos próximos eventos!</p>
      <form onSubmit={submit} className="mt-5 flex h-[54px] items-center gap-2 rounded-full border border-line bg-panel pl-5 pr-1.5 transition-all focus-within:border-brand/60 focus-within:shadow-glow" noValidate>
        <label htmlFor="footer-newsletter" className="sr-only">Seu e-mail</label>
        <input
          id="footer-newsletter"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === 'error') setState('idle');
          }}
          placeholder="Seu e-mail"
          className="min-w-0 flex-1 bg-transparent text-[14px] text-bone placeholder:text-mute focus:outline-none"
        />
        <button type="submit" disabled={state === 'loading'} aria-label="Inscrever na newsletter" className={clsx('btn-round', state === 'loading' && 'btn-loading')}>
          <ArrowRight className="h-[18px] w-[18px]" />
        </button>
      </form>
      <p role="status" className={clsx('mt-3 flex min-h-[18px] items-center gap-1.5 text-[12px]', state === 'error' ? 'text-rose-300' : 'text-brand-bright')}>
        {done && <Check className="h-3.5 w-3.5" />}
        {(done || state === 'error') && message}
      </p>
    </div>
  );
}
