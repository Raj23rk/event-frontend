import React from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Calendar,
  Sparkles,
  ArrowLeft,
  Users,
  ShieldCheck,
  Briefcase,
  Phone,
  MessageCircle,
} from 'lucide-react';

interface NavbarProps {
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
  registeredCount?: number;
  onOpenQR?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  registeredCount = 0,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const pathname = location.pathname;
  const isAiWorkshopLanding =
    pathname === '/' ||
    pathname === '/ai-workshop' ||
    pathname === '/register' ||
    pathname === '/registration';
  const isAiWorkshopAdmin = pathname === '/ai-workshop-admin';
  const isDmWorkshopLanding = pathname === '/dm-workshop';
  const isDmWorkshopAdmin = pathname === '/dm-workshop-admin';
  const isPaytechWorkshopLanding = pathname === '/paytech-workshop';
  const isPaytechWorkshopAdmin = pathname === '/paytech-workshop-admin';
  const isInternshipLanding = pathname === '/internship' || pathname === '/internships';
  const isInternshipAdmin = pathname === '/internship-admin' || pathname === '/internships-admin';
  const isOct31Workshop =
    pathname === '/oct31-workshop' ||
    pathname === '/oct31' ||
    pathname === '/oct31-admin' ||
    pathname === '/roster' ||
    pathname === '/attendance' ||
    pathname.startsWith('/assessment') ||
    pathname.startsWith('/scorecard');

  const scrollToRegistrationForm = () => {
    if (isAiWorkshopLanding) {
      const el = document.getElementById('ai-registration-form');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#ai-registration-form');
      setTimeout(() => {
        const el = document.getElementById('ai-registration-form');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  // If on AI Workshop Landing (or root '/'), render the clean Header matching PDF Page 1
  if (isAiWorkshopLanding) {
    return (
      <header className="bg-white border-b border-amber-100 sticky top-0 z-50 shadow-xs no-print">
        {/* Main Header Bar (Exact match to PDF Page 1 header) */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          {/* Logo brand */}
          <Link
            to="/"
            className="flex items-center gap-3 group text-left cursor-pointer shrink-0"
            title="WeGrow Skill Campus & B School"
          >
            <img
              src="/wegrow-logo.png"
              alt="WeGrow Skill Campus & B School"
              className="h-10 sm:h-12 object-contain transition-transform group-hover:scale-105"
            />
            <div className="border-l border-slate-200 pl-3 hidden xs:block sm:block">
              <span className="text-[12px] font-black uppercase tracking-wider text-[#5E1724] block">
                Skill Campus &amp; B School
              </span>
              <span className="text-[11px] font-semibold text-slate-500 tracking-tight">
                Building Skills. Growing Futures.
              </span>
            </div>
          </Link>

          {/* Right Section: Phone, Register Now Button & Admin Link (matching PDF) */}
          <div className="flex items-center gap-3 sm:gap-5">
            <a
              href="tel:9344337331"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black text-slate-800 hover:text-orange-600 transition"
              title="Helpline Call"
            >
              <Phone className="w-4 h-4 text-orange-600 shrink-0" />
              <span className="font-mono">+919344337331</span>
            </a>

            <button
              onClick={scrollToRegistrationForm}
              className="px-5 sm:px-6 py-2 sm:py-2.5 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 hover:from-orange-700 hover:to-amber-700 text-white font-extrabold text-xs sm:text-sm rounded-full shadow-md transition transform hover:scale-105 cursor-pointer"
            >
              Register now
            </button>
          </div>
        </div>
      </header>
    );
  }

  // Header for Admin or other sections
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-xs no-print">
      {/* Top Banner with Helpline */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white px-4 py-2 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 font-bold text-orange-400">
              <Calendar className="w-3.5 h-3.5" /> WeGrow Skill Campus &amp; B School, Sivakasi
            </span>
            <span className="text-slate-500 hidden md:inline">|</span>
            <span className="text-slate-300 hidden md:inline">
              193/1A Police Station Road (Opp. Ayyappan Kovil)
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <div className="bg-orange-500/20 text-orange-300 border border-orange-500/40 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1.5 text-[11px]">
              <Phone className="w-3 h-3 text-orange-400" />
              <span>For Enquiry: </span>
              <a href="tel:9344337331" className="text-white hover:text-amber-200 font-mono font-black underline">
                +919344337331
              </a>
            </div>

            <a
              href="https://wa.me/919344337331"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 hover:text-emerald-300"
            >
              <MessageCircle className="w-3 h-3" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between py-2.5 sm:py-3">
          {/* Logo Brand */}
          <Link
            to="/"
            className="flex items-center gap-3 group text-left cursor-pointer shrink-0"
            title="WeGrow Skill Campus"
          >
            <img
              src="/wegrow-logo.png"
              alt="WeGrow Skill Campus"
              className="h-10 sm:h-12 object-contain transition-transform group-hover:scale-105"
            />
            <div className="border-l border-slate-200 pl-3 hidden xs:block sm:block">
              <div className="text-[12px] font-black tracking-wider uppercase text-blue-950">
                Skill Campus &amp; B School
              </div>
              <div className="text-[11px] text-slate-500 font-semibold tracking-tight">
                Building Skills. Growing Futures.
              </div>
            </div>
          </Link>

          {/* Navigation Links (hidden on public workshop landing pages) */}
          {!isDmWorkshopLanding && !isPaytechWorkshopLanding && (
            <nav className="flex items-center gap-2">
              {!isDmWorkshopAdmin && !isPaytechWorkshopAdmin && (
                <>
                  <Link
                    to="/"
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                      isAiWorkshopLanding
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-700 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    AI Workshop
                  </Link>

                  <Link
                    to="/ai-workshop-admin"
                    className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                      isAiWorkshopAdmin
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-700 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
                    <span>AI Admin</span>
                  </Link>
                </>
              )}

              {isInternshipLanding || isInternshipAdmin ? (
                <Link
                  to="/internship"
                  className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 border border-slate-200"
                >
                  Internship
                </Link>
              ) : null}

              {isOct31Workshop ? (
                <Link
                  to="/oct31-workshop"
                  className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 border border-slate-200"
                >
                  Oct 31 Workshop
                </Link>
              ) : null}

              {isDmWorkshopAdmin ? (
                <Link
                  to="/dm-workshop"
                  className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 border border-slate-200"
                >
                  Digital Marketing
                </Link>
              ) : null}

              {isPaytechWorkshopAdmin ? (
                <Link
                  to="/paytech-workshop"
                  className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 border border-slate-200"
                >
                  PayTech Builder
                </Link>
              ) : null}
            </nav>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
