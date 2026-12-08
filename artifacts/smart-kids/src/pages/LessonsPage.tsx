import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Play, Lock, Crown, ChevronRight, X } from 'lucide-react';

export type SubjectId = 'amharic' | 'hisab' | 'maths' | 'english' | 'science';

export interface LessonLaunchTarget {
  subjectId: SubjectId;
  subcategoryId: string;
  videoId: number;
}

export interface LessonLaunchRequest extends LessonLaunchTarget {
  requestId: number;
}

export interface SubjectNavigationRequest {
  subjectId: SubjectId;
  requestId: number;
}

interface Video {
  id: number;
  title: string;
  subtitle: string;
  duration: string;
  thumb: string;
  free: boolean;
  videoUrl?: string;
}

interface Subcategory {
  id: string;
  label: string;
  description: string;
  icon: string;
  from: string;
  to: string;
  shadow: string;
  rotate: number;
  videos: Video[];
}

interface Subject {
  id: SubjectId;
  label: string;
  sublabel: string;
  icon: string;
  from: string;
  to: string;
  shadow: string;
  rotate: number;
  subcategories: Subcategory[];
}

const video = (
  id: number,
  title: string,
  subtitle: string,
  duration: string,
  thumb: string,
  free = false,
): Video => ({ id, title, subtitle, duration, thumb, free });

const SUBJECTS: Subject[] = [
  {
    id: 'amharic',
    label: 'አማርኛ',
    sublabel: 'የአማርኛ ትምህርት',
    icon: 'ሀ',
    from: '#fca5a5',
    to: '#ef4444',
    shadow: '#b91c1c',
    rotate: -4,
    subcategories: [
      {
        id: 'mother-letters',
        label: 'እናቲቱ ፊደላት',
        description: 'የፊደላት መሠረት',
        icon: 'ሀ',
        from: '#fda4af',
        to: '#e11d48',
        shadow: '#9f1239',
        rotate: -4,
        videos: [
          video(1, 'ሀ ሁ ሂ ሃ ሄ ህ ሆ', 'እናቲቱ ፊደላት · ክፍል 1', '5:20', '🔤', true),
          video(2, 'ለ ሉ ሊ ላ ሌ ል ሎ', 'እናቲቱ ፊደላት · ክፍል 2', '5:10', '📝', true),
          video(3, 'ሐ ሑ ሒ ሓ ሔ ሕ ሖ', 'እናቲቱ ፊደላት · ክፍል 3', '6:00', '✏️'),
          video(4, 'መ ሙ ሚ ማ ሜ ም ሞ', 'እናቲቱ ፊደላት · ክፍል 4', '6:15', '📚'),
        ],
      },
      {
        id: 'one-leg',
        label: 'ባለ አንድ እግር',
        description: 'በምስል እና በድምፅ ተማር',
        icon: 'ሰ',
        from: '#fdba74',
        to: '#f97316',
        shadow: '#c2410c',
        rotate: 3,
        videos: [
          video(1, 'ሰ ሱ ሲ ሳ ሴ ስ ሶ', 'ባለ አንድ እግር · ክፍል 1', '5:50', '🖊️', true),
          video(2, 'ረ ሩ ሪ ራ ሬ ር ሮ', 'ባለ አንድ እግር · ክፍል 2', '5:30', '📖', true),
          video(3, 'ቀ ቁ ቂ ቃ ቄ ቅ ቆ', 'ባለ አንድ እግር · ክፍል 3', '5:20', '🎓'),
        ],
      },
      {
        id: 'two-leg',
        label: 'ባለ ሁለት እግር',
        description: 'ቃላትን በቀላሉ አንብብ',
        icon: 'በ',
        from: '#fde68a',
        to: '#f59e0b',
        shadow: '#b45309',
        rotate: -3,
        videos: [
          video(1, 'በ ቡ ቢ ባ ቤ ብ ቦ', 'ባለ ሁለት እግር · ክፍል 1', '6:05', '🔡'),
          video(2, 'ተ ቱ ቲ ታ ቴ ት ቶ', 'ባለ ሁለት እግር · ክፍል 2', '5:45', '🌈'),
          video(3, 'ነ ኑ ኒ ና ኔ ን ኖ', 'ባለ ሁለት እግር · ክፍል 3', '5:35', '🧩'),
        ],
      },
      {
        id: 'three-leg',
        label: 'ባለ ሦስት እግር',
        description: 'ፊደላትን በጨዋታ ልምምድ',
        icon: 'ገ',
        from: '#c4b5fd',
        to: '#8b5cf6',
        shadow: '#6d28d9',
        rotate: 4,
        videos: [
          video(1, 'ገ ጉ ጊ ጋ ጌ ግ ጎ', 'ባለ ሦስት እግር · ክፍል 1', '5:55', '🎨'),
          video(2, 'ደ ዱ ዲ ዳ ዴ ድ ዶ', 'ባለ ሦስት እግር · ክፍል 2', '6:10', '🪁'),
          video(3, 'ዘ ዙ ዚ ዛ ዜ ዝ ዞ', 'ባለ ሦስት እግር · ክፍል 3', '5:40', '⭐'),
        ],
      },
      {
        id: 'no-leg',
        label: 'እግር አልባ',
        description: 'ማንበብና መጻፍ እንለማመድ',
        icon: 'አ',
        from: '#93c5fd',
        to: '#2563eb',
        shadow: '#1d4ed8',
        rotate: -2,
        videos: [
          video(1, 'አ ኡ ኢ ኣ ኤ እ ኦ', 'እግር አልባ · ክፍል 1', '5:25', '📜'),
          video(2, 'ፊደላትን በቃላት ውስጥ', 'እግር አልባ · ክፍል 2', '6:20', '📋'),
          video(3, 'ቀላል ቃላትን እናንብብ', 'እግር አልባ · ክፍል 3', '6:00', '📚'),
        ],
      },
    ],
  },
  {
    id: 'hisab',
    label: 'ሒሳብ',
    sublabel: 'ቁጥሮች በአማርኛ',
    icon: '፩',
    from: '#c4b5fd',
    to: '#8b5cf6',
    shadow: '#6d28d9',
    rotate: -3,
    subcategories: [
      {
        id: 'hisab-numbers',
        label: 'ቁጥሮች 1-30',
        description: 'ቁጥሮችን በደስታ ተማር',
        icon: '፩',
        from: '#c4b5fd',
        to: '#7c3aed',
        shadow: '#5b21b6',
        rotate: -3,
        videos: [
          video(1, 'ቁጥሮች 1 – 10', 'ቁጥሮች 1-30 · ክፍል 1', '6:00', '🔟', true),
          video(2, 'ቁጥሮች 11 – 20', 'ቁጥሮች 1-30 · ክፍል 2', '6:20', '🔢', true),
          video(3, 'ቁጥሮች 21 – 30', 'ቁጥሮች 1-30 · ክፍል 3', '6:30', '🧮'),
          video(4, 'መደመር እና መቀነስ', 'ቁጥሮች 1-30 · ክፍል 4', '6:45', '➕'),
          video(5, 'ቁጥሮችን እንቆጥር', 'ቁጥሮች 1-30 · ክፍል 5', '5:50', '🍎'),
        ],
      },
    ],
  },
  {
    id: 'maths',
    label: 'Maths',
    sublabel: 'English mathematics',
    icon: '＋',
    from: '#93c5fd',
    to: '#3b82f6',
    shadow: '#1d4ed8',
    rotate: 3,
    subcategories: [
      {
        id: 'maths-numbers',
        label: 'Numbers 1-30',
        description: 'Count, add and have fun',
        icon: '123',
        from: '#93c5fd',
        to: '#2563eb',
        shadow: '#1d4ed8',
        rotate: 3,
        videos: [
          video(1, 'Numbers 1 – 10', 'Numbers 1-30 · Part 1', '6:30', '🔢', true),
          video(2, 'Numbers 11 – 20', 'Numbers 1-30 · Part 2', '6:40', '🔟', true),
          video(3, 'Numbers 21 – 30', 'Numbers 1-30 · Part 3', '6:35', '🎲'),
          video(4, 'Counting and Number Games', 'Numbers 1-30 · Part 4', '7:00', '🧮'),
          video(5, 'Simple Addition', 'Numbers 1-30 · Part 5', '7:10', '➕'),
        ],
      },
    ],
  },
  {
    id: 'english',
    label: 'English',
    sublabel: 'Letters and phonics',
    icon: 'A',
    from: '#f9a8d4',
    to: '#ec4899',
    shadow: '#be185d',
    rotate: -3,
    subcategories: [
      {
        id: 'az-phonics',
        label: 'A-Z Phonics',
        description: 'Sounds, letters and first words',
        icon: 'ABC',
        from: '#f9a8d4',
        to: '#db2777',
        shadow: '#9d174d',
        rotate: -3,
        videos: [
          video(1, 'A – F Phonics', 'A-Z Phonics · Part 1', '6:10', '🔤', true),
          video(2, 'G – L Phonics', 'A-Z Phonics · Part 2', '6:15', '🅰️', true),
          video(3, 'M – R Phonics', 'A-Z Phonics · Part 3', '6:25', '📝'),
          video(4, 'S – Z Phonics', 'A-Z Phonics · Part 4', '6:30', '🎵'),
          video(5, 'First English Words', 'A-Z Phonics · Part 5', '7:00', '📚'),
        ],
      },
    ],
  },
  {
    id: 'science',
    label: 'አጠቃላይ ሳይንስ',
    sublabel: 'General Science',
    icon: '🔬',
    from: '#86efac',
    to: '#22c55e',
    shadow: '#15803d',
    rotate: 4,
    subcategories: [
      {
        id: 'body-parts',
        label: 'Body Parts',
        description: 'Discover your amazing body',
        icon: '🧍',
        from: '#fda4af',
        to: '#f43f5e',
        shadow: '#be123c',
        rotate: -3,
        videos: [video(1, 'My Body Parts', 'Body Parts · Part 1', '6:20', '🧍', true), video(2, 'Head, Hands and Feet', 'Body Parts · Part 2', '6:00', '👋', true)],
      },
      {
        id: 'sense-organs',
        label: 'Sense Organs',
        description: 'See, hear, smell, taste and touch',
        icon: '👀',
        from: '#fde68a',
        to: '#f59e0b',
        shadow: '#b45309',
        rotate: 3,
        videos: [video(1, 'Our Five Senses', 'Sense Organs · Part 1', '6:40', '👀', true), video(2, 'How Our Senses Help Us', 'Sense Organs · Part 2', '6:25', '👂')],
      },
      {
        id: 'fruits-vegetables',
        label: 'Fruits & Vegetables',
        description: 'Healthy foods for growing kids',
        icon: '🍎',
        from: '#fca5a5',
        to: '#ef4444',
        shadow: '#b91c1c',
        rotate: -4,
        videos: [video(1, 'Fruits We Love', 'Fruits & Vegetables · Part 1', '6:15', '🍎'), video(2, 'Colourful Vegetables', 'Fruits & Vegetables · Part 2', '6:05', '🥕')],
      },
      {
        id: 'clothes',
        label: 'Clothes',
        description: 'What do we wear?',
        icon: '👕',
        from: '#93c5fd',
        to: '#3b82f6',
        shadow: '#1d4ed8',
        rotate: 2,
        videos: [video(1, 'Clothes for Every Day', 'Clothes · Part 1', '6:10', '👕'), video(2, 'Clothes for Every Season', 'Clothes · Part 2', '6:20', '🧥')],
      },
      {
        id: 'school-house-materials',
        label: 'School & House Materials',
        description: 'Things we use every day',
        icon: '🏠',
        from: '#c4b5fd',
        to: '#8b5cf6',
        shadow: '#6d28d9',
        rotate: -2,
        videos: [video(1, 'School Materials', 'School & House Materials · Part 1', '6:30', '✏️'), video(2, 'House Materials', 'School & House Materials · Part 2', '6:35', '🏠')],
      },
      {
        id: 'colours',
        label: 'Colours',
        description: 'Red, blue, yellow and more',
        icon: '🎨',
        from: '#f9a8d4',
        to: '#ec4899',
        shadow: '#be185d',
        rotate: 4,
        videos: [video(1, 'Primary Colours', 'Colours · Part 1', '5:55', '🎨'), video(2, 'Colours Around Us', 'Colours · Part 2', '6:00', '🌈')],
      },
      {
        id: 'animals',
        label: 'Domestic & Wild Animals',
        description: 'Meet animals near and far',
        icon: '🦁',
        from: '#fdba74',
        to: '#ea580c',
        shadow: '#9a3412',
        rotate: -3,
        videos: [video(1, 'Domestic Animals', 'Domestic & Wild Animals · Part 1', '6:45', '🐄'), video(2, 'Wild Animals', 'Domestic & Wild Animals · Part 2', '7:00', '🦁')],
      },
      {
        id: 'shapes',
        label: 'Shapes',
        description: 'Circles, squares and triangles',
        icon: '🔺',
        from: '#86efac',
        to: '#16a34a',
        shadow: '#15803d',
        rotate: 3,
        videos: [video(1, 'Basic Shapes', 'Shapes · Part 1', '6:10', '🔺'), video(2, 'Shapes Around Us', 'Shapes · Part 2', '6:20', '🔵')],
      },
    ],
  },
];

export const SUBJECT_VIDEO_TOTALS = Object.fromEntries(
  SUBJECTS.map((subject) => [
    subject.id,
    subject.subcategories.reduce((sum, category) => sum + category.videos.length, 0),
  ]),
) as Record<SubjectId, number>;

export const getLessonVideoKey = ({ subjectId, subcategoryId, videoId }: LessonLaunchTarget) =>
  `${subjectId}::${subcategoryId}::${videoId}`;

function Icon3D({
  children,
  from,
  to,
  shadow,
  size = 72,
  fontSize = 32,
  rotate = 0,
}: {
  children: React.ReactNode;
  from: string;
  to: string;
  shadow: string;
  size?: number;
  fontSize?: number;
  rotate?: number;
}) {
  return (
    <div
      className="relative flex items-center justify-center shrink-0 select-none"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
        background: `linear-gradient(145deg, ${from}, ${to})`,
        boxShadow: `0 ${Math.round(size * 0.08)}px 0 ${shadow}, 0 ${Math.round(size * 0.14)}px ${Math.round(size * 0.28)}px ${shadow}55`,
        transform: `translateY(-3px) rotate(${rotate}deg)`,
        fontSize,
        fontWeight: 800,
        color: 'white',
        fontFamily: "'Baloo 2', sans-serif",
        lineHeight: 1,
      }}
    >
      {children}
      <div
        className="absolute pointer-events-none rounded-full opacity-40"
        style={{
          width: Math.round(size * 0.45),
          height: Math.round(size * 0.22),
          top: Math.round(size * 0.1),
          left: Math.round(size * 0.13),
          background: 'radial-gradient(ellipse, white 0%, transparent 80%)',
        }}
      />
    </div>
  );
}

function BackButton({ label, onClick, color = '#64748b' }: { label: string; onClick: () => void; color?: string }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2 font-display font-bold text-base" style={{ color }}>
      <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: `${color}18` }}>
        <ArrowLeft size={18} style={{ color }} strokeWidth={2.5} />
      </div>
      {label}
    </button>
  );
}

function SubjectCard({ subject, onClick, index }: { subject: Subject; onClick: () => void; index: number }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 + index * 0.06, type: 'spring', stiffness: 280, damping: 24 }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className="w-full text-left rounded-[28px] overflow-hidden shadow-md active:shadow-sm transition-shadow"
      style={{ background: `linear-gradient(135deg, ${subject.from}33 0%, white 60%)`, border: `1.5px solid ${subject.from}66` }}
    >
      <div className="p-5 flex items-center gap-4">
        <Icon3D from={subject.from} to={subject.to} shadow={subject.shadow} rotate={subject.rotate} size={68} fontSize={subject.id === 'science' ? 29 : 31}>
          {subject.icon}
        </Icon3D>
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-bold text-slate-800 text-xl leading-tight">{subject.label}</h3>
          <p className="font-sans text-sm font-semibold text-slate-500 mt-0.5">{subject.sublabel}</p>
          <div className="mt-2 flex items-center gap-2">
            <span className="font-sans font-bold text-xs px-2.5 py-1 rounded-full" style={{ background: `${subject.to}22`, color: subject.to }}>
              {subject.subcategories.length} ክፍሎች
            </span>
            <span className="font-sans font-bold text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">2 ነፃ</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: `${subject.to}18` }}>
          <ChevronRight size={18} style={{ color: subject.to }} strokeWidth={2.5} />
        </div>
      </div>
    </motion.button>
  );
}

function SubcategoryCard({ category, onClick, index }: { category: Subcategory; onClick: () => void; index: number }) {
  const freeCount = category.videos.filter((item) => item.free).length;
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.04 + index * 0.05, type: 'spring', stiffness: 280, damping: 24 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="w-full text-left rounded-[24px] p-4 bg-white shadow-sm border border-slate-100 flex flex-col gap-3"
    >
      <div className="flex items-start justify-between gap-2">
        <Icon3D from={category.from} to={category.to} shadow={category.shadow} size={54} fontSize={category.icon.length > 2 ? 17 : 25} rotate={category.rotate}>
          {category.icon}
        </Icon3D>
        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: `${category.to}18` }}>
          <ChevronRight size={16} style={{ color: category.to }} />
        </div>
      </div>
      <div>
        <h3 className="font-display font-bold text-slate-800 text-[15px] leading-tight">{category.label}</h3>
        <p className="font-sans text-[11px] font-semibold text-slate-400 mt-1 leading-snug">{category.description}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-sans font-bold text-[10px] px-2 py-1 rounded-full" style={{ background: `${category.to}18`, color: category.to }}>
          {category.videos.length} ቪዲዮ
        </span>
        {freeCount > 0 && <span className="font-sans font-bold text-[10px] px-2 py-1 rounded-full text-emerald-600 bg-emerald-50">{freeCount} ነፃ</span>}
      </div>
    </motion.button>
  );
}

function VideoRow({
  video: lesson,
  subject,
  isPaid,
  isTrial,
  index,
  onLock,
  onPlay,
  isWatched,
}: {
  video: Video;
  subject: Subject;
  isPaid: boolean;
  isTrial: boolean;
  index: number;
  onLock: () => void;
  onPlay: () => void;
  isWatched: boolean;
}) {
  const unlocked = lesson.free || isPaid || isTrial;

  return (
    <motion.button
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.05 + index * 0.05, type: 'spring', stiffness: 300, damping: 26 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => { if (!unlocked) onLock(); else onPlay(); }}
      className={`w-full text-left rounded-[22px] flex items-center gap-4 p-3 border transition-colors ${unlocked ? 'bg-white border-slate-100 shadow-sm hover:border-slate-200' : 'bg-slate-50 border-slate-100'}`}
    >
      <div
        className="w-[72px] h-[54px] rounded-[14px] flex items-center justify-center text-3xl shrink-0 relative overflow-hidden"
        style={{ background: unlocked ? `linear-gradient(145deg, ${subject.from}, ${subject.to})` : 'linear-gradient(145deg, #e2e8f0, #cbd5e1)' }}
      >
        <span className={unlocked ? '' : 'opacity-40'}>{lesson.thumb}</span>
        <div className="absolute inset-0 opacity-20" style={{ background: 'linear-gradient(135deg, white 0%, transparent 60%)' }} />
        {unlocked && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/20">
            <div className="w-7 h-7 bg-white rounded-full flex items-center justify-center">
              <Play size={12} className="fill-slate-800 text-slate-800 ml-0.5" />
            </div>
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`font-display font-bold text-base leading-tight truncate ${unlocked ? 'text-slate-800' : 'text-slate-400'}`}>{lesson.title}</p>
        <p className="text-xs font-sans text-slate-400 mt-0.5 font-semibold">{lesson.subtitle} · {lesson.duration}</p>
        {lesson.free && !isTrial && !isPaid && <span className="inline-block mt-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">ነፃ</span>}
        {isWatched && <span className="inline-block mt-1 ml-1 text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">✓ ታይቷል</span>}
      </div>
      {unlocked ? (
        <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0" style={{ background: `linear-gradient(145deg, ${subject.from}, ${subject.to})`, boxShadow: `0 4px 0 ${subject.shadow}88` }}>
          <Play size={16} className="text-white fill-white ml-0.5" />
        </div>
      ) : (
        <div className="w-11 h-11 rounded-full bg-slate-200 flex items-center justify-center shrink-0"><Lock size={16} className="text-slate-400" /></div>
      )}
    </motion.button>
  );
}

function LessonViewer({
  lesson,
  subject,
  category,
  onClose,
  onVideoEnded,
}: {
  lesson: Video;
  subject: Subject;
  category: Subcategory;
  onClose: () => void;
  onVideoEnded: () => void;
}) {
  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/55 p-0 sm:items-center sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.section
        className="flex max-h-[92dvh] w-full max-w-[430px] flex-col overflow-y-auto rounded-t-[30px] bg-[#f7f9ff] p-5 pb-8 shadow-2xl sm:rounded-[30px]"
        initial={{ y: 36 }}
        animate={{ y: 0 }}
        exit={{ y: 36 }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-sans text-xs font-bold text-slate-400">{subject.label} · {category.label}</p>
            <h2 className="font-display text-xl font-bold text-slate-800">{lesson.title}</h2>
          </div>
          <button onClick={onClose} aria-label="Close lesson" className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm">
            <X size={18} />
          </button>
        </div>

        {lesson.videoUrl ? (
          <video
            className="aspect-video w-full rounded-[22px] bg-black"
            src={lesson.videoUrl}
            controls
            autoPlay
            playsInline
            onEnded={() => {
              onVideoEnded();
              onClose();
            }}
          />
        ) : (
          <div
            className="relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-[22px] text-center text-white"
            style={{ background: `linear-gradient(145deg, ${subject.from}, ${subject.to})` }}
          >
            <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/15 blur-2xl" />
            <span className="relative z-10 mb-2 text-6xl drop-shadow-lg">{lesson.thumb}</span>
            <span className="relative z-10 rounded-full bg-black/20 px-3 py-1 font-sans text-xs font-bold">
              {lesson.duration} · የትምህርት ቅድመ-እይታ
            </span>
          </div>
        )}

        <div className="mt-4 rounded-[20px] border border-slate-100 bg-white p-4">
          <p className="font-sans text-sm font-semibold leading-relaxed text-slate-600">{lesson.subtitle}</p>
          {!lesson.videoUrl && (
            <p className="mt-2 font-sans text-xs leading-relaxed text-slate-400">
              የዚህ ትምህርት ቪዲዮ ፋይል ገና አልተጨመረም። ይህ ቅድመ-እይታ በመሣሪያዎ ላይ እንደታየ ተመዝግቧል።
            </p>
          )}
        </div>
        <button
          onClick={onClose}
          className="mt-4 w-full rounded-[17px] py-3.5 font-display font-bold text-white"
          style={{ background: `linear-gradient(135deg, ${subject.from}, ${subject.to})`, boxShadow: `0 5px 0 ${subject.shadow}` }}
        >
          ዝጋ እና ወደ ትምህርት ተመለስ
        </button>
      </motion.section>
    </motion.div>
  );
}

function LockModal({ onClose, trialExpired }: { onClose: () => void; trialExpired: boolean }) {
  return (
    <motion.div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="bg-white w-full max-w-[430px] rounded-t-[32px] p-8 pb-12 flex flex-col items-center text-center" initial={{ y: 300 }} animate={{ y: 0 }} exit={{ y: 300 }} transition={{ type: 'spring', stiffness: 350, damping: 30 }} onClick={(event) => event.stopPropagation()}>
        <div className="w-20 h-20 flex items-center justify-center rounded-[24px] mb-5" style={{ background: 'linear-gradient(145deg, #f9a8d4, #ec4899)', boxShadow: '0 7px 0 #be185d, 0 12px 28px #ec489955', transform: 'rotate(3deg)' }}>
          <Lock size={36} className="text-white" />
        </div>
        <h2 className="font-display font-bold text-2xl text-slate-800 mb-3">ትምህርቱ ተቆልፏል</h2>
        <p className="font-sans text-slate-600 text-base leading-relaxed mb-8">
          {trialExpired ? 'የነፃ መሞከሪያ ጊዜዎ አብቅቷል። ትምህርቱን ለመቀጠል እባክዎ የአባልነት ክፍያ ይፈጽሙ።' : <>ይህንን ትምህርት ለማየት{'\n'}<span className="font-bold text-primary">የአባልነት ክፍያ ይፈጽሙ</span></>}
        </p>
        <button className="w-full font-display font-bold text-lg py-4 rounded-[16px] text-white mb-3" style={{ background: 'linear-gradient(135deg, #60a5fa, #2563eb)', boxShadow: '0 6px 0 #1d4ed8, 0 10px 24px #2563eb44' }} onClick={onClose}>ወደ ክፍያ ሂድ →</button>
        <button className="text-slate-500 font-sans font-semibold text-sm py-3" onClick={onClose}>ወደ ኋላ ተመለስ</button>
      </motion.div>
    </motion.div>
  );
}

interface LessonsPageProps {
  isPaid?: boolean;
  isTrial?: boolean;
  isTrialExpired?: boolean;
  launchRequest?: LessonLaunchRequest | null;
  subjectNavigationRequest?: SubjectNavigationRequest | null;
  watchedVideoKeys?: string[];
  onVideoViewed?: (key: string) => void;
  onLaunchHandled?: () => void;
  onSubjectNavigationHandled?: () => void;
}

export default function LessonsPage({
  isPaid = false,
  isTrial = false,
  isTrialExpired = false,
  launchRequest = null,
  subjectNavigationRequest = null,
  watchedVideoKeys = [],
  onVideoViewed,
  onLaunchHandled,
  onSubjectNavigationHandled,
}: LessonsPageProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<SubjectId | null>(null);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<string | null>(null);
  const [showLock, setShowLock] = useState(false);
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);

  useEffect(() => {
    if (!subjectNavigationRequest) return;
    const subject = SUBJECTS.find((item) => item.id === subjectNavigationRequest.subjectId);
    if (!subject) return;

    setSelectedSubjectId(subject.id);
    setSelectedSubcategoryId(subject.subcategories.length === 1 ? subject.subcategories[0].id : null);
    setActiveVideo(null);
    setShowLock(false);
    onSubjectNavigationHandled?.();
  }, [subjectNavigationRequest?.requestId, onSubjectNavigationHandled]);

  useEffect(() => {
    if (!launchRequest) return;
    const subject = SUBJECTS.find((item) => item.id === launchRequest.subjectId);
    const category = subject?.subcategories.find((item) => item.id === launchRequest.subcategoryId);
    const lesson = category?.videos.find((item) => item.id === launchRequest.videoId);
    if (!subject || !category || !lesson) return;

    setSelectedSubjectId(subject.id);
    setSelectedSubcategoryId(category.id);
    if (lesson.free || isPaid || isTrial) {
      setActiveVideo(lesson);
      if (!lesson.videoUrl) onVideoViewed?.(getLessonVideoKey(launchRequest));
    } else {
      setShowLock(true);
    }
    onLaunchHandled?.();
  }, [launchRequest?.requestId, isPaid, isTrial, onVideoViewed, onLaunchHandled]);

  const selectedSubject = selectedSubjectId ? SUBJECTS.find((item) => item.id === selectedSubjectId) ?? null : null;
  const selectedSubcategory = selectedSubject?.subcategories.find((item) => item.id === selectedSubcategoryId) ?? null;

  const goToSubjects = () => {
    setSelectedSubjectId(null);
    setSelectedSubcategoryId(null);
  };

  const goToSubcategories = () => setSelectedSubcategoryId(null);

  return (
    <div className="min-h-full flex flex-col">
      <AnimatePresence mode="wait">
        {!selectedSubject && (
          <motion.div key="subjects" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.2 }} className="flex flex-col flex-1">
            <div className="px-6 pt-6 pb-5">
              <h1 className="font-display text-3xl font-bold text-slate-800">ትምህርቶች 📚</h1>
              <p className="text-slate-500 font-sans font-medium text-sm mt-1">ዋና የትምህርት ዓይነት ይምረጡ</p>
            </div>
            {(isPaid || isTrial) && (
              <div className="mx-6 mb-4 bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 flex items-center gap-3">
                <Crown size={16} className="text-emerald-600 shrink-0" />
                <p className="font-display font-bold text-emerald-800 text-sm">{isTrial ? 'የነፃ መሞከሪያ ጊዜዎ ላይ ነዎት — ሁሉም ትምህርቶች ክፍት ናቸው!' : 'ሁሉም ትምህርቶች ክፍት ናቸው — የአባልነት አባል ነዎት!'}</p>
              </div>
            )}
            <div className="flex-1 overflow-y-auto px-6 pb-28 flex flex-col gap-4">
              {SUBJECTS.map((subject, index) => <SubjectCard key={subject.id} subject={subject} index={index} onClick={() => setSelectedSubjectId(subject.id)} />)}
            </div>
          </motion.div>
        )}

        {selectedSubject && !selectedSubcategory && (
          <motion.div key={`subcategories-${selectedSubject.id}`} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ type: 'spring', stiffness: 320, damping: 28 }} className="flex flex-col flex-1">
            <div className="px-6 pt-6 pb-5">
              <BackButton label="ወደ ዋና ዝርዝር" onClick={goToSubjects} color={selectedSubject.to} />
              <div className="flex items-center gap-4 mt-5">
                <Icon3D from={selectedSubject.from} to={selectedSubject.to} shadow={selectedSubject.shadow} rotate={selectedSubject.rotate} size={60} fontSize={selectedSubject.id === 'science' ? 26 : 28}>{selectedSubject.icon}</Icon3D>
                <div>
                  <h2 className="font-display font-bold text-2xl text-slate-800">{selectedSubject.label}</h2>
                  <p className="font-sans text-sm text-slate-500 font-semibold">{selectedSubject.sublabel}</p>
                </div>
              </div>
              <div className="mt-5">
                <p className="font-display font-bold text-slate-700 text-lg">ንዑስ ምድቦች</p>
                <p className="text-slate-400 font-sans text-xs font-semibold mt-0.5">የሚማሩትን ክፍል ይምረጡ</p>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-6 pb-28 grid grid-cols-2 gap-4 content-start">
              {selectedSubject.subcategories.map((category, index) => <SubcategoryCard key={category.id} category={category} index={index} onClick={() => setSelectedSubcategoryId(category.id)} />)}
            </div>
          </motion.div>
        )}

        {selectedSubject && selectedSubcategory && (
          <motion.div key={`videos-${selectedSubcategory.id}`} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: 'spring', stiffness: 320, damping: 28 }} className="flex flex-col flex-1">
            <div className="px-6 pt-6 pb-5" style={{ background: `linear-gradient(135deg, ${selectedSubcategory.from}44, ${selectedSubcategory.from}11)` }}>
              <BackButton label="ወደ ንዑስ ምድቦች" onClick={goToSubcategories} color={selectedSubcategory.to} />
              <div className="flex items-center gap-4 mt-5">
                <Icon3D from={selectedSubcategory.from} to={selectedSubcategory.to} shadow={selectedSubcategory.shadow} rotate={selectedSubcategory.rotate} size={64} fontSize={selectedSubcategory.icon.length > 2 ? 18 : 27}>{selectedSubcategory.icon}</Icon3D>
                <div className="min-w-0">
                  <h2 className="font-display font-bold text-2xl text-slate-800 leading-tight">{selectedSubcategory.label}</h2>
                  <p className="font-sans text-sm text-slate-500 font-semibold">{selectedSubject.label} · {selectedSubcategory.videos.length} ቪዲዮ</p>
                  <div className="flex gap-2 mt-1.5">
                    {!isPaid && !isTrial && <span className="font-sans font-bold text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600">ነፃ ትምህርቶች</span>}
                    {isTrial && <span className="font-sans font-bold text-[11px] px-2.5 py-0.5 rounded-full bg-blue-50 text-primary">Trial</span>}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-5 pt-4 pb-28 flex flex-col gap-3">
              {selectedSubcategory.videos.map((lesson, index) => {
                const target = { subjectId: selectedSubject.id, subcategoryId: selectedSubcategory.id, videoId: lesson.id };
                const key = getLessonVideoKey(target);
                return (
                  <VideoRow
                    key={lesson.id}
                    video={lesson}
                    subject={selectedSubject}
                    isPaid={isPaid}
                    isTrial={isTrial}
                    index={index}
                    isWatched={watchedVideoKeys.includes(key)}
                    onLock={() => setShowLock(true)}
                    onPlay={() => {
                      setActiveVideo(lesson);
                      if (!lesson.videoUrl) onVideoViewed?.(key);
                    }}
                  />
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLock && <LockModal onClose={() => setShowLock(false)} trialExpired={isTrialExpired} />}
      </AnimatePresence>
      <AnimatePresence>
        {activeVideo && selectedSubject && selectedSubcategory && (
          <LessonViewer
            lesson={activeVideo}
            subject={selectedSubject}
            category={selectedSubcategory}
            onClose={() => setActiveVideo(null)}
            onVideoEnded={() => onVideoViewed?.(getLessonVideoKey({
              subjectId: selectedSubject.id,
              subcategoryId: selectedSubcategory.id,
              videoId: activeVideo.id,
            }))}
          />
        )}
      </AnimatePresence>
    </div>
  );
}