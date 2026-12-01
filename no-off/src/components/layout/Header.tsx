'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { ChevronDown, Compass, Heart, History, LayoutDashboard, LogOut, Menu, Search, Settings, ShieldCheck, Ticket, User, X } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Avatar } from '@/components/ui/Avatar';
import { useApp } from '@/components/providers/AppProviders';
import { SLOGAN } from '@/lib/brand';
import { SearchOverlay } from './SearchOverlay';

/** Navegação principal — rotas reais da aplicação. */
export const NAV = [
  { href: '/eventos', label: 'Descobrir', icon: Compass },
  { href: '/meus-ingressos', label: 'Meus ingressos', icon: Ticket },
  { href: '/favoritos', label: 'Favoritos', icon: Heart },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, data, authReady } = useApp();
  const isSuper = user?.role === 'super_admin';
  const isProducer = user?.role === 'admin_festa' || isSuper;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setUserMenu(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !(e.target as HTMLElement)?.closest('input,textarea'))) {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') setUserMenu(false);
    };
    const onClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenu(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
  }, [menuOpen]);

  const signOut = async () => {
    await data.signOut();
    router.push('/');
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const loginHref = `/entrar?next=${encodeURIComponent(pathname)}`;

  return (
    <>
      <header
        className={clsx(
          'sticky top-0 z-50 border-b transition-all duration-500',
          scrolled || menuOpen ? 'border-white/[0.07] bg-ink/80 backdrop-blur-xl' : 'border-transparent bg-ink',
        )}
      >
        <div className="container-site relative flex h-16 items-center justify-between gap-4 sm:h-[76px]">
          <Logo />

          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex" aria-label="Principal">
            {NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={clsx(
                    'relative rounded-full px-5 py-2.5 text-[14px] font-semibold transition-colors duration-300',
                    active ? 'text-bone' : 'text-soft hover:text-bone',
                  )}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={clsx(
                      'absolute bottom-0.5 left-1/2 h-[3px] -translate-x-1/2 rounded-full bg-brand-vivid shadow-[0_0_12px_rgba(146,0,255,0.8)] transition-all duration-500',
                      active ? 'w-5 opacity-100' : 'w-0 opacity-0',
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-transparent text-soft transition-colors hover:border-line hover:bg-panel hover:text-bone"
              aria-label="Pesquisar eventos"
              title="Pesquisar (Ctrl+K)"
            >
              <Search className="h-[19px] w-[19px]" strokeWidth={2} />
            </button>

            {!authReady ? (
              <span className="hidden h-11 w-[104px] rounded-full skeleton sm:block" aria-hidden="true" />
            ) : user ? (
              <div className="relative hidden sm:block" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenu((v) => !v)}
                  className="flex h-11 items-center gap-2 rounded-full border border-line bg-panel py-1 pl-1 pr-3 transition-colors hover:border-white/25"
                  aria-haspopup="menu"
                  aria-expanded={userMenu}
                  aria-label="Minha conta"
                >
                  <Avatar profile={user} size={34} className="ring-2 ring-brand/50" />
                  <span className="max-w-[120px] truncate text-[13px] font-semibold">{user.full_name?.split(' ')[0] || user.username}</span>
                  <ChevronDown className={clsx('h-4 w-4 text-mute transition-transform', userMenu && 'rotate-180')} />
                </button>
                {userMenu && (
                  <div role="menu" className="absolute right-0 mt-3 w-64 animate-fade-in overflow-hidden rounded-2xl border border-line bg-ink-2/95 p-2 shadow-glow backdrop-blur-xl">
                    <div className="mb-1 border-b border-line px-3 pb-3 pt-2">
                      <p className="truncate text-[14px] font-bold">{user.full_name || user.username}</p>
                      <p className="truncate text-[12px] text-mute">@{user.username}</p>
                    </div>
                    <MenuLink href="/meus-ingressos" icon={<Ticket className="h-4 w-4" />}>Meus ingressos</MenuLink>
                    <MenuLink href="/favoritos" icon={<Heart className="h-4 w-4" />}>Favoritos</MenuLink>
                    <MenuLink href="/perfil" icon={<User className="h-4 w-4" />}>Minha conta</MenuLink>
                    <MenuLink href="/retrospectiva" icon={<History className="h-4 w-4" />}>Minha retrospectiva</MenuLink>
                    <MenuLink href="/perfil?tab=configuracoes" icon={<Settings className="h-4 w-4" />}>Configurações</MenuLink>
                    {isProducer && <MenuLink href="/produtor" icon={<LayoutDashboard className="h-4 w-4" />}>Painel do produtor</MenuLink>}
                    {isSuper && <MenuLink href="/admin" icon={<ShieldCheck className="h-4 w-4" />}>Painel admin</MenuLink>}
                    <button
                      onClick={signOut}
                      role="menuitem"
                      className="mt-1 flex w-full items-center gap-3 rounded-xl border-t border-line px-3 py-2.5 text-left text-[13px] text-mute transition-colors hover:bg-panel hover:text-bone"
                    >
                      <LogOut className="h-4 w-4" /> Sair
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href={loginHref} className="btn-primary hidden h-11 px-6 text-[14px] sm:inline-flex">
                Entrar
              </Link>
            )}

            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex h-11 w-11 items-center justify-center rounded-full text-bone lg:hidden"
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 top-16 z-40 flex animate-fade-in flex-col overflow-y-auto bg-ink px-5 pb-8 pt-6 sm:top-[76px] lg:hidden">
          <div aria-hidden="true" className="hero-light pointer-events-none absolute inset-0 opacity-60" />
          {user && (
            <div className="relative mb-6 flex items-center gap-3 rounded-2xl border border-line bg-panel p-4">
              <Avatar profile={user} size={44} className="ring-2 ring-brand/50" />
              <div className="min-w-0">
                <p className="truncate text-[15px] font-bold">{user.full_name || user.username}</p>
                <p className="truncate text-[12px] text-mute">@{user.username}</p>
              </div>
            </div>
          )}
          <nav className="relative flex flex-col gap-1" aria-label="Menu">
            {NAV.map((item, i) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{ animationDelay: `${i * 50}ms` }}
                  className={clsx(
                    'flex animate-fade-up items-center gap-4 rounded-2xl px-4 py-4 text-[22px] font-extrabold tracking-[-0.03em] transition-colors',
                    isActive(item.href) ? 'bg-brand-soft text-bone' : 'text-soft hover:bg-panel',
                  )}
                >
                  <Icon className={clsx('h-5 w-5', isActive(item.href) ? 'text-brand-bright' : 'text-mute')} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="relative mt-auto flex flex-col gap-3 pt-8">
            {user ? (
              <>
                <Link href="/perfil" className="btn-ghost w-full">Minha conta</Link>
                {isProducer && <Link href="/produtor" className="btn-ghost w-full">Painel do produtor</Link>}
                {isSuper && <Link href="/admin" className="btn-ghost w-full">Painel admin</Link>}
                <button onClick={signOut} className="btn-outline w-full">Sair</button>
              </>
            ) : (
              <>
                <Link href={loginHref} className="btn-primary w-full">Entrar</Link>
                <Link href={`/entrar?modo=cadastro&next=${encodeURIComponent(pathname)}`} className="btn-outline w-full">Criar conta</Link>
              </>
            )}
            <p className="mt-3 text-center text-[12px] font-semibold text-mute">{SLOGAN}</p>
          </div>
        </div>
      )}

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

function MenuLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link href={href} role="menuitem" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-soft transition-colors hover:bg-panel hover:text-bone">
      <span className="text-mute">{icon}</span>
      {children}
    </Link>
  );
}
