import Link from 'next/link';
import { Shield } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-slate-900 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <Shield size={20} className="text-white" />
            </div>
            <div>
              <p className="font-black text-lg">MDRRMO</p>
              <p className="text-slate-400 text-xs">Santo Domingo, Nueva Ecija</p>
            </div>
          </div>
          <h1 className="text-3xl font-black">Privacy Policy</h1>
          <p className="text-slate-400 mt-2 text-sm">Last updated: January 1, 2026</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 space-y-8 text-slate-700">

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">1. Introduction</h2>
            <p className="leading-relaxed">
              The Municipal Disaster Risk Reduction and Management Office (MDRRMO) of Santo Domingo, Nueva Ecija
              is committed to protecting your personal information in accordance with the <strong>Republic Act No. 10173</strong>,
              also known as the Data Privacy Act of 2012 of the Philippines.
            </p>
            <p className="leading-relaxed mt-3">
              This Privacy Policy explains how we collect, use, store, and protect your personal data when you
              use the MDRRMO Rescue &amp; Tracking System.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">2. Information We Collect</h2>
            <ul className="space-y-2 list-none">
              {[
                'Full name, email address, and phone number during registration',
                'Home address and barangay for emergency response purposes',
                'GPS location data — only when location sharing is enabled',
                'Emergency request details including type, description, and victim count',
                'Device and browser information for system security',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">3. How We Use Your Information</h2>
            <ul className="space-y-2 list-none">
              {[
                'To process and respond to emergency rescue requests',
                'To dispatch rescue teams to your location during emergencies',
                'To send emergency alerts, announcements, and safety advisories',
                'To improve our disaster response operations and system performance',
                'To comply with government reporting requirements',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">4. Location Data</h2>
            <p className="leading-relaxed">
              Location sharing is <strong>optional</strong> and can be enabled or disabled at any time in your
              Settings. When enabled, your GPS coordinates are used solely for emergency response purposes —
              to help rescue teams locate you faster during a disaster. Location data is never sold or shared
              with third parties.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">5. Data Security</h2>
            <p className="leading-relaxed">
              We implement industry-standard security measures including encrypted data transmission (HTTPS),
              hashed passwords, and access controls to protect your personal information from unauthorized
              access, disclosure, or misuse.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">6. Data Sharing</h2>
            <p className="leading-relaxed">
              Your personal data is only shared with authorized MDRRMO personnel and partner agencies
              (BFP, PNP, RHU) strictly for emergency response purposes. We do not sell, trade, or
              transfer your data to any commercial third parties.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">7. Your Rights</h2>
            <p className="leading-relaxed mb-3">Under RA 10173, you have the right to:</p>
            <ul className="space-y-2 list-none">
              {[
                'Access your personal data held by MDRRMO',
                'Correct inaccurate or incomplete personal data',
                'Request deletion of your account and personal data',
                'Object to the processing of your personal data',
                'File a complaint with the National Privacy Commission',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-green-600 rounded-full mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">8. Contact Us</h2>
            <p className="leading-relaxed">
              For privacy-related concerns, contact the MDRRMO Data Protection Officer:
            </p>
            <div className="mt-3 p-4 bg-slate-50 rounded-xl text-sm space-y-1">
              <p><strong>MDRRMO Santo Domingo</strong></p>
              <p>Municipal Hall, Poblacion, Santo Domingo, Nueva Ecija</p>
              <p>Email: mdrrmo@santodomingo.gov.ph</p>
              <p>Phone: (044) 940-0000</p>
            </div>
          </section>

        </div>

        <div className="mt-8 text-center">
          <Link href="/home" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
