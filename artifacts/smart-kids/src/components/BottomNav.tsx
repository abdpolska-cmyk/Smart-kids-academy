import React from 'react';
import { motion } from 'framer-motion';
import { Home, BookOpen, ClipboardList, Gamepad2, CreditCard, ShieldCheck } from 'lucide-react';
import { TabType } from '../App';

interface BottomNavProps {
  activeTab: TabType;
  onChange: (tab: TabType) => void;
  isAdmin?: boolean;
}

const BASE_TABS = [
  { id: 'home' as TabType, label: 'መነሻ', Icon: Home, color: 'text-primary', bg: 'bg-primary/10' },
  { id: 'lessons' as TabType, label: 'ትምህርት', Icon: BookOpen, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  { id: 'worksheets' as TabType, label: 'Worksheet', Icon: ClipboardList, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  { id: 'games' as TabType, label: 'ጨዋታ', Icon: Gamepad2, color: 'text-accent', bg: 'bg-accent/10' },
  { id: 'payment' as TabType, label: 'ክፍያ', Icon: CreditCard, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
];

const ADMIN_TAB = {
  id: 'admin' as TabType,
  label: 'አስተዳዳሪ',
  Icon: ShieldCheck,
  color: 'text-amber-600',
  bg: 'bg-amber-100',
};

export default function BottomNav({ activeTab, onChange, isAdmin = false }: BottomNavProps) {
  const tabs = isAdmin ? [...BASE_TABS, ADMIN_TAB] : BASE_TABS;

  return (
    <div className="bottom-nav absolute bottom-0 left-0 right-0 h-24 bg-white/90 backdrop-blur-md rounded-t-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.06)] px-2 pb-6 pt-3 flex items-center justify-between z-50">
      {tabs.map(({ id, label, Icon, color, bg }) => {
        const isActive = activeTab === id;

        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            className="relative flex min-w-0 flex-1 flex-col items-center justify-center h-16 group outline-none"
            data-testid={`tab-${id}`}
          >
            <motion.div
              animate={{ y: isActive ? -4 : 0, scale: isActive ? 1.15 : 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className={`relative z-10 flex items-center justify-center w-11 h-11 rounded-2xl ${
                isActive ? bg : 'bg-transparent'
              }`}
            >
              <Icon
                size={isActive ? 24 : 22}
                className={isActive ? color : 'text-slate-400 group-hover:text-slate-500'}
                strokeWidth={isActive ? 2.5 : 2}
              />
            </motion.div>
            <motion.span
              animate={{ opacity: isActive ? 1 : 0.6, y: isActive ? 2 : 0 }}
              className={`whitespace-nowrap text-[9px] font-sans font-bold transition-colors leading-none ${
                isActive ? color : 'text-slate-400'
              }`}
            >
              {label}
            </motion.span>
          </button>
        );
      })}
    </div>
  );
}
