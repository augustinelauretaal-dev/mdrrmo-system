import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center max-w-md px-4">
        <div className="text-8xl font-black text-blue-600 mb-4">404</div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Page Not Found</h1>
        <p className="text-slate-500 mb-6">The page you are looking for does not exist.</p>
        <Link href="/" className="btn-primary inline-block">Return Home</Link>
      </div>
    </div>
  );
}
