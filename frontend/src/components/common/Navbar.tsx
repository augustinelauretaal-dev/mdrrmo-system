'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Phone, Shield, LayoutDashboard, LogOut } from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useAuth } from '@/features/auth/hooks/useAuth';

const navLinks = [
  { id: 'features', label: 'Features' },
  { id: 'stats', label: 'Statistics' },
  { id: 'hotlines', label: 'Hotlines' },
  { id: 'about', label: 'About' },
  { id: 'location', label: 'Location' },
];

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const { user, isAuthenticated } = useAuthStore();
  const { logout } = useAuth();

  useEffect(() => {
    setHydrated(true);
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dashboardHref = user?.role === 'admin' ? '/admin' : '/user';

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100' : 'bg-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/home" className="flex items-center gap-3">
            <img src="/icons/Logo.png" alt="MDRRMO Logo" className="w-10 h-10 object-contain" />
            <div>
              <p className={cn('font-bold text-sm leading-tight', scrolled ? 'text-slate-900' : 'text-white')}>
                MDRRMO
              </p>
              <p className={cn('text-xs', scrolled ? 'text-slate-500' : 'text-blue-200')}>
                Santo Domingo, NE
              </p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                className={cn(
                  'px-3 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer',
                  scrolled
                    ? 'text-slate-600 hover:text-blue-600 hover:bg-blue-50'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                )}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* CTA — authenticated or not */}
          <div className="hidden md:flex items-center gap-3">
            {hydrated && isAuthenticated ? (
              <>
                {/* Avatar + name */}
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {getInitials(user?.full_name || 'U')}
                  </div>
                  <span className={cn('text-sm font-medium hidden lg:block', scrolled ? 'text-slate-700' : 'text-white/90')}>
                    {user?.full_name?.split(' ')[0]}
                  </span>
                </div>

                {/* Dashboard */}
                <Link
                  href={dashboardHref}
                  className="flex items-center gap-2 text-sm font-semibold px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30"
                >
                  <LayoutDashboard size={15} />
                  Dashboard
                </Link>

                {/* Logout */}
                <button
                  onClick={logout}
                  className={cn(
                    'flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl transition-colors',
                    scrolled
                      ? 'text-slate-600 hover:bg-red-50 hover:text-red-600'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  )}
                >
                  <LogOut size={15} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={cn(
                    'text-sm font-medium px-4 py-2 rounded-xl transition-colors',
                    scrolled ? 'text-slate-700 hover:bg-slate-100' : 'text-white hover:bg-white/10'
                  )}
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="text-sm font-semibold px-5 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className={cn('md:hidden p-2 rounded-lg', scrolled ? 'text-slate-900' : 'text-white')}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-slate-100 shadow-lg overflow-hidden"
          >
            <div className="p-4 space-y-1">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => { scrollTo(link.id); setMobileOpen(false); }}
                  className="w-full text-left px-3 py-2.5 text-slate-700 hover:bg-slate-50 rounded-xl text-sm font-medium"
                >
                  {link.label}
                </button>
              ))}
              <hr className="my-2 border-slate-100" />

              {hydrated && isAuthenticated ? (
                <>
                  {/* User info */}
                  <div className="flex items-center gap-3 px-3 py-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {getInitials(user?.full_name || 'U')}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{user?.full_name}</p>
                      <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
                    </div>
                  </div>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold"
                  >
                    <LayoutDashboard size={16} /> Dashboard
                  </Link>
                  <button
                    onClick={() => { logout(); setMobileOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-red-600 hover:bg-red-50 rounded-xl text-sm font-medium"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 text-slate-700 hover:bg-slate-50 rounded-xl text-sm font-medium">
                    Login
                  </Link>
                  <Link href="/signup" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold text-center">
                    Register as Citizen
                  </Link>
                </>
              )}

              <a href="tel:911" className="flex items-center gap-2 px-3 py-2.5 bg-red-50 text-red-600 rounded-xl text-sm font-medium">
                <Phone size={16} /> Emergency: 911
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
