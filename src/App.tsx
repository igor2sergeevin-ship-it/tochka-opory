import { useEffect, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { BookingModal } from './components/BookingModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { MobileDrawer } from './components/MobileDrawer';
import { SnowCanvas } from './components/SnowCanvas';
import { AiSection } from './components/ai/AiSection';
import { HomeSection } from './components/home/HomeSection';
import { ReviewsSection } from './components/reviews/ReviewsSection';
import { TutorsSection } from './components/tutors/TutorsSection';
import { useAuth } from './hooks/useAuth';
import { useBookings } from './hooks/useBookings';
import { useSettings } from './hooks/useSettings';
import type { BookingPrefill, SectionId, SubjectName } from './types';

const VALID_SECTIONS: SectionId[] = ['home', 'tutors', 'ai', 'reviews'];

function getInitialSection(): SectionId {
  const hash = window.location.hash.replace('#', '') as SectionId;
  return VALID_SECTIONS.includes(hash) ? hash : 'home';
}

export function App() {
  const { settings, setTheme, toggleTheme, toggleNewYear, toggleSnow } = useSettings();
  const auth = useAuth();
  const { bookings, createBooking, deleteBooking } = useBookings(auth.user);

  const [activeSection, setActiveSection] = useState<SectionId>(getInitialSection);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(null);
  const [tutorSubject, setTutorSubject] = useState<'Все' | SubjectName>('Все');
  const [pendingAiPrompt, setPendingAiPrompt] = useState<{
    subject: SubjectName;
    text: string;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    const onHashChange = () => setActiveSection(getInitialSection());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (section: SectionId) => {
    setActiveSection(section);
    if (window.location.hash !== `#${section}`) {
      window.history.replaceState(null, '', `#${section}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openBooking = (prefill?: BookingPrefill) => {
    setBookingPrefill(prefill || null);
    setBookingOpen(true);
  };

  const handleOpenSubjectTutors = (subject: SubjectName) => {
    setTutorSubject(subject);
    navigate('tutors');
  };

  const handleAskSubjectAi = (subject: SubjectName, text: string) => {
    setPendingAiPrompt({ subject, text, nonce: Date.now() });
    navigate('ai');
  };

  return (
    <>
      <SnowCanvas enabled={settings.snow} theme={settings.theme} />

      <Header
        activeSection={activeSection}
        settings={settings}
        user={auth.user}
        onNavigate={navigate}
        onOpenBooking={() => openBooking()}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenDrawer={() => setDrawerOpen(true)}
        onToggleTheme={toggleTheme}
        onSetTheme={setTheme}
        onToggleNewYear={toggleNewYear}
        onToggleSnow={toggleSnow}
      />

      <MobileDrawer
        open={drawerOpen}
        activeSection={activeSection}
        settings={settings}
        user={auth.user}
        onClose={() => setDrawerOpen(false)}
        onNavigate={navigate}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenBooking={() => openBooking()}
        onSetTheme={setTheme}
        onToggleNewYear={toggleNewYear}
        onToggleSnow={toggleSnow}
      />

      <main className="container">
        {activeSection === 'home' && (
          <HomeSection
            newYear={settings.newYear}
            onNavigate={navigate}
            onOpenSubjectTutors={handleOpenSubjectTutors}
            onAskSubjectAi={handleAskSubjectAi}
            onOpenBooking={openBooking}
          />
        )}

        {activeSection === 'tutors' && (
          <TutorsSection initialSubject={tutorSubject} onBook={openBooking} />
        )}

        {activeSection === 'ai' && (
          <AiSection
            pendingPrompt={pendingAiPrompt}
            onConsumePending={() => setPendingAiPrompt(null)}
          />
        )}

        {activeSection === 'reviews' && (
          <ReviewsSection
            user={auth.user}
            isSupabaseConfigured={auth.isConfigured}
            onOpenAuth={() => setAuthOpen(true)}
          />
        )}
      </main>

      <Footer
        settings={settings}
        onNavigate={navigate}
        onSelectSubject={handleOpenSubjectTutors}
        onToggleTheme={toggleTheme}
        onToggleNewYear={toggleNewYear}
        onToggleSnow={toggleSnow}
        onOpenBooking={() => openBooking()}
      />

      <BookingModal
        open={bookingOpen}
        prefill={bookingPrefill}
        user={auth.user}
        onClose={() => setBookingOpen(false)}
        onSubmitBooking={createBooking}
      />

      <AuthModal
        open={authOpen}
        user={auth.user}
        isConfigured={auth.isConfigured}
        bookings={bookings}
        onClose={() => setAuthOpen(false)}
        onSignIn={auth.signIn}
        onSignUp={auth.signUp}
        onUpdateProfile={auth.updateProfile}
        onSignOut={auth.signOut}
        onDeleteBooking={deleteBooking}
      />
    </>
  );
}

export default App;
