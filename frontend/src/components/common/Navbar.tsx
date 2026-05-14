'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Phone, Shield, LayoutDashboard, LogOut, ChevronDown, Bell, User } from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useAuth } from '@/features/auth/hooks/useAuth';

const navLinks = [
  { id: 'hero',       label: 'Home' },
  { id: 'features',   label: 'Features' },
  { id: 'stats',      label: 'Statistics' },
  { id: 'about',      label: 'About' },
  { id: 'highlights', label: 'News' },
  { id: 'location',   label: 'Location' },
  { id: 'hotlines',   label: 'Contact' },
];

function scrollTo(id: string, setActive: (id: string) => void) {
  setActive(id);
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

export function Navbar() {
  const [scrolled, setScrolled]     = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hydrated, setHydrated]     = useState(false);
  const [activeId, setActiveId]     = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { user, isAuthenticated } = useAuthStore();
  const { logout } = useAuth();

  useEffect(() => {
    setHydrated(true);
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      const offsets = navLinks.map((link) => {
        const el = document.getElementById(link.id);
        return { id: link.id, top: el ? el.getBoundingClientRect().top : Infinity };
      });
      const active = offsets.filter((o) => o.top <= 100).sort((a, b) => b.top - a.top)[0];
      setActiveId(active?.id || '');
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const dashboardHref = user?.role === 'admin' ? '/admin' : '/user';

  const navBg = scrolled
    ? 'bg-white/95 backdrop-blur-md shadow-md border-b border-slate-100'
    : 'bg-transparent';

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn('fixed top-0 left-0 right-0 z-[1200] transition-all duration-300', navBg)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/home" className="flex items-center gap-3 group">
            <div className="relative">
              <img src="/icons/Logo.png" alt="MDRRMO Logo" className="w-10 h-10 object-contain transition-transform group-hover:scale-105" />
            </div>
            <div>
              <p className={cn('font-black text-sm leading-tight tracking-wide', scrolled ? 'text-slate-900' : 'text-white')}>
                MDRRMO
              </p>
              <p className={cn('text-[10px] font-medium tracking-wider uppercase', scrolled ? 'text-slate-400' : 'text-blue-200')}>
                Santo Domingo, NE
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-0.5">
            {navLinks.map((link) => {
              const isActive = activeId === link.id;
              return (
                <button key={link.id} onClick={() => scrollTo(link.id, setActiveId)}
                  className={cn(
                    'relative px-3.5 py-2 text-sm font-medium rounded-lg transition-all cursor-pointer',
                    scrolled
                      ? isActive ? 'text-blue-600 bg-blue-50' : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50/70'
                      : isActive ? 'text-white bg-white/15' : 'text-white/75 hover:text-white hover:bg-white/10'
                  )}>
                  {link.label}
                  {isActive && (
                    <motion.span layoutId="nav-underline"
                      className={cn('absolute bottom-0.5 left-3 right-3 h-0.5 rounded-full', scrolled ? 'bg-blue-600' : 'bg-white')} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-2">

            {hydrated && isAuthenticated ? (
              /* Profile dropdown */
              <div className="relative" ref={dropdownRef}>
                <button onClick={() => setDropdownOpen(!dropdownOpen)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all',
                    scrolled
                      ? 'border-slate-200 hover:border-blue-200 hover:bg-blue-50/50'
                      : 'border-white/20 hover:border-white/40 hover:bg-white/10'
                  )}>
                  <div className="w-7 h-7 bg-blue-600 rounded-full overflow-hidden flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {user?.profile_photo_url
                      ? <img src={user.profile_photo_url} alt="Avatar" className="w-full h-full object-cover" />
                      : getInitials(user?.full_name || 'U')
                    }
                  </div>
                  <span className={cn('text-sm font-semibold hidden lg:block', scrolled ? 'text-slate-700' : 'text-white/90')}>
                    {user?.full_name?.split(' ')[0]}
                  </span>
                  <ChevronDown size={14}
                    className={cn('transition-transform', dropdownOpen ? 'rotate-180' : '', scrolled ? 'text-slate-400' : 'text-white/60')} />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-12 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50">

                      {/* User info */}
                      <div className="px-4 py-3 border-b border-slate-50" style={{ background: 'linear-gradient(135deg, #EFF6FF, #F0F9FF)' }}>
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-blue-600 rounded-full overflow-hidden flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {user?.profile_photo_url
                              ? <img src={user.profile_photo_url} alt="Avatar" className="w-full h-full object-cover" />
                              : getInitials(user?.full_name || 'U')
                            }
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{user?.full_name}</p>
                            <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
                          </div>
                        </div>
                      </div>

                      <div className="p-2">
                        <Link href={dashboardHref} onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors">
                          <LayoutDashboard size={16} className="text-blue-500" />
                          Dashboard
                        </Link>
                        <Link href={`${dashboardHref}/settings`} onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
                          <User size={16} className="text-slate-400" />
                          My Profile
                        </Link>
                        <hr className="my-1 border-slate-100" />
                        <button onClick={() => { logout(); setDropdownOpen(false); }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors">
                          <LogOut size={16} />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <Link href="/login"
                  className={cn(
                    'text-sm font-semibold px-4 py-2 rounded-xl transition-all hover:-translate-y-0.5',
                    scrolled ? 'text-slate-700 hover:bg-slate-100' : 'text-white/85 hover:bg-white/10'
                  )}>
                  Sign In
                </Link>
                <Link href="/signup"
                  className="text-sm font-bold px-5 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all hover:-translate-y-0.5 shadow-lg shadow-blue-600/30">
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className={cn('md:hidden p-2 rounded-xl transition-colors', scrolled ? 'text-slate-900 hover:bg-slate-100' : 'text-white hover:bg-white/10')}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu">
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-white border-t border-slate-100 shadow-xl"
            style={{ position: 'relative', zIndex: 1200 }}>
            <div className="p-4 space-y-1 max-h-[80vh] overflow-y-auto">

              {navLinks.map((link) => (
                <button key={link.id}
                  onClick={() => { scrollTo(link.id, setActiveId); setMobileOpen(false); }}
                  className={cn(
                    'w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    activeId === link.id ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                  )}>
                  {link.label}
                </button>
              ))}

              <hr className="my-2 border-slate-100" />

              {hydrated && isAuthenticated ? (
                <>
                  <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 rounded-xl">
                    <div className="w-9 h-9 bg-blue-600 rounded-full overflow-hidden flex items-center justify-center text-white text-xs font-bold">
                      {user?.profile_photo_url
                        ? <img src={user.profile_photo_url} alt="Avatar" className="w-full h-full object-cover" />
                        : getInitials(user?.full_name || 'U')
                      }
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{user?.full_name}</p>
                      <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
                    </div>
                  </div>
                  <Link href={dashboardHref} onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold">
                    <LayoutDashboard size={16} /> Dashboard
                  </Link>
                  <Link href={`${dashboardHref}/settings`} onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-slate-700 hover:bg-slate-50 rounded-xl text-sm font-medium">
                    <User size={16} /> My Profile
                  </Link>
                  <button onClick={() => { logout(); setMobileOpen(false); }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-xl text-sm font-medium">
                    <LogOut size={16} /> Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileOpen(false)}
                    className="block px-4 py-2.5 text-slate-700 hover:bg-slate-50 rounded-xl text-sm font-medium">
                    Sign In
                  </Link>
                  <Link href="/signup" onClick={() => setMobileOpen(false)}
                    className="block px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold text-center">
                    Register as Citizen
                  </Link>
                </>
              )}

              <a href="tel:911"
                className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                Emergency: 911
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
