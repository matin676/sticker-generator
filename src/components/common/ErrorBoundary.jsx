import React from "react";
import { RotateCcw, RefreshCw, AlertTriangle } from "lucide-react";
import { STATE_STORAGE_KEY, safeRemoveStorage } from "../../utils/storage";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "An unexpected rendering error occurred.",
    };
  }

  componentDidCatch(error) {
    // Error captured by boundary fallback UI without throwing further.
    void error;
  }

  handleResetState = () => {
    safeRemoveStorage(STATE_STORAGE_KEY);
    this.setState({ hasError: false, errorMessage: "" });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#FDFBFF] flex items-center justify-center p-6 font-sans text-[#1C1B1F]">
          <div className="max-w-md w-full bg-white rounded-[28px] border border-[#EADDFF] shadow-[0_12px_40px_rgba(103,80,164,0.12)] p-8 text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F9DEDC] text-[#BA1A1A] flex items-center justify-center">
              <AlertTriangle size={28} aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl font-black tracking-tight text-[#1C1B1F]">
                Something went wrong
              </h1>
              <p className="text-sm text-[#49454F] leading-relaxed">
                Sticker Pro hit a snag while rendering your sheet. You can reset your saved sheet state (your saved presets stay safe) or reload the page.
              </p>
              {this.state.errorMessage && (
                <p className="text-xs font-mono bg-[#F4EFF4] text-[#49454F] rounded-xl px-3 py-2 break-words">
                  {this.state.errorMessage}
                </p>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleResetState}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-[#6750A4] text-white rounded-2xl font-bold text-sm hover:bg-[#5a468f] transition-colors border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#21005D]"
              >
                <RotateCcw size={16} aria-hidden="true" />
                Reset App State
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-[#EADDFF] text-[#21005D] rounded-2xl font-bold text-sm hover:bg-[#d8c4ff] transition-colors border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4]"
              >
                <RefreshCw size={16} aria-hidden="true" />
                Reload
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
