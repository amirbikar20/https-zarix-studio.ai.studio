import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'خطای غیرمنتظره‌ای رخ داد.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex min-h-screen items-center justify-center bg-[#f2f4f8] p-6 text-center text-[#071836]"
        >
          <div className="max-w-md space-y-4 rounded-xl border border-[#e2e6ef] bg-white p-8 shadow-sm">
            <h1 className="text-lg font-bold">خطایی در بارگذاری صفحه رخ داد</h1>
            <p className="text-xs leading-relaxed text-[#4c5870]">
              لطفاً صفحه را دوباره بارگذاری کنید. اگر مشکل ادامه داشت، از حساب کاربری خارج شده و دوباره وارد شوید.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-10 rounded-lg bg-[#0066e5] px-5 text-xs font-semibold text-white hover:opacity-90"
            >
              بارگذاری مجدد
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
