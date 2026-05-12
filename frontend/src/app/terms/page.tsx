import Link from 'next/link';
import { Shield } from 'lucide-react';

export default function TermsOfServicePage() {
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
          <h1 className="text-3xl font-black">Terms of Service</h1>
          <p className="text-slate-400 mt-2 text-sm">Last updated: January 1, 2026</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 space-y-8 text-slate-700">

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">1. Acceptance of Terms</h2>
            <p className="leading-relaxed">
              By registering and using the MDRRMO Rescue &amp; Tracking System, you agree to be bound by
              these Terms of Service. This system is operated by the Municipal Disaster Risk Reduction and
              Management Office of Santo Domingo, Nueva Ecija, Philippines.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">2. Purpose of the System</h2>
            <p className="leading-relaxed">
              This system is designed exclusively for disaster response and emergency coordination in
              Santo Domingo, Nueva Ecija. It is a government service provided free of charge to registered
              citizens of the municipality.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">3. User Responsibilities</h2>
            <ul className="space-y-2 list-none">
              {[
                'Provide accurate and truthful personal information during registration',
                'Use the SOS button only for genuine emergencies — false alarms are prohibited',
                'Keep your login credentials confidential and secure',
                'Update your profile information when it changes',
                'Report any system issues or security concerns to MDRRMO',
                'Comply with all applicable Philippine laws and regulations',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">4. Prohibited Activities</h2>
            <p className="leading-relaxed mb-3">The following activities are strictly prohibited:</p>
            <ul className="space-y-2 list-none">
              {[
                'Filing false or malicious emergency rescue requests',
                'Attempting to access other users\' accounts or data',
                'Using the system for any commercial or unauthorized purpose',
                'Interfering with or disrupting the system\'s operations',
                'Impersonating MDRRMO personnel or other users',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-red-600 font-medium">
              Filing false emergency requests may result in account suspension and legal action under
              applicable Philippine laws.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">5. Service Availability</h2>
            <p className="leading-relaxed">
              MDRRMO strives to maintain 24/7 system availability. However, we do not guarantee
              uninterrupted service due to maintenance, technical issues, or force majeure events.
              In case of system unavailability, please call our emergency hotline at <strong>(044) 940-0000</strong> or
              the national emergency number <strong>911</strong>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">6. Limitation of Liability</h2>
            <p className="leading-relaxed">
              MDRRMO shall not be liable for any delays in emergency response caused by inaccurate
              location data, network connectivity issues, or circumstances beyond our control. This
              system supplements but does not replace direct communication with emergency services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">7. Account Termination</h2>
            <p className="leading-relaxed">
              MDRRMO reserves the right to suspend or terminate accounts that violate these Terms of
              Service, provide false information, or misuse the emergency features of the system.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">8. Governing Law</h2>
            <p className="leading-relaxed">
              These Terms of Service are governed by the laws of the Republic of the Philippines,
              including but not limited to RA 10173 (Data Privacy Act), RA 10121 (DRRM Act of 2010),
              and other applicable local government regulations.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black text-slate-900 mb-3">9. Contact</h2>
            <div className="p-4 bg-slate-50 rounded-xl text-sm space-y-1">
              <p><strong>MDRRMO Santo Domingo</strong></p>
              <p>Municipal Hall, Poblacion, Santo Domingo, Nueva Ecija</p>
              <p>Email: mdrrmo@santodomingo.gov.ph</p>
              <p>Phone: (044) 940-0000</p>
            </div>
          </section>

        </div>

        <div className="mt-8 flex items-center justify-center gap-6 text-sm">
          <Link href="/privacy" target="_blank" className="text-blue-600 hover:text-blue-700 font-medium">
            Privacy Policy
          </Link>
          <span className="text-slate-300">·</span>
          <Link href="/home" className="text-blue-600 hover:text-blue-700 font-medium">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
