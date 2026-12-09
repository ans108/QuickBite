import React from 'react';
import { AlertTriangle, Home } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error, info) {
    console.error('QuickBite ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl border border-gray-200 shadow-card max-w-md w-full p-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-red-50 text-[#E31837] flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-black uppercase tracking-tight text-[#1A1A1A]">
              Something Went Wrong
            </h1>
            <p className="text-sm text-gray-500 mt-2">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0078AE] hover:bg-[#006290] text-white text-xs font-extrabold uppercase tracking-wider shadow-md"
            >
              <Home className="w-4 h-4" />
              Go to Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
