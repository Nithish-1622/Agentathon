import React, { useCallback, useState, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AdminAuthProvider } from './components/agentathon-admin/AdminAuthContext';
import { AdminProtectedRoute } from './components/agentathon-admin/AdminProtectedRoute';
import { Navbar } from './components/common/Navbar';
import { LandingPreloader } from './components/common/LandingPreloader';
import { RegistrationInstructionsModal } from './components/common/RegistrationInstructionsModal';
import { Footer } from './components/common/Footer';
import { HeroSection } from './components/landing/HeroSection';
import { AgentathonDetailsSection } from './components/landing/AgentathonDetailsSection';
import { FAQSection } from './components/landing/FAQSection';
import { ContactSection } from './components/landing/ContactSection';
import { Agentathon2026VideoSection } from './components/landing/Agentathon2026VideoSection';
import { ParticipantPassSection } from './components/landing/ParticipantPassSection';
// import { TestimonialsSection } from './components/ui/testimonials-with-marquee';
import { EdgeMechanicalSparks } from './components/ui/edge-mechanical-sparks';
import { useAuth } from './context/AuthContext';
import { PencilLoader } from './components/ui/loader-1';

// Lazy loaded dynamic modules to keep the initial landing page bundle ultra-light and lightning fast
const StudentDashboard = React.lazy(() => import('./components/student/StudentDashboard').then(m => ({ default: m.StudentDashboard })));
const EvaluatorDashboard = React.lazy(() => import('./components/evaluator/EvaluatorDashboard').then(m => ({ default: m.EvaluatorDashboard })));
const SubmissionPage = React.lazy(() => import('./components/submission/SubmissionPage'));
const AdminLogin = React.lazy(() => import('./components/agentathon-admin/AdminLogin'));
const AdminEntryRedirect = React.lazy(() => import('./components/agentathon-admin/AdminEntryRedirect'));
const AdminDashboardPage = React.lazy(() => import('./components/agentathon-admin/AdminDashboard'));
const TeamDetailsPage = React.lazy(() => import('./components/agentathon-admin/TeamDetails'));

/*
const PARTICIPANT_TESTIMONIALS = [
  {
    author: {
      name: 'Aarav Menon',
      handle: '@aarav_agents',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=faces',
    },
    text: 'Shipping an autonomous multi-tool agent under 24 hours pushed our entire team to think beyond prompt wrappers into real systems engineering.',
  },
  {
    author: {
      name: 'Diya Krishnan',
      handle: '@diya_ml',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=faces',
    },
    text: 'The industry-backed problem statements made every debug session worth it. Mentor feedback during Round 2 completely leveled up our architecture.',
  },
  {
    author: {
      name: 'Rohan Kulkarni',
      handle: '@rohan_builds',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=faces',
    },
    text: 'Best hackathon energy on campus, from hardware edge-agent demos to live agent evaluations, the bar was genuinely inspiring.',
  },
  {
    author: {
      name: 'Sneha Iyer',
      handle: '@sneha_ai',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=faces',
    },
    text: 'Having both software and hardware agent tracks let our robotics squad collaborate directly with LLM engineers for the first time.',
  },
];
*/

const MainAppContent: React.FC = () => {
  const { isLoading: isAuthLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('home');
  const [lightMode, setLightMode] = useState(false);
  const [heroVideoProgress, setHeroVideoProgress] = useState(0);
  const [heroVideoReady, setHeroVideoReady] = useState(false);
  const [registrationModalOpen, setRegistrationModalOpen] = useState(false);

  const handleHeroVideoProgress = useCallback((ratio: number) => {
    setHeroVideoProgress((prev) => Math.max(prev, ratio));
  }, []);

  const handleHeroVideoReady = useCallback(() => {
    setHeroVideoProgress(1);
    setHeroVideoReady(true);
  }, []);

  // Synchronize state with browser URL hash
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      const validTabs = ['home', 'about', 'sectors', 'problems-section', 'process', 'timeline', 'sponsors', 'faq', 'contact', 'pass', 'event-details', 'prizes', 'rules', 'student-portal', 'evaluator-portal'];
      if (validTabs.includes(hash)) {
        const normalizedTab = hash === 'timeline' ? 'process' : hash;
        setActiveTab(normalizedTab);
        if (normalizedTab === 'about') {
          setTimeout(() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }), 120);
        } else if (normalizedTab === 'sectors') {
          setTimeout(() => document.getElementById('sectors')?.scrollIntoView({ behavior: 'smooth' }), 120);
        } else if (normalizedTab === 'process') {
          setTimeout(() => (document.getElementById('timeline') || document.getElementById('process'))?.scrollIntoView({ behavior: 'smooth' }), 120);
        } else if (normalizedTab === 'faq') {
          setTimeout(() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }), 120);
        } else if (normalizedTab === 'contact') {
          setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 120);
        } else if (normalizedTab === 'pass') {
          setTimeout(() => document.getElementById('pass')?.scrollIntoView({ behavior: 'smooth' }), 120);
        } else if (['event-details', 'problems-section', 'sponsors', 'prizes', 'rules'].includes(normalizedTab)) {
          setTimeout(() => document.getElementById(normalizedTab)?.scrollIntoView({ behavior: 'smooth' }), 120);
        }
      }
    };

    if (window.location.hash) {
      handleHashChange();
    }

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Sync activeTab with scroll position when on main page
  useEffect(() => {
    if (!['home', 'about', 'sectors', 'problems-section', 'process', 'prizes', 'sponsors', 'faq', 'contact', 'pass', 'event-details', 'rules'].includes(activeTab)) return;

    const handleScroll = () => {
      const scrollPos = window.scrollY + 250;
      const sections = [
        ['faq', 'faq'],
        ['pass', 'pass'],
        ['contact', 'contact'],
        ['sponsors', 'sponsors'],
        ['prizes', 'prizes'],
        ['timeline', 'process'],
        ['rules', 'rules'],
        ['problems-section', 'problems-section'],
        ['event-details', 'event-details'],
      ] as const;
      const currentSection = sections.find(([id]) => {
        const element = document.getElementById(id);
        if (!element) return false;
        const top = element.getBoundingClientRect().top + window.scrollY;
        return scrollPos >= top;
      });
      const nextTab = currentSection?.[1] ?? 'home';
      if (activeTab !== nextTab) {
        setActiveTab(nextTab);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeTab]);

  const handleTabChange = (tab: string) => {
    if (['event-details', 'problems-section', 'sponsors', 'prizes', 'rules', 'pass'].includes(tab)) {
      setActiveTab(tab);
      window.location.hash = `#${tab}`;
      document.getElementById(tab)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (tab === 'about') {
      setActiveTab('about');
      window.location.hash = '#about';
      const el = document.getElementById('about');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        setTimeout(() => {
          document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
      return;
    }

    if (tab === 'sectors') {
      setActiveTab('sectors');
      window.location.hash = '#sectors';
      const el = document.getElementById('sectors');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        setTimeout(() => {
          document.getElementById('sectors')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
      return;
    }

    if (tab === 'process' || tab === 'timeline') {
      setActiveTab('process');
      window.location.hash = '#timeline';
      const el = document.getElementById('timeline') || document.getElementById('process');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        setTimeout(() => {
          (document.getElementById('timeline') || document.getElementById('process'))?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
      return;
    }

    if (tab === 'faq') {
      setActiveTab('faq');
      window.location.hash = '#faq';
      const el = document.getElementById('faq');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        setTimeout(() => {
          document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
      return;
    }

    if (tab === 'contact' || tab === 'contact-us') {
      setActiveTab('contact');
      window.location.hash = '#contact';
      const el = document.getElementById('contact');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        setTimeout(() => {
          document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
      return;
    }

    if (tab === 'home') {
      setActiveTab('home');
      window.location.hash = '#home';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setActiveTab(tab);
    window.location.hash = '#' + tab;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen w-full bg-[#060a0e] flex flex-col items-center justify-center p-6 select-none">
        <PencilLoader size={180} text="Entering AI Agentathon..." />
      </div>
    );
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
      case 'about':
      case 'sectors':
      case 'process':
      case 'faq':
      case 'contact':
      case 'event-details':
      case 'problems-section':
      case 'sponsors':
      case 'prizes':
      case 'rules':
      case 'pass':
        return (
          <>
            <AgentathonDetailsSection />
            <ContactSection />
            <Agentathon2026VideoSection />
            <ParticipantPassSection />
            <FAQSection setActiveTab={handleTabChange} />
            {/* <TestimonialsSection
              title="WORDS FROM PARTICIPANTS"
              description="Reflections from builders, researchers, and finalists who shipped autonomous systems at Agentathon."
              testimonials={PARTICIPANT_TESTIMONIALS}
            /> */}
            <EdgeMechanicalSparks />
          </>
        );

      case 'student-portal':
        return <StudentDashboard />;

      case 'evaluator-portal':
        return <EvaluatorDashboard />;

      default:
        return null;
    }
  };

  const siteNavigation = (
    <>
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        lightMode={lightMode}
        onToggleTheme={() => setLightMode((enabled) => !enabled)}
        onRegisterClick={() => setRegistrationModalOpen(true)}
      />
    </>
  );

  return (
    <div className={`min-h-screen flex flex-col bg-[#060a0e] text-white font-sans selection:bg-[#dcae26] selection:text-[#060a0e] relative${lightMode ? ' theme-light' : ''}`}>
      <LandingPreloader
        heroVideoProgress={heroVideoProgress}
        heroVideoReady={heroVideoReady}
      />
      {registrationModalOpen && (
        <RegistrationInstructionsModal onClose={() => setRegistrationModalOpen(false)} />
      )}

      {/* Static Black + gold Gold Atmospheric Background */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(ellipse_80%_60%_at_15%_15%,rgba(220, 174, 38, 0.12),transparent_65%),radial-gradient(ellipse_75%_60%_at_85%_85%,rgba(185, 146, 28, 0.1),transparent_65%)]"
      />

      {activeTab.endsWith('-portal') ? (
        siteNavigation
      ) : (
        <HeroSection
          navigation={siteNavigation}
          lightMode={lightMode}
          onVideoProgress={handleHeroVideoProgress}
          onVideoReady={handleHeroVideoReady}
          onRegisterClick={() => setRegistrationModalOpen(true)}
        />
      )}

      <main className="flex-grow relative z-10">
        <React.Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center py-20">
              <PencilLoader size={120} text="Loading..." />
            </div>
          }
        >
          {renderTabContent()}
        </React.Suspense>
      </main>

      <Footer setActiveTab={handleTabChange} />
    </div>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AdminAuthProvider>
          <React.Suspense
            fallback={
              <div className="min-h-screen w-full bg-[#0a0a0b] flex flex-col items-center justify-center p-6 select-none">
                <PencilLoader size={140} text="Loading AI Agentathon..." />
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<MainAppContent />} />
              <Route path="/submission" element={<SubmissionPage />} />
              <Route path="/api/agentathon/admin" element={<AdminEntryRedirect />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/admin/dashboard"
                element={
                  <AdminProtectedRoute>
                    <AdminDashboardPage />
                  </AdminProtectedRoute>
                }
              />
              <Route
                path="/admin/teams/:id"
                element={
                  <AdminProtectedRoute>
                    <TeamDetailsPage />
                  </AdminProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </React.Suspense>
        </AdminAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
