import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Play, Star, Trophy, Flame, ChevronRight, Lock, X } from 'lucide-react';
import StoriesPage from './StoriesPage';
import { SUBJECT_VIDEO_TOTALS, type SubjectId } from './LessonsPage';

/* ── 3-D Pixar icon helper ──────────────────────────────────────── */
function Icon3D({
  emoji,
  from,
  to,
  shadow,
  rotate = 0,
}: {
  emoji: string;
  from: string;
  to: string;
  shadow: string;
  rotate?: number;
}) {
  return (
    <div
      className="w-16 h-16 rounded-[22px] flex items-center justify-center text-[30px] select-none relative shrink-0"
      style={{
        background: `linear-gradient(145deg, ${from}, ${to})`,
        boxShadow: `0 6px 0 ${shadow}, 0 10px 24px ${shadow}55`,
        transform: `translateY(-3px) rotate(${rotate}deg)`,
      }}
    >
      {emoji}
      {/* shine */}
      <div
        className="absolute top-[6px] left-[8px] w-6 h-3 rounded-full opacity-40"
        style={{ background: 'radial-gradient(ellipse, white 0%, transparent 80%)' }}
      />
    </div>
  );
}

/* ── Quick-action grid data ─────────────────────────────────────── */
const ACTIONS = [
  { label: 'ትምህርት',           emoji: '📚', from: '#60a5fa', to: '#2563eb', shadow: '#1d4ed8', rotate: -3 },
  { label: 'የልምምድ ጽሑፍ',       emoji: '📝', from: '#fde68a', to: '#f59e0b', shadow: '#d97706', rotate:  2 },
  { label: 'የምስክር ወረቀት',      emoji: '🏆', from: '#fcd34d', to: '#f59e0b', shadow: '#b45309', rotate: -2, premiumOnly: true },
  { label: 'ተረትና መዝሙር',       emoji: '🎵', from: '#f9a8d4', to: '#ec4899', shadow: '#be185d', rotate:  3 },
  { label: 'ጨዋታ',             emoji: '🎮', from: '#86efac', to: '#22c55e', shadow: '#15803d', rotate: -2 },
  { label: 'የቀጥታ ስርጭት',       emoji: '📡', from: '#67e8f9', to: '#06b6d4', shadow: '#0e7490', rotate:  2, premiumOnly: true },
];

/* ── Subject data ───────────────────────────────────────────────── */
const SUBJECTS = [
  { id: 'amharic' as SubjectId, label: 'አማርኛ', emoji: '🔤', from: '#fca5a5', to: '#ef4444', shadow: '#b91c1c', barFrom: '#f97316', barTo: '#ef4444' },
  { id: 'maths' as SubjectId, label: 'Maths', emoji: '➕', from: '#c4b5fd', to: '#8b5cf6', shadow: '#6d28d9', barFrom: '#8b5cf6', barTo: '#7c3aed' },
  { id: 'hisab' as SubjectId, label: 'ሒሳብ', emoji: '🔢', from: '#93c5fd', to: '#3b82f6', shadow: '#1d4ed8', barFrom: '#3b82f6', barTo: '#2563eb' },
  { id: 'english' as SubjectId, label: 'English', emoji: '🔠', from: '#f9a8d4', to: '#ec4899', shadow: '#be185d', barFrom: '#ec4899', barTo: '#db2777' },
  { id: 'science' as SubjectId, label: 'አጠቃላይ ሳይንስ', emoji: '🔬', from: '#86efac', to: '#22c55e', shadow: '#15803d', barFrom: '#22c55e', barTo: '#16a34a' },
];

interface HomePageProps {
  studentName?: string;
  studentGrade?: string;
  isPaid?: boolean;
  isTrial?: boolean;
  trialExpiryDate?: string | null;
  onNavigateTab?: (tab: 'lessons' | 'worksheets' | 'games') => void;
  onOpenSubject?: (subjectId: SubjectId) => void;
  onOpenTodayLesson?: () => void;
  watchedVideoKeys?: string[];
}

export default function HomePage({
  studentName = 'አበበ',
  studentGrade,
  isPaid = false,
  isTrial = false,
  trialExpiryDate,
  onNavigateTab,
  onOpenSubject,
  onOpenTodayLesson,
  watchedVideoKeys = [],
}: HomePageProps) {
  const initial = studentName.charAt(0).toUpperCase();
  const [trialDaysRemaining, setTrialDaysRemaining] = useState(0);
  const [lockedAction, setLockedAction] = useState<string | null>(null);
  const [showStories, setShowStories] = useState(false);

  const todayLessonKey = 'amharic::mother-letters::1';
  const todayLessonProgress = watchedVideoKeys.includes(todayLessonKey) ? 100 : 0;

  useEffect(() => {
    if (!isTrial || !trialExpiryDate) {
      setTrialDaysRemaining(0);
      return;
    }

    const updateCountdown = () => {
      const remaining = new Date(trialExpiryDate).getTime() - Date.now();
      setTrialDaysRemaining(Math.max(0, Math.ceil(remaining / (24 * 60 * 60 * 1000))));
    };

    updateCountdown();
    const timer = window.setInterval(updateCountdown, 60_000);
    return () => window.clearInterval(timer);
  }, [isTrial, trialExpiryDate]);

  return (
    <div className="min-h-full p-5 pb-28 flex flex-col gap-6">

      {/* ── Header ────────────────────────────────────────────────── */}
      <motion.div
        className="flex items-center justify-between pt-4"
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="font-display text-[28px] font-bold text-slate-800 leading-tight">
            ሰላም፣ {studentName}! 👋
          </h1>
          <p className="text-slate-500 font-sans font-medium text-sm mt-0.5">
            {studentGrade ? `${studentGrade} · ` : ''}ዛሬ ምን መማር ትፈልጋለህ?
          </p>
        </div>
        <div className="relative">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center border-4 border-white font-display font-bold text-xl text-yellow-900"
            style={{
              background: 'linear-gradient(145deg, #fde68a, #f59e0b)',
              boxShadow: '0 4px 0 #d97706, 0 8px 20px #f59e0b55',
            }}
          >
            {initial}
          </div>
          <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 shadow-sm">
            <div className="bg-primary w-5 h-5 rounded-full flex items-center justify-center">
              <Star size={11} className="text-white fill-white" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Stats row ─────────────────────────────────────────────── */}
      <motion.div
        className="flex gap-2.5"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.05 }}
      >
        {[
          { icon: '⭐', val: '15', sub: 'ኮከቦች',      from: '#fde68a', to: '#f59e0b' },
          { icon: '🏆', val: 'ደ.1', sub: 'ደረጃ',      from: '#c4b5fd', to: '#8b5cf6' },
          { icon: '🔥', val: '7',   sub: 'ቀናት ተ/ዩ',  from: '#fca5a5', to: '#ef4444' },
        ].map(({ icon, val, sub, from, to }) => (
          <div key={sub} className="flex-1 bg-white rounded-[18px] p-3 shadow-sm border border-slate-100 flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-[11px] flex items-center justify-center text-lg shrink-0"
              style={{ background: `linear-gradient(145deg, ${from}, ${to})` }}
            >
              {icon}
            </div>
            <div>
              <p className="font-display font-bold text-slate-800 text-base leading-none">{val}</p>
              <p className="text-[10px] font-sans text-slate-400 font-semibold mt-0.5">{sub}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* ── Trial banner ───────────────────────────────────────────── */}
      {isTrial && trialDaysRemaining > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-[22px] p-4 flex items-center gap-3 border border-yellow-200"
          style={{
            background: 'linear-gradient(135deg, #fffbeb, #fef3c7)',
            boxShadow: '0 4px 0 #fcd34d, 0 8px 18px #f59e0b22',
          }}
        >
          <div
            className="w-12 h-12 rounded-[16px] flex items-center justify-center text-2xl shrink-0"
            style={{
              background: 'linear-gradient(145deg, #fde68a, #f59e0b)',
              boxShadow: '0 4px 0 #d97706',
            }}
          >
            ⏳
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold text-amber-900 text-sm leading-tight">
              የነፃ መሞከሪያ ጊዜዎ ላይ ነዎት።
            </p>
            <p className="font-sans text-xs font-semibold text-amber-700 mt-1">
              ከ{trialDaysRemaining} ቀን በኋላ ያበቃል።
            </p>
          </div>
          <span className="font-display font-bold text-lg text-amber-700 shrink-0">
            {trialDaysRemaining}d
          </span>
        </motion.div>
      )}

      {/* ── TODAY'S LEARNING ──────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="font-display font-bold text-xl text-slate-800">የዛሬው ትምህርት 📅</h3>
          <span className="text-xs font-sans font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">አዲስ</span>
        </div>
        <motion.div
          className="rounded-[28px] overflow-hidden relative"
          style={{
            background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 40%, #0ea5e9 100%)',
            boxShadow: '0 8px 0 #1e40af, 0 14px 30px #2563eb55',
          }}
        >
          {/* decorative blobs */}
          <div className="absolute top-[-20px] right-[-20px] w-32 h-32 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="absolute bottom-[-20px] left-[20px] w-24 h-24 rounded-full bg-sky-400/20 blur-xl pointer-events-none" />

          <div className="relative z-10 p-5 flex items-center gap-4">
            {/* Big 3D subject icon */}
            <div
              className="w-20 h-20 rounded-[22px] flex items-center justify-center text-4xl shrink-0"
              style={{
                background: 'linear-gradient(145deg, #fde68a, #f59e0b)',
                boxShadow: '0 5px 0 #d97706, 0 10px 20px #f59e0b66',
                transform: 'rotate(-5deg)',
              }}
            >
              📚
            </div>

            <div className="flex-1 text-white">
              <p className="font-sans text-xs font-bold uppercase tracking-wider opacity-70 mb-1">
                አማርኛ • እናቲቱ ፊደላት
              </p>
              <h4 className="font-display font-bold text-xl leading-tight mb-1">
                ሀ ሁ ሂ ሃ ሄ ህ ሆ
              </h4>
              <div className="flex items-center gap-2 mb-3">
                <div className="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-white"
                    animate={{ width: `${todayLessonProgress}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <span className="text-xs font-bold opacity-80">{todayLessonProgress}%</span>
              </div>
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={onOpenTodayLesson}
                type="button"
                aria-label="Open today's lesson"
                data-testid="button-open-today-lesson"
                className="flex items-center gap-2 bg-white text-primary font-display font-bold text-sm px-4 py-2.5 rounded-full shadow-lg"
              >
                <Play size={14} className="fill-primary" />
                ትምህርቱን ክፈት
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* ── 3×2 Quick Action Grid ─────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <h3 className="font-display font-bold text-xl text-slate-800 mb-4 px-1">ፈጣን ድርጊቶች</h3>
        <div className="grid grid-cols-3 gap-3">
          {ACTIONS.map(({ label, emoji, from, to, shadow, rotate, premiumOnly }, i) => (
            <motion.button
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 + i * 0.05, type: 'spring', stiffness: 300 }}
              whileTap={{ scale: 0.93, y: 0 }}
              onClick={() => {
                if (premiumOnly && !isPaid) setLockedAction(label);
                else if (label === 'ትምህርት') onNavigateTab?.('lessons');
                else if (label === 'የልምምድ ጽሑፍ') onNavigateTab?.('worksheets');
                else if (label === 'ተረትና መዝሙር') setShowStories(true);
                else if (label === 'ጨዋታ') onNavigateTab?.('games');
              }}
              className={`bg-white rounded-[22px] p-4 flex flex-col items-center gap-3 shadow-sm border border-slate-100 active:shadow-none transition-shadow ${premiumOnly && !isPaid ? 'opacity-75' : ''}`}
            >
              <div className="relative">
                <div
                  className="w-14 h-14 rounded-[18px] flex items-center justify-center text-[28px] relative"
                style={{
                  background: `linear-gradient(145deg, ${from}, ${to})`,
                  boxShadow: `0 5px 0 ${shadow}, 0 9px 18px ${shadow}55`,
                  transform: `translateY(-2px) rotate(${rotate}deg)`,
                }}
                >
                  {emoji}
                  <div
                    className="absolute top-[5px] left-[7px] w-5 h-2.5 rounded-full opacity-35"
                    style={{ background: 'radial-gradient(ellipse, white 0%, transparent 80%)' }}
                  />
                </div>
                {premiumOnly && !isPaid && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-700 border-2 border-white flex items-center justify-center">
                    <Lock size={11} className="text-white" />
                  </div>
                )}
              </div>
              <span className="font-display font-bold text-[11px] text-slate-700 text-center leading-tight">
                {label}
              </span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* ── Subjects ──────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex items-center justify-between mb-4 px-1">
          <h3 className="font-display font-bold text-xl text-slate-800">የትምህርት ዓይነቶች</h3>
          <button onClick={() => onNavigateTab?.('lessons')} className="text-xs font-sans font-bold text-primary flex items-center gap-1">
            ሁሉም <ChevronRight size={13} />
          </button>
        </div>
        <div className="flex flex-col gap-3">
          {SUBJECTS.map(({ id, label, emoji, from, to, shadow, barFrom, barTo }, i) => {
            const viewedCount = watchedVideoKeys.filter((key) => key.startsWith(`${id}::`)).length;
            const totalCount = SUBJECT_VIDEO_TOTALS[id];
            const pct = totalCount > 0 ? Math.min(100, Math.round((viewedCount / totalCount) * 100)) : 0;
            return (
            <motion.button
              key={label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.33 + i * 0.07, type: 'spring', stiffness: 280 }}
              onClick={() => onOpenSubject?.(id)}
              aria-label={`${label} ትምህርቶችን ክፈት`}
              className="w-full text-left bg-white rounded-[22px] p-4 shadow-sm border border-slate-100 flex items-center gap-4"
            >
              {/* 3-D subject icon */}
              <div
                className="w-14 h-14 rounded-[18px] flex items-center justify-center text-[26px] relative shrink-0"
                style={{
                  background: `linear-gradient(145deg, ${from}, ${to})`,
                  boxShadow: `0 5px 0 ${shadow}, 0 9px 16px ${shadow}44`,
                  transform: 'translateY(-2px)',
                }}
              >
                {emoji}
                <div
                  className="absolute top-[5px] left-[7px] w-5 h-2.5 rounded-full opacity-35"
                  style={{ background: 'radial-gradient(ellipse, white 0%, transparent 80%)' }}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-display font-bold text-slate-800 text-base">{label}</h4>
                  <span className="font-sans font-bold text-sm text-slate-500">{pct}%</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 1.2, delay: 0.5 + i * 0.1, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${barFrom}, ${barTo})` }}
                  />
                </div>
                <p className="mt-1 text-right font-sans text-[10px] font-semibold text-slate-400">{viewedCount}/{totalCount} ቪዲዮዎች ታይተዋል</p>
              </div>
            </motion.button>
          )})}
        </div>
      </motion.div>

      {/* ── Achievements row ──────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <h3 className="font-display font-bold text-xl text-slate-800 mb-4 px-1">ሽልማቶቼ 🎖️</h3>
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 snap-x">
          {[
            { title: 'የመጀሪያ ቃል', emoji: '✅', from: '#86efac', to: '#22c55e', shadow: '#15803d' },
            { title: 'ሂሳብ ቸር',   emoji: '🏆', from: '#fde68a', to: '#f59e0b', shadow: '#d97706' },
            { title: 'ፈጣን አንባቢ', emoji: '⭐', from: '#c4b5fd', to: '#8b5cf6', shadow: '#6d28d9' },
          ].map(({ title, emoji, from, to, shadow }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.55 + i * 0.08 }}
              className="bg-white rounded-[20px] p-4 shadow-sm border border-slate-100 flex flex-col items-center min-w-[100px] snap-center shrink-0 gap-3"
            >
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                style={{
                  background: `linear-gradient(145deg, ${from}, ${to})`,
                  boxShadow: `0 4px 0 ${shadow}, 0 7px 16px ${shadow}44`,
                }}
              >
                {emoji}
              </div>
              <span className="font-sans font-bold text-xs text-slate-600 text-center leading-tight">{title}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ── Premium-only feature notice ───────────────────────────── */}
      {lockedAction && (
        <motion.div
          className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setLockedAction(null)}
        >
          <motion.div
            className="bg-white w-full max-w-[430px] rounded-t-[30px] p-7 pb-10 text-center"
            initial={{ y: 240 }}
            animate={{ y: 0 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex justify-end">
              <button onClick={() => setLockedAction(null)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                <X size={16} className="text-slate-500" />
              </button>
            </div>
            <div
              className="w-16 h-16 mx-auto mb-4 rounded-[20px] flex items-center justify-center"
              style={{ background: 'linear-gradient(145deg, #fde68a, #f59e0b)', boxShadow: '0 5px 0 #d97706' }}
            >
              <Lock size={28} className="text-white" />
            </div>
            <h2 className="font-display font-bold text-xl text-slate-800 mb-2">{lockedAction}</h2>
            <p className="font-sans text-sm text-slate-500 leading-relaxed">
              ይህ አገልግሎት ለPremium/Paid አባላት ብቻ ነው።
            </p>
          </motion.div>
        </motion.div>
      )}

      <AnimatePresence>
        {showStories && <StoriesPage onClose={() => setShowStories(false)} />}
      </AnimatePresence>

    </div>
  );
}
