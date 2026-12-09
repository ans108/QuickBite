import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import QuickBiteLogo from '../components/QuickBiteLogo';

export default function NotFoundPage() {
  return (
    <div
      className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6"
      data-testid="not-found-page"
    >
      <div className="bg-white rounded-3xl border border-gray-200 shadow-card max-w-md w-full p-8 sm:p-10 text-center animate-fade-up">
        <div className="flex justify-center mb-6">
          <QuickBiteLogo size="lg" />
        </div>

        <p className="text-6xl sm:text-7xl font-black tracking-tight text-[#0078AE] leading-none">
          404
        </p>

        <h1 className="text-2xl font-black uppercase tracking-tight text-[#1A1A1A] mt-4">
          Page Not Found
        </h1>

        <p className="text-sm text-gray-500 mt-2 leading-relaxed">
          The page you are looking for doesn&apos;t exist or is not accessible.
        </p>

        <Link
          to="/"
          className="mt-7 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0078AE] hover:bg-[#006290] text-white text-xs font-black uppercase tracking-wider shadow-md transition-colors"
          data-testid="not-found-back-home"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Menu
        </Link>
      </div>
    </div>
  );
}
