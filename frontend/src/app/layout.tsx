import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import { AppearanceProvider } from '@/components/common/AppearanceProvider';
import '@/styles/globals.css';
import 'leaflet/dist/leaflet.css';

export const metadata: Metadata = {
  title: 'MDRRMO Rescue & Tracking System | Santo Domingo, Nueva Ecija',
  description: 'Real-time Disaster Monitoring and Rescue Coordination System for Santo Domingo, Nueva Ecija, Philippines.',
  keywords: 'MDRRMO, disaster response, rescue, Santo Domingo, Nueva Ecija, Philippines',
  authors: [{ name: 'MDRRMO Santo Domingo' }],
  openGraph: {
    title: 'MDRRMO Rescue & Tracking System',
    description: 'Real-time disaster response and rescue coordination for Santo Domingo, Nueva Ecija.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <AppearanceProvider>
          {children}
        </AppearanceProvider>
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: '12px',
              fontFamily: 'Inter, sans-serif',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#10B981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#DC2626', secondary: '#fff' } },
          }}
        />
      </body>
    </html>
  );
}
