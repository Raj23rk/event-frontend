import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { WeGrowIntroHero } from './components/WeGrowIntroHero';
import { RegistrationForm } from './components/RegistrationForm';
import { WorkshopNextOptions } from './components/WorkshopNextOptions';
import { AssessmentPortal } from './components/AssessmentPortal';
import { StudentScorecard } from './components/StudentScorecard';
import { QuestionWiseReport } from './components/QuestionWiseReport';
import { QuestionBankManager } from './components/QuestionBankManager';
import { WorkshopRoster } from './components/WorkshopRoster';
import { RegistrationQRCodeModal } from './components/RegistrationQRCodeModal';
import { InternshipLandingPage } from './components/InternshipLandingPage';
import { InternshipAdminPage } from './components/InternshipAdminPage';
import { AiWorkshopLandingPage } from './components/AiWorkshopLandingPage';
import { AiWorkshopAdminPage } from './components/AiWorkshopAdminPage';
import { DmWorkshopLandingPage } from './components/DmWorkshopLandingPage';
import { DmWorkshopAdminPage } from './components/DmWorkshopAdminPage';
import { PaytechWorkshopLandingPage } from './components/PaytechWorkshopLandingPage';
import { PaytechWorkshopAdminPage } from './components/PaytechWorkshopAdminPage';
import { api } from './services/api';
import { Student, AssessmentSession } from './types';
import { MapPin, Sparkles } from 'lucide-react';

// Legacy Oct 31 Workshop Home Page
const Oct31HomePage: React.FC<{
  registeredCount: number;
  onRegistered: (student: Student) => void;
  onOpenQR: () => void;
}> = ({ registeredCount, onRegistered, onOpenQR }) => {
  const navigate = useNavigate();

  const handleScrollToForm = () => {
    const el = document.getElementById('registration-form');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleGoToAssessment = (studentId: string) => {
    navigate(`/assessment/${studentId}`);
  };

  const handleSelectOption = (tab: string) => {
    if (tab === 'assessment') navigate('/assessment');
    else if (tab === 'scorecard') navigate('/scorecard');
    else if (tab === 'question-wise') navigate('/question-wise');
    else if (tab === 'question-bank') navigate('/question-bank');
    else if (tab === 'roster') navigate('/oct31-admin');
    else navigate('/oct31-workshop');
  };

  return (
    <div className="space-y-4">
      <WeGrowIntroHero
        onScrollToForm={handleScrollToForm}
        onSelectOption={handleSelectOption}
        registeredCount={registeredCount}
        onOpenQR={onOpenQR}
      />

      <RegistrationForm
        onRegistered={onRegistered}
        onGoToAssessment={handleGoToAssessment}
      />

      <WorkshopNextOptions
        onSelectOption={handleSelectOption}
        onScrollToForm={handleScrollToForm}
      />
    </div>
  );
};

export const App: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeStudentId, setActiveStudentId] = useState<string>('');
  const [activeSession, setActiveSession] = useState<AssessmentSession | null>(null);
  const [registeredCount, setRegisteredCount] = useState<number>(0);
  const [showQRModal, setShowQRModal] = useState<boolean>(false);

  useEffect(() => {
    fetchCount();
  }, [location.pathname]);

  const fetchCount = async () => {
    try {
      const summary = await api.getWorkshopOverview();
      setRegisteredCount(summary.totalRegistered || 0);
    } catch {
      // ignore
    }
  };

  const handleStudentRegistered = (student: Student) => {
    setActiveStudentId(student._id);
    fetchCount();
  };

  const handleAssessmentCompleted = (session: AssessmentSession) => {
    setActiveSession(session);
    setActiveStudentId(session.studentId);
    navigate(`/scorecard/${session.studentId}`);
  };

  const isOct31Route =
    location.pathname.startsWith('/oct31') ||
    location.pathname.startsWith('/assessment') ||
    location.pathname.startsWith('/scorecard') ||
    location.pathname.startsWith('/question-');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* Navbar with brand assets & route detection */}
      <Navbar
        registeredCount={registeredCount}
        onOpenQR={() => setShowQRModal(true)}
      />

      {/* Global QR Code Modal */}
      <RegistrationQRCodeModal
        isOpen={showQRModal}
        onClose={() => setShowQRModal(false)}
        registeredCount={registeredCount}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        <Routes>
          {/* 1. PRIMARY AI TOOLS FOR BUSINESS WORKSHOP (OPENS DIRECTLY AT ROOT) */}
          <Route
            path="/"
            element={
              <AiWorkshopLandingPage
                onGoToAdmin={() => navigate('/ai-workshop-admin')}
              />
            }
          />
          <Route
            path="/ai-workshop"
            element={
              <AiWorkshopLandingPage
                onGoToAdmin={() => navigate('/ai-workshop-admin')}
              />
            }
          />
          <Route
            path="/register"
            element={
              <AiWorkshopLandingPage
                onGoToAdmin={() => navigate('/ai-workshop-admin')}
              />
            }
          />
          <Route
            path="/registration"
            element={
              <AiWorkshopLandingPage
                onGoToAdmin={() => navigate('/ai-workshop-admin')}
              />
            }
          />

          {/* 2. AI WORKSHOP ADMIN & CHECK-IN */}
          <Route
            path="/ai-workshop-admin"
            element={
              <AiWorkshopAdminPage
                onBackToLanding={() => navigate('/')}
              />
            }
          />
          <Route
            path="/admin"
            element={
              <AiWorkshopAdminPage
                onBackToLanding={() => navigate('/')}
              />
            }
          />

          {/* 2b. DIGITAL MARKETING WORKSHOP (FREE) */}
          <Route
            path="/dm-workshop"
            element={
              <DmWorkshopLandingPage
                onGoToAdmin={() => navigate('/dm-workshop-admin')}
              />
            }
          />
          <Route
            path="/dm-workshop-admin"
            element={
              <DmWorkshopAdminPage
                onBackToLanding={() => navigate('/dm-workshop')}
              />
            }
          />

          {/* 2c. PAYTECH BUILDER WORKSHOP (FREE - 19 DEC) */}
          <Route
            path="/paytech-workshop"
            element={
              <PaytechWorkshopLandingPage
                onGoToAdmin={() => navigate('/paytech-workshop-admin')}
              />
            }
          />
          <Route
            path="/paytech-workshop-admin"
            element={
              <PaytechWorkshopAdminPage
                onBackToLanding={() => navigate('/paytech-workshop')}
              />
            }
          />

          {/* 3. INTERNSHIP ROUTES */}
          <Route
            path="/internship"
            element={
              <InternshipLandingPage
                onGoToAdmin={() => navigate('/internship-admin')}
                onGoToWorkshop={() => navigate('/')}
              />
            }
          />
          <Route
            path="/internships"
            element={
              <InternshipLandingPage
                onGoToAdmin={() => navigate('/internship-admin')}
                onGoToWorkshop={() => navigate('/')}
              />
            }
          />
          <Route
            path="/internship-admin"
            element={
              <InternshipAdminPage
                onBackToLanding={() => navigate('/internship')}
                onGoToWorkshop={() => navigate('/')}
              />
            }
          />

          {/* 4. LEGACY OCT 31 WORKSHOP ROUTES (ACCESSIBLE VIA /oct31-workshop) */}
          <Route
            path="/oct31-workshop"
            element={
              <Oct31HomePage
                registeredCount={registeredCount}
                onRegistered={handleStudentRegistered}
                onOpenQR={() => setShowQRModal(true)}
              />
            }
          />
          <Route
            path="/oct31"
            element={
              <Oct31HomePage
                registeredCount={registeredCount}
                onRegistered={handleStudentRegistered}
                onOpenQR={() => setShowQRModal(true)}
              />
            }
          />
          <Route
            path="/oct31-admin"
            element={
              <WorkshopRoster
                onSelectStudentScorecard={(studentId) => navigate(`/scorecard/${studentId}`)}
                onGoToRegistration={() => navigate('/oct31-workshop#registration-form')}
              />
            }
          />
          <Route
            path="/roster"
            element={
              <WorkshopRoster
                onSelectStudentScorecard={(studentId) => navigate(`/scorecard/${studentId}`)}
                onGoToRegistration={() => navigate('/oct31-workshop#registration-form')}
              />
            }
          />
          <Route
            path="/attendance"
            element={
              <WorkshopRoster
                onSelectStudentScorecard={(studentId) => navigate(`/scorecard/${studentId}`)}
                onGoToRegistration={() => navigate('/oct31-workshop#registration-form')}
              />
            }
          />

          {/* Skill Assessment Portal Routes */}
          <Route
            path="/assessment"
            element={
              <AssessmentPortal
                initialStudentId={activeStudentId}
                onAssessmentCompleted={handleAssessmentCompleted}
                onGoToRegistration={() => navigate('/oct31-workshop')}
              />
            }
          />
          <Route
            path="/assessment/:studentId"
            element={
              <AssessmentPortal
                onAssessmentCompleted={handleAssessmentCompleted}
                onGoToRegistration={() => navigate('/oct31-workshop')}
              />
            }
          />

          {/* Student Scorecard & Certificate Routes */}
          <Route
            path="/scorecard"
            element={
              <StudentScorecard
                initialSession={activeSession}
                onRetakeOrNew={() => navigate('/oct31-workshop')}
              />
            }
          />
          <Route
            path="/scorecard/:studentId"
            element={
              <StudentScorecard
                onRetakeOrNew={() => navigate('/oct31-workshop')}
              />
            }
          />

          {/* Analytics & Question Bank */}
          <Route path="/question-wise" element={<QuestionWiseReport />} />
          <Route path="/question-bank" element={<QuestionBankManager />} />

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Legacy Footer only rendered for Oct 31 workshop subroutes */}
      {isOct31Route && (
        <footer className="bg-slate-900 text-slate-300 py-10 border-t border-slate-800 no-print text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <img src="/wegrow-logo.png" alt="WeGrow Logo" className="h-10 object-contain bg-white p-1 rounded" />
                  <span className="font-extrabold text-white text-base">WeGrow Skill Campus</span>
                </div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  Building Skills. Growing Futures. Empowering college passouts with practical industry engineering, web technologies, and personalized placement roadmaps.
                </p>
              </div>

              <div>
                <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">
                  Event Details • 31 October 2026
                </h4>
                <ul className="space-y-2 text-slate-400 text-[11px]">
                  <li className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
                    <span>193/1A, Ground Floor, Ayyappan Kovil Opp, Police Station Road, Sivakasi - 626 123</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                    <span>Career Guidance &amp; HTML/CSS Skill Evaluation Workshop</span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">
                  Campus Location Map
                </h4>
                <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-800 h-36">
                  <iframe
                    title="WeGrow BSchool Location Map"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d503343.6142879208!2d77.57926942008201!3d9.73452352451689!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b06cfe49f178549%3A0xca869a1e42541fd5!2sWeGrow%20BSchool!5e0!3m2!1sen!2sin!4v1795778496519!5m2!1sen!2sin"
                    className="w-full h-full border-0"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-slate-500 text-[11px] gap-2">
              <span>© 2026 WeGrow Skill Campus &amp; B School, Sivakasi. All rights reserved.</span>
              <span className="text-orange-400 font-semibold">Career Guidance Workshop</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default App;
