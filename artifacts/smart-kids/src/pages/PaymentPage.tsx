import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, ShieldCheck, Upload, Image as ImageIcon, X, Check, Zap, Star, ChevronRight } from 'lucide-react';
import { useSubmitPayment } from '@workspace/api-client-react';

/* ── Pricing plans ──────────────────────────────────────────────── */
type PlanId = 'normal_m' | 'premium_m' | 'normal_y' | 'premium_y';

interface Plan {
  id: PlanId;
  name: string;
  nameAm: string;
  price: number;
  period: string;
  savings?: string;
  badge?: string;
  emoji: string;
  from: string;
  to: string;
  shadow: string;
  highlight?: boolean;
}

const PLANS: Plan[] = [
  {
    id: 'normal_m',
    name: 'Normal',
    nameAm: 'መደበኛ',
    price: 499,
    period: 'ወር',
    emoji: '📘',
    from: '#60a5fa',
    to: '#2563eb',
    shadow: '#1d4ed8',
  },
  {
    id: 'premium_m',
    name: 'Premium',
    nameAm: 'ፕሪሚየም',
    price: 999,
    period: 'ወር',
    badge: '🔥 ተወዳጅ',
    emoji: '👑',
    from: '#fde68a',
    to: '#f59e0b',
    shadow: '#d97706',
    highlight: true,
  },
  {
    id: 'normal_y',
    name: 'Normal (Annual)',
    nameAm: 'መደበኛ — ዓመታዊ',
    price: 4000,
    period: 'ዓመት',
    savings: 'ቁጠባ 2,000 ብር!',
    emoji: '📗',
    from: '#86efac',
    to: '#22c55e',
    shadow: '#15803d',
  },
  {
    id: 'premium_y',
    name: 'Premium (Annual)',
    nameAm: 'ፕሪሚየም — ዓመታዊ',
    price: 9000,
    period: 'ዓመት',
    savings: 'ቁጠባ 3,000 ብር!',
    badge: '⭐ ምርጥ ዋጋ',
    emoji: '🌟',
    from: '#f9a8d4',
    to: '#ec4899',
    shadow: '#be185d',
    highlight: true,
  },
];

/* ── Payment banks ──────────────────────────────────────────────── */
type BankId = 'telebirr' | 'cbe' | 'abyssinia';

const BANKS: { id: BankId; name: string; number: string; short: string; from: string; to: string; border: string }[] = [
  { id: 'telebirr',  name: 'Telebirr',      number: '0911932567',     short: 'TEL', from: '#bbf7d0', to: '#22c55e', border: 'border-[#22c55e]' },
  { id: 'cbe',       name: 'Commercial Bank of Ethiopia (CBE)', number: '1000342445172', short: 'CBE', from: '#bfdbfe', to: '#3b82f6', border: 'border-[#3b82f6]' },
  { id: 'abyssinia', name: 'Abyssinia Bank', number: '0026 789 123 45', short: 'ABY', from: '#fecaca', to: '#ef4444', border: 'border-[#ef4444]' },
];

/* ── Feature bullet helper ──────────────────────────────────────── */
function Feat({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-4 h-4 bg-white/30 rounded-full flex items-center justify-center shrink-0">
        <Check size={10} className="text-white" strokeWidth={3} />
      </div>
      <span className="text-xs font-sans font-semibold text-white/90">{text}</span>
    </div>
  );
}

/* ── Step bubble ────────────────────────────────────────────────── */
function Step({ n, label }: { n: number; label: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <div className="w-7 h-7 rounded-full flex items-center justify-center font-display font-bold text-white text-xs shrink-0"
        style={{ background: 'linear-gradient(135deg, #60a5fa, #2563eb)', boxShadow: '0 3px 0 #1d4ed8' }}>
        {n}
      </div>
      <h3 className="font-display font-bold text-lg text-slate-800">{label}</h3>
    </div>
  );
}

/* ── Main Component ─────────────────────────────────────────────── */
interface PaymentPageProps {
  telegramId?: string;
  studentName?: string;
}

export default function PaymentPage({ telegramId = '', studentName = 'Unknown' }: PaymentPageProps) {
  const [selectedPlan, setSelectedPlan] = useState<PlanId | null>(null);
  const [selectedBank, setSelectedBank] = useState<BankId | null>(null);
  const [screenshotData, setScreenshotData] = useState<string | null>(null);
  const [screenshotName, setScreenshotName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const submitPayment = useSubmitPayment({ mutation: { onSuccess: () => setSubmitted(true) } });

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => setScreenshotData(reader.result as string);
    reader.readAsDataURL(file);
  };

  const canSubmit = selectedPlan && selectedBank && screenshotData && !submitPayment.isPending;

  const handleSubmit = () => {
    if (!canSubmit || !screenshotData) return;
    const plan = PLANS.find((p) => p.id === selectedPlan)!;
    submitPayment.mutate({
      data: {
        telegramId: telegramId || 'unknown',
        userName: studentName,
        screenshotData: `[${plan.name}] ${screenshotData}`,
      },
    });
  };

  /* ── Success screen ── */
  if (submitted) {
    return (
      <div className="min-h-full p-6 pb-12 flex flex-col items-center justify-center text-center gap-6">
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className="w-28 h-28 rounded-full flex items-center justify-center text-5xl"
          style={{ background: 'linear-gradient(145deg, #86efac, #22c55e)', boxShadow: '0 8px 0 #15803d, 0 14px 28px #22c55e55' }}
        >
          ✅
        </motion.div>
        <div>
          <h2 className="font-display font-bold text-2xl text-slate-800 mb-2">ስክሪንሾት ተልኳል!</h2>
          <p className="font-sans text-slate-500 text-sm leading-relaxed">
            ክፍያዎ በ24 ሰዓት ውስጥ ይረጋገጣል።<br />
            ከተረጋገጠ ሁሉም ትምህርቶች ይከፈቱልዎታል።
          </p>
        </div>
        <button
          onClick={() => { setSubmitted(false); setSelectedPlan(null); setSelectedBank(null); setScreenshotData(null); setScreenshotName(''); }}
          className="font-sans font-semibold text-primary text-sm underline"
        >
          ሌላ ክፍያ ያቅርቡ
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-full p-5 pb-28 flex flex-col gap-6">

      {/* ── Header ── */}
      <motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} className="pt-4 flex flex-col items-center text-center">
        <div
          className="w-20 h-20 rounded-[24px] flex items-center justify-center text-4xl mb-4"
          style={{
            background: 'linear-gradient(145deg, #fde68a, #f59e0b)',
            boxShadow: '0 7px 0 #d97706, 0 12px 28px #f59e0b55',
            transform: 'rotate(3deg)',
          }}
        >
          👑
        </div>
        <h1 className="font-display text-[28px] font-bold text-slate-800 leading-tight">የአባልነት ዕቅዶች</h1>
        <p className="text-slate-500 font-sans font-medium text-sm mt-2 max-w-[260px]">
          ዕቅድ ይምረጡ፣ ይክፈሉ፣ ሁሉም ትምህርቶች ይከፈቱልዎ!
        </p>
      </motion.div>

      {/* ── Step 1: Choose plan ── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Step n={1} label="ዕቅድ ይምረጡ" />

        <div className="grid grid-cols-2 gap-3">
          {PLANS.map((plan, i) => {
            const isSelected = selectedPlan === plan.id;
            return (
              <motion.button
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 + i * 0.06, type: 'spring', stiffness: 280 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedPlan(plan.id)}
                className={`rounded-[24px] overflow-hidden flex flex-col text-left transition-all ${
                  isSelected ? 'ring-4 ring-offset-2' : 'ring-0'
                }`}
                style={isSelected ? { boxShadow: `0 0 0 3px ${plan.to}` } : undefined}
              >
                {/* Coloured top portion */}
                <div
                  className="p-4 flex flex-col gap-2 relative overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${plan.from}, ${plan.to})`,
                    boxShadow: isSelected ? `0 0 0 3px ${plan.to}` : undefined,
                  }}
                >
                  {/* badge */}
                  {plan.badge && (
                    <span className="self-start bg-white/30 text-white font-sans font-bold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wide backdrop-blur-sm">
                      {plan.badge}
                    </span>
                  )}
                  {/* shine bubble */}
                  <div className="absolute top-[-12px] right-[-12px] w-16 h-16 rounded-full bg-white/15 blur-xl pointer-events-none" />

                  <div
                    className="w-12 h-12 rounded-[14px] flex items-center justify-center text-2xl"
                    style={{
                      background: 'rgba(255,255,255,0.25)',
                      boxShadow: '0 4px 0 rgba(0,0,0,0.12)',
                    }}
                  >
                    {plan.emoji}
                  </div>
                  <div>
                    <p className="font-display font-bold text-white text-base leading-tight">{plan.nameAm}</p>
                    <p className="text-white/80 font-sans text-[10px] font-semibold">{plan.name}</p>
                  </div>
                </div>

                {/* White bottom portion */}
                <div className="bg-white px-4 py-3 border border-t-0 border-slate-100 flex-1 flex flex-col gap-1.5 rounded-b-[24px]">
                  <div className="flex items-baseline gap-1">
                    <span className="font-display font-bold text-2xl text-slate-800">
                      {plan.price.toLocaleString()}
                    </span>
                    <span className="font-sans text-xs text-slate-500 font-semibold">ብር/{plan.period}</span>
                  </div>
                  {plan.savings && (
                    <span className="font-sans font-bold text-[11px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full self-start">
                      💰 {plan.savings}
                    </span>
                  )}
                  {/* checkmark indicator */}
                  <div className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'border-current bg-current' : 'border-slate-300'}`}
                    style={{ borderColor: isSelected ? plan.to : undefined, backgroundColor: isSelected ? plan.to : undefined }}>
                    {isSelected && <Check size={11} className="text-white" strokeWidth={3} />}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* ── Step 2: Choose bank ── */}
      <AnimatePresence>
        {selectedPlan && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Step n={2} label="የክፍያ ዘዴ ይምረጡ" />
            <div className="flex flex-col gap-3">
              {BANKS.map((bank) => {
                const isSel = selectedBank === bank.id;
                return (
                  <motion.button
                    key={bank.id}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setSelectedBank(bank.id)}
                    className={`w-full rounded-[20px] p-4 border-2 transition-all text-left flex items-center gap-4 bg-white ${
                      isSel ? `${bank.border} shadow-md` : 'border-slate-200'
                    }`}
                  >
                    <div
                      className="w-12 h-12 rounded-[14px] flex items-center justify-center font-display font-bold text-sm text-white shrink-0"
                      style={{ background: `linear-gradient(145deg, ${bank.from}, ${bank.to})`, boxShadow: `0 4px 0 ${bank.to}88` }}
                    >
                      {bank.short}
                    </div>
                    <div className="flex-1">
                      <p className="font-display font-bold text-slate-800 text-base">{bank.name}</p>
                      <p className="font-sans text-xs text-slate-500 mt-0.5">{bank.number}</p>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${isSel ? bank.border : 'border-slate-300'}`}>
                      {isSel && (
                        <div className="w-3 h-3 rounded-full" style={{ background: bank.to }} />
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Step 3: Upload screenshot ── */}
      <AnimatePresence>
        {selectedBank && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Step n={3} label="የክፍያ ስክሪንሾት ያያይዙ" />
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

            {!screenshotData ? (
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => fileRef.current?.click()}
                className="w-full bg-white border-2 border-dashed border-slate-300 rounded-[22px] p-8 flex flex-col items-center gap-3 hover:border-primary/50 hover:bg-primary/5 transition-colors"
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ background: 'linear-gradient(145deg, #bfdbfe, #3b82f6)', boxShadow: '0 5px 0 #1d4ed8, 0 9px 20px #3b82f655' }}
                >
                  <Upload size={26} className="text-white" />
                </div>
                <div className="text-center">
                  <p className="font-display font-bold text-slate-700 text-base">ስክሪንሾት ያያይዙ</p>
                  <p className="font-sans text-xs text-slate-400 mt-1">JPG ወይም PNG — ከዚህ ይጫኑ</p>
                </div>
              </motion.button>
            ) : (
              <div className="bg-white rounded-[20px] border border-emerald-200 p-4 flex items-center gap-4">
                <div
                  className="w-14 h-14 rounded-[14px] flex items-center justify-center shrink-0 text-2xl"
                  style={{ background: 'linear-gradient(145deg, #bbf7d0, #22c55e)', boxShadow: '0 4px 0 #15803d' }}
                >
                  🖼️
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-bold text-slate-800 text-sm truncate">{screenshotName}</p>
                  <p className="font-sans text-xs text-emerald-600 font-bold mt-0.5">✓ ስክሪንሾቱ ተያይዟል</p>
                </div>
                <button
                  onClick={() => { setScreenshotData(null); setScreenshotName(''); }}
                  className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center"
                >
                  <X size={14} className="text-slate-500" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Submit ── */}
      <motion.button
        whileTap={canSubmit ? { scale: 0.97 } : {}}
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="w-full font-display font-bold text-lg py-4 rounded-[18px] flex items-center justify-center gap-2 transition-all"
        style={
          canSubmit
            ? {
                background: 'linear-gradient(135deg, #60a5fa, #2563eb)',
                boxShadow: '0 6px 0 #1d4ed8, 0 10px 24px #2563eb44',
                color: 'white',
              }
            : { background: '#f1f5f9', color: '#94a3b8' }
        }
      >
        {submitPayment.isPending ? (
          <span className="animate-pulse">እየተላከ ነው...</span>
        ) : (
          <>
            <Upload size={20} />
            ስክሪንሾት ላክ ለአስተዳዳሪ
          </>
        )}
      </motion.button>

      {/* ── Security note ── */}
      <div className="flex items-center justify-center gap-2 -mt-3">
        <ShieldCheck size={14} className="text-slate-400" />
        <span className="font-sans text-xs text-slate-400">ክፍያዎ በ24 ሰዓት ውስጥ ይረጋገጣል</span>
      </div>

    </div>
  );
}
