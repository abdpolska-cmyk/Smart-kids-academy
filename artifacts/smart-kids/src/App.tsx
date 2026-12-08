import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useRegisterUser, useGetUser, getGetUserQueryKey } from '@workspace/api-client-react';

import HomePage from './pages/HomePage';
import LessonsPage, {
  type LessonLaunchRequest,
  type LessonLaunchTarget,
  type SubjectNavigationRequest,
  type SubjectId,
} from './pages/LessonsPage';
import GamesPage from './pages/GamesPage';
import WorksheetsPage from './pages/WorksheetsPage';
import TodayLessonPage from './pages/TodayLessonPage';
import PaymentPage from './pages/PaymentPage';
import AdminPage from './pages/AdminPage';
import ChildProfileModal, { type ChildProfile } from './components/ChildProfileModal';
import BottomNav from './components/BottomNav';
import launchArtwork from '@assets/_e9714f97-20dc-440c-ac47-607bfbb29690_1787726283296.jpeg';

export type TabType = 'home' | 'lessons' | 'worksheets' | 'games' | 'payment' | 'admin';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

// ── Telegram WebApp types ────────────────────────────────────────────────────
export interface TelegramUser {
  id?: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        expand: () => void;
        ready: () => void;
        initDataUnsafe?: { user?: TelegramUser };
      };
    };
  }
}

function useTelegramWebApp() {
  const [tgUser, setTgUser] = useState<TelegramUser | null>(null);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
      const user = tg.initDataUnsafe?.user;
      if (user) setTgUser(user);
    }
  }, []);

  return { tgUser };
}

// ── Main content ─────────────────────────────────────────────────────────────
function MainContent() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [showTodayLesson, setShowTodayLesson] = useState(false);
  const [lessonLaunch, setLessonLaunch] = useState<LessonLaunchRequest | null>(null);
  const [subjectNavigation, setSubjectNavigation] = useState<SubjectNavigationRequest | null>(null);
  const [watchedVideoKeys, setWatchedVideoKeys] = useState<string[]>([]);
  const lessonRequestId = useRef(0);
  const subjectRequestId = useRef(0);
  const { tgUser } = useTelegramWebApp();
  const queryClient = useQueryClient();

  const telegramId = tgUser?.id ? String(tgUser.id) : '';
  const telegramName = tgUser?.first_name ?? 'አበበ';
  const [guestProfile, setGuestProfile] = useState<ChildProfile | null>(null);
  const [profileOverride, setProfileOverride] = useState<ChildProfile | null>(null);
  const [guestProfileReady, setGuestProfileReady] = useState(false);
  const guestProfileKey = 'smart-kids-child-profile:guest';

  useEffect(() => {
    if (telegramId) {
      setGuestProfileReady(true);
      return;
    }
    try {
      const saved: unknown = JSON.parse(window.localStorage.getItem(guestProfileKey) ?? 'null');
      if (
        saved &&
        typeof saved === 'object' &&
        'name' in saved &&
        typeof saved.name === 'string' &&
        'grade' in saved &&
        typeof saved.grade === 'string'
      ) {
        setGuestProfile({ name: saved.name, grade: saved.grade });
      } else {
        setGuestProfile(null);
      }
    } catch {
      setGuestProfile(null);
    }
    setGuestProfileReady(true);
  }, [telegramId]);

  // Register/upsert user on load
  const registerUser = useRegisterUser({
    mutation: {
      onSuccess: () => {
        if (telegramId) {
          queryClient.invalidateQueries({ queryKey: getGetUserQueryKey(telegramId) });
        }
      },
    },
  });
  useEffect(() => {
    if (!telegramId || !telegramName) return;
    registerUser.mutate({ data: { telegramId, name: telegramName } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [telegramId]);

  // Fetch user subscription status (refreshes every 60s automatically)
  const { data: userRecord, isLoading: userLoading } = useGetUser(telegramId, {
    query: {
      enabled: !!telegramId,
      queryKey: getGetUserQueryKey(telegramId),
      refetchInterval: 60_000,
    },
  });

  const savedChildName = telegramId ? userRecord?.childName : guestProfile?.name;
  const savedGrade = telegramId ? userRecord?.grade : guestProfile?.grade;
  const studentName = profileOverride?.name ?? savedChildName ?? telegramName;
  const studentGrade = profileOverride?.grade ?? savedGrade ?? undefined;
  const shouldCollectProfile = telegramId
    ? !userLoading && !registerUser.isPending && (!savedChildName || !savedGrade) && !profileOverride
    : guestProfileReady && (!guestProfile?.name || !guestProfile?.grade);

  const saveChildProfile = useCallback(async (profile: ChildProfile) => {
    if (telegramId) {
      await registerUser.mutateAsync({
        data: {
          telegramId,
          name: telegramName,
          childName: profile.name,
          grade: profile.grade,
        },
      });
      setProfileOverride(profile);
      return;
    }

    setGuestProfile(profile);
    try {
      window.localStorage.setItem(guestProfileKey, JSON.stringify(profile));
    } catch {
      // Keep the profile available for this session if browser storage is disabled.
    }
  }, [registerUser, telegramId, telegramName]);

  const isPaid = userRecord?.subscriptionStatus === 'paid' && userRecord.isSubscriptionActive;
  const isTrial = userRecord?.subscriptionStatus === 'trial' && userRecord.isTrialActive;
  const trialExpired = Boolean(userRecord?.registrationDate && !isPaid && !isTrial);
  const isAdmin = userRecord?.isAdmin === true;
  const watchedStorageKey = `smart-kids-watched-videos:${telegramId || 'guest'}`;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(watchedStorageKey);
      const parsed: unknown = saved ? JSON.parse(saved) : [];
      setWatchedVideoKeys(Array.isArray(parsed) ? parsed.filter((key): key is string => typeof key === 'string') : []);
    } catch {
      setWatchedVideoKeys([]);
    }
  }, [watchedStorageKey]);

  const onVideoViewed = useCallback((key: string) => {
    setWatchedVideoKeys((current) => {
      if (current.includes(key)) return current;
      const next = [...current, key];
      try {
        window.localStorage.setItem(watchedStorageKey, JSON.stringify(next));
      } catch {
        // Progress still updates for this session when browser storage is unavailable.
      }
      return next;
    });
  }, [watchedStorageKey]);

  const openLesson = useCallback((target: LessonLaunchTarget) => {
    lessonRequestId.current += 1;
    setLessonLaunch({ ...target, requestId: lessonRequestId.current });
    setActiveTab('lessons');
  }, []);

  const openSubject = useCallback((subjectId: SubjectId) => {
    subjectRequestId.current += 1;
    setSubjectNavigation({ subjectId, requestId: subjectRequestId.current });
    setActiveTab('lessons');
  }, []);

  const onLessonLaunchHandled = useCallback(() => setLessonLaunch(null), []);
  const onSubjectNavigationHandled = useCallback(() => setSubjectNavigation(null), []);
  const openTodayLesson = useCallback(() => setShowTodayLesson(true), []);
  const closeTodayLesson = useCallback(() => setShowTodayLesson(false), []);

  const pageContent: Record<TabType, React.ReactNode> = {
    home: (
      <HomePage
        studentName={studentName}
        studentGrade={studentGrade}
        isPaid={isPaid}
        isTrial={isTrial}
        trialExpiryDate={userRecord?.trialExpiryDate}
        onNavigateTab={setActiveTab}
        onOpenSubject={openSubject}
        onOpenTodayLesson={openTodayLesson}
        watchedVideoKeys={watchedVideoKeys}
      />
    ),
    lessons: (
      <LessonsPage
        isPaid={isPaid}
        isTrial={isTrial}
        isTrialExpired={trialExpired}
        launchRequest={lessonLaunch}
        subjectNavigationRequest={subjectNavigation}
        watchedVideoKeys={watchedVideoKeys}
        onVideoViewed={onVideoViewed}
        onLaunchHandled={onLessonLaunchHandled}
        onSubjectNavigationHandled={onSubjectNavigationHandled}
      />
    ),
    worksheets: <WorksheetsPage />,
    games: <GamesPage />,
    payment: <PaymentPage telegramId={telegramId} studentName={studentName} />,
    admin: <AdminPage adminTelegramId={telegramId} />,
  };

  return (
    <div
      className="mobile-app-shell"
      style={{
        backgroundImage: `linear-gradient(rgba(246, 249, 255, 0.88), rgba(246, 249, 255, 0.94)), url(${launchArtwork})`,
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
      }}
    >
      <div className="mobile-content relative">
        <AnimatePresence mode="wait">
          {showTodayLesson ? (
            <motion.div
              key="today-lesson-player"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <TodayLessonPage onBack={closeTodayLesson} />
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {pageContent[activeTab]}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!showTodayLesson && <BottomNav activeTab={activeTab} onChange={setActiveTab} isAdmin={isAdmin} />}
      {shouldCollectProfile && (
        <ChildProfileModal onSave={saveChildProfile} isSaving={registerUser.isPending} />
      )}
    </div>
  );
}

function App() {
  const [showLaunchScreen, setShowLaunchScreen] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowLaunchScreen(false), 2200);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <MainContent />
        <Toaster />
        <AnimatePresence>
          {showLaunchScreen && (
            <motion.div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-white"
              role="status"
              aria-label="Smart Kids Academy is opening"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeInOut' }}
            >
              <motion.div
                className="absolute inset-0 bg-center bg-no-repeat bg-contain"
                style={{ backgroundImage: `url(${launchArtwork})` }}
                initial={{ scale: 0.96 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
              />
              <div className="absolute bottom-10 flex items-center gap-1.5" aria-hidden="true">
                {[0, 1, 2].map((dot) => (
                  <motion.span
                    key={dot}
                    className="h-2 w-2 rounded-full bg-blue-500"
                    animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      delay: dot * 0.14,
                      ease: 'easeInOut',
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
