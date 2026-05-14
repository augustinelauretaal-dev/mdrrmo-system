'use client';

import Link from 'next/link';
import { Shield, ExternalLink, Facebook, Youtube, Twitter } from 'lucide-react';

export function Footer() {
  return (
    <footer style={{ backgroundColor: '#060B18' }}>

      {/* Top accent line */}
      <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(37,99,235,0.5), transparent)' }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">

        {/* Main 3-col grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">

          {/* Left — Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src="/icons/Logo.png" alt="MDRRMO Logo" className="w-11 h-11 object-contain" />
              <div>
                <p className="font-black text-white text-base leading-tight">MDRRMO</p>
                <p className="text-xs font-medium tracking-wider uppercase" style={{ color: '#475569' }}>
                  Santo Domingo, Nueva Ecija
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: '#475569' }}>
              Municipal Disaster Risk Reduction and Management Office — protecting every citizen
              of Santo Domingo through real-time monitoring, rapid response, and community resilience.
            </p>
          </div>

          {/* Center — Social */}
          <div className="md:text-center">
            <h4 className="text-xs font-bold uppercase tracking-[0.15em] mb-5" style={{ color: '#3B82F6' }}>
              Follow Us
            </h4>
            <div className="flex gap-3 md:justify-center">
              {[
                { icon: Facebook, href: 'https://facebook.com', label: 'Facebook', color: '#1877F2' },
                { icon: Youtube,  href: 'https://youtube.com',  label: 'YouTube',  color: '#FF0000' },
                { icon: Twitter,  href: 'https://x.com',        label: 'X',        color: '#E7E9EA' },
              ].map(({ icon: Icon, href, label, color }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                  aria-label={label}
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:-translate-y-0.5"
                  style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = `${color}20`; (e.currentTarget as HTMLElement).style.borderColor = `${color}40`; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.05)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.08)'; }}
                >
                  <Icon size={18} style={{ color }} />
                </a>
              ))}
            </div>
          </div>

          {/* Right — Legal + Status */}
          <div className="md:text-right">
            <h4 className="text-xs font-bold uppercase tracking-[0.15em] mb-5" style={{ color: '#475569' }}>
              Legal
            </h4>
            <ul className="space-y-2 mb-6">
              {[
                { href: '/privacy', label: 'Privacy Policy' },
                { href: '/terms',   label: 'Terms of Service' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm transition-colors hover:text-white"
                    style={{ color: '#475569' }}>
                    {link.label}
                    <ExternalLink size={10} className="opacity-50" />
                  </Link>
                </li>
              ))}
            </ul>

            {/* System status */}
            <div className="inline-flex flex-col items-end gap-1 px-3 py-2.5 rounded-xl border"
              style={{ backgroundColor: 'rgba(34,197,94,0.06)', borderColor: 'rgba(34,197,94,0.15)' }}>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                <span className="text-xs font-bold" style={{ color: '#4ADE80' }}>System Online</span>
              </div>
              <p className="text-xs" style={{ color: '#334155' }}>All services operational</p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px mb-6" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)' }} />

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Shield size={13} style={{ color: '#1E293B' }} />
            <p className="text-xs" style={{ color: '#334155' }}>
              © {new Date().getFullYear()} MDRRMO Santo Domingo, Nueva Ecija. All rights reserved.
            </p>
          </div>
          <p className="text-xs" style={{ color: '#1E293B' }}>
            Republic of the Philippines · Local Government Unit
          </p>
        </div>
      </div>
    </footer>
  );
}
