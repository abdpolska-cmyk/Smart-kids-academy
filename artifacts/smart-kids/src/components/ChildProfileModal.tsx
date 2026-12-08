import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Baby, GraduationCap } from 'lucide-react';

export interface ChildProfile {
  name: string;
  grade: string;
}

const GRADES = [
  { value: 'KG 1', label: 'KG 1' },
  { value: 'KG 2', label: 'KG 2' },
  ...Array.from({ length: 12 }, (_, index) => ({
    value: `Grade ${index + 1}`,
    label: `Grade ${index + 1}`,
  })),
];

export default function ChildProfileModal({
  onSave,
  isSaving = false,
}: {
  onSave: (profile: ChildProfile) => Promise<void>;
  isSaving?: boolean;
}) {
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const childName = name.trim();
    if (!childName || !grade) {
      setError('እባክዎ ሁለቱንም መስኮች ይሙሉ።');
      return;
    }

    setError('');
    try {
      await onSave({ name: childName, grade });
    } catch {
      setError('መረጃውን ማስቀመጥ አልተቻለም። እባክዎ እንደገና ይሞክሩ።');
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      role="presentation"
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="child-profile-title"
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-[390px] rounded-[30px] bg-white p-6 shadow-2xl"
      >
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-[22px] bg-blue-50 text-blue-600">
          <Baby size={34} />
        </div>
        <h1 id="child-profile-title" className="font-display text-2xl font-extrabold text-slate-800">
          ለልጅዎ መገለጫ ይፍጠሩ
        </h1>
        <p className="mb-6 mt-2 font-sans text-sm leading-relaxed text-slate-500">
          የልጅዎን ስምና ክፍል ያስገቡ፤ ትምህርቶቹን በስሙ እናሳያለን።
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block font-display text-sm font-bold text-slate-700">የልጅዎ ስም</span>
            <input
              autoFocus
              required
              maxLength={60}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="ስም ያስገቡ"
              className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 font-sans text-base text-slate-800 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 flex items-center gap-2 font-display text-sm font-bold text-slate-700">
              <GraduationCap size={17} className="text-blue-500" /> ክፍል / Grade
            </span>
            <select
              required
              value={grade}
              onChange={(event) => setGrade(event.target.value)}
              className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 font-sans text-base text-slate-800 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            >
              <option value="" disabled>ክፍል ይምረጡ</option>
              {GRADES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>

          {error && <p role="alert" className="text-sm font-semibold text-rose-600">{error}</p>}
          <button
            type="submit"
            disabled={isSaving}
            className="mt-2 w-full rounded-2xl bg-blue-600 py-3.5 font-display font-bold text-white shadow-[0_5px_0_#1d4ed8] transition disabled:cursor-wait disabled:opacity-60"
          >
            {isSaving ? 'በማስቀመጥ ላይ…' : 'ጀምር'}
          </button>
        </form>
      </motion.section>
    </motion.div>
  );
}
