import Link from 'next/link';
import { Shield, Phone, Mail, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer id="contact" className="bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <img src="/icons/Logo.png" alt="MDRRMO Logo" className="w-12 h-12 object-contain" />
              <div>
                <p className="font-black text-lg">MDRRMO</p>
                <p className="text-slate-400 text-sm">Santo Domingo, Nueva Ecija</p>
              </div>
            </div>
            <p className="text-slate-400 leading-relaxed mb-6 max-w-sm">
              Municipal Disaster Risk Reduction and Management Office — protecting the citizens of
              Santo Domingo through real-time monitoring and coordinated emergency response.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-slate-400 text-sm">
                <MapPin size={16} className="text-blue-400 flex-shrink-0" />
                Municipal Hall, Poblacion, Santo Domingo, Nueva Ecija
              </div>
              <div className="flex items-center gap-3 text-slate-400 text-sm">
                <Phone size={16} className="text-blue-400 flex-shrink-0" />
                (044) 940-0000
              </div>
              <div className="flex items-center gap-3 text-slate-400 text-sm">
                <Mail size={16} className="text-blue-400 flex-shrink-0" />
                mdrrmo@santodomingo.gov.ph
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {[
                { href: '#features', label: 'Features' },
                { href: '#about', label: 'About MDRRMO' },
                { href: '#hotlines', label: 'Emergency Hotlines' },
                { href: '/login', label: 'Login' },
                { href: '/signup', label: 'Register' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-slate-400 hover:text-white transition-colors text-sm">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Emergency */}
          <div>
            <h4 className="font-bold text-white mb-4">Emergency Numbers</h4>
            <ul className="space-y-3">
              {[
                { label: 'National Emergency', number: '911' },
                { label: 'MDRRMO Hotline', number: '(044) 940-0000' },
                { label: 'Fire Department', number: '(044) 940-1111' },
                { label: 'Police Station', number: '(044) 940-2222' },
              ].map((item) => (
                <li key={item.label}>
                  <p className="text-slate-500 text-xs">{item.label}</p>
                  <a href={`tel:${item.number.replace(/\D/g, '')}`} className="text-blue-400 font-bold hover:text-blue-300 transition-colors">
                    {item.number}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} MDRRMO Santo Domingo, Nueva Ecija. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white text-xs transition-colors">
              Privacy Policy
            </Link>
            <span className="text-slate-700 text-xs">·</span>
            <Link href="/terms" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white text-xs transition-colors">
              Terms of Service
            </Link>
          </div>
          <p className="text-slate-600 text-xs">
            Republic of the Philippines — Local Government Unit
          </p>
        </div>
      </div>
    </footer>
  );
}
