import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#101815] text-white p-6">
          <div className="max-w-lg w-full border border-white/10 bg-[#1B2621] p-8 rounded-2xl">
            <div className="flex items-center gap-3 text-[#B6F36B] mb-4">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 className="font-display text-2xl font-bold tracking-wide">
                Đã xảy ra lỗi hiển thị
              </h2>
            </div>
            <p className="text-sm text-[#A6B3AA] mb-4 leading-relaxed">
              Ứng dụng gặp sự cố không mong muốn khi xử lý dữ liệu hoặc giao diện. Vui lòng thử tải lại trang.
            </p>
            <p className="font-mono text-xs bg-black/40 border border-white/10 rounded-lg p-3 text-[#A6B3AA] break-all mb-6">
              {this.state.errorMessage || 'Unknown error'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B6F36B] text-[#101815] font-semibold text-sm rounded-lg hover:bg-[#a5e658] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Tải lại ứng dụng
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
