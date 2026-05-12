import { Navbar } from '@/components/common/Navbar';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4 pt-20 pb-8">
        {children}
      </main>
    </div>
  );
}
