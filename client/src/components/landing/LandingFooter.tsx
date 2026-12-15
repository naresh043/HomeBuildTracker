import { Home } from "lucide-react";
import { Link } from "react-router-dom";

interface LandingFooterProps {
  onNavigateSection: (sectionId: string) => void;
  onExploreGuest: () => void;
}

export default function LandingFooter({
  onNavigateSection,
  onExploreGuest,
}: LandingFooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#292626] py-12 text-white safe-area-bottom">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-8 md:flex-row md:items-start">
          {/* Brand Summary */}
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6F1029] to-[#7B1530] text-white">
                <Home className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <div>
                <p className="text-base font-bold tracking-tight text-white">
                  HomeBuild Tracker
                </p>
                <p className="text-xs font-medium text-[#E5D3B3]">Sanjeev&apos;s HomeTracker</p>
              </div>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed text-[#E5DADA]">
              Your complete workspace for managing home construction progress and
              finances.
            </p>
          </div>

          {/* Product Navigation Links (verified sections & routes only) */}
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#E5D3B3] uppercase">
              Product
            </p>
            <nav
              aria-label="Footer navigation"
              className="mt-3 flex flex-wrap gap-x-6 gap-y-2.5 text-[15px] font-medium text-[#F5EEEE]"
            >
              <button
                type="button"
                onClick={() => onNavigateSection("home")}
                className="transition-colors hover:text-[#E5D3B3]"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection("features")}
                className="transition-colors hover:text-[#E5D3B3]"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection("how-it-works")}
                className="transition-colors hover:text-[#E5D3B3]"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={onExploreGuest}
                className="transition-colors hover:text-[#E5D3B3]"
              >
                Guest Access
              </button>
              <Link
                to="/login"
                className="transition-colors hover:text-[#E5D3B3]"
              >
                Login
              </Link>
            </nav>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-2 text-xs sm:text-sm text-[#D6CACA] sm:flex-row sm:items-center">
          <p>© {currentYear} HomeBuild Tracker · Sanjeev&apos;s HomeTracker.</p>
          <p>Built for clear residential construction tracking.</p>
        </div>
      </div>
    </footer>
  );
}
