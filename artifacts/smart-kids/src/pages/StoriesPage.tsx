import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, BookOpen, Music2, Pause, Play, Volume2 } from 'lucide-react';

interface Story {
  id: string;
  title: string;
  emoji: string;
  color: string;
  text: string;
  moral: string;
}

interface Song {
  id: string;
  title: string;
  emoji: string;
  color: string;
  lyrics: string;
  melody: number[];
}

const STORIES: Story[] = [
  {
    id: 'clever-rabbit',
    title: 'ብልሁ ጥንቸል',
    emoji: '🐰',
    color: '#ec4899',
    text: 'አንድ ቀን በጫካ ውስጥ ትንሽ ጥንቸል ይኖር ነበር። ጥንቸሉ በጣም ብልህና ደግ ነበር። አንድ ጊዜ ወደ ቤቱ ሲመለስ የተጠማ ወፍ አገኘ። ጥንቸሉም ውሃ አመጥቶ ሰጠው። ወፉ ደስ ብሎት ጥንቸሉን አመሰገነ። ከዚያ በኋላ ሁለቱ ጥሩ ጓደኛሞች ሆኑ።',
    moral: 'ደግነት ጓደኝነትን ያበዛል።',
  },
  {
    id: 'little-seed',
    title: 'ትንሹ ዘር',
    emoji: '🌱',
    color: '#22c55e',
    text: 'ሚሚ ትንሽ ዘር በአፈር ውስጥ ተከለች። በየቀኑ ውሃ ታጠጣው ነበር። ፀሐይም በሞቃት ብርሃኗ አገዘችው። ቀናት ካለፉ በኋላ ትንሹ ዘር ቡቃያ አወጣ። በመጨረሻም ቆንጆ አበባ ሆነ። ሚሚ አበባዋን በመንከባከቧ ደስ አላት።',
    moral: 'ትዕግሥትና እንክብካቤ ጥሩ ውጤት ያመጣሉ።',
  },
  {
    id: 'sharing',
    title: 'የተካፈሉት ፖም',
    emoji: '🍎',
    color: '#f97316',
    text: 'ሳሚ ሁለት ቀይ ፖሞች አገኘ። ጓደኛው ሊያ አንድም ፖም አልነበራትም። ሳሚ አንዱን ፖም ለሊያ ሰጣት። ሁለቱም ተቀምጠው ፖሞቻቸውን በደስታ በሉ። ከዚያ በኋላ አብረው ተጫወቱ።',
    moral: 'መካፈል ደስታን ያበዛል።',
  },
  {
    id: 'lost-book',
    title: 'የተረሳው መጽሐፍ',
    emoji: '📚',
    color: '#3b82f6',
    text: 'ሀና በመንገድ ላይ የተረሳ መጽሐፍ አገኘች። በመጽሐፉ ውስጥ የባለቤቱ ስም ተጽፎ ነበር። ሀና መጽሐፉን ወደ መምህሯ ወሰደች። መምህሯም ባለቤቱን ፈልጋ መጽሐፉን መለሰች። ተማሪው ሀናን በደስታ አመሰገናት።',
    moral: 'የሌላ ሰውን ንብረት በጥንቃቄ መመለስ ትክክል ነው።',
  },
  {
    id: 'new-friend',
    title: 'አዲሱ ጓደኛ',
    emoji: '🤝',
    color: '#8b5cf6',
    text: 'አዲስ ተማሪ ወደ ክፍላቸው መጣ። መጀመሪያ ዝም ብሎ ተቀመጠ። ሳራ ወደ እሱ ሄዳ ስሙን ጠየቀችው። ከዚያም ከልጆቹ ጋር እንዲጫወት ጋበዘችው። በዚያ ቀን ሁሉም አዲስ ጓደኛ አገኙ።',
    moral: 'በደግነት መቀበል አዲስ ጓደኝነት ይፈጥራል።',
  },
  {
    id: 'rainy-walk',
    title: 'የዝናብ ቀን',
    emoji: '🌦️',
    color: '#06b6d4',
    text: 'በአንድ ቀን ዝናብ መጣ። ዳዊት ጃንጥላውን ይዞ ወደ ቤት ሄደ። በመንገድ ላይ አንዲት አያት ዝናቡ እያስጠለለባት አየ። ጃንጥላውን ከእሷ ጋር አካፈለ። አያቷ አመስግናው አብረው ደህንነት ወደ ቤት ደረሱ።',
    moral: 'መርዳት በትንሽ ነገር ይጀምራል።',
  },
  {
    id: 'honest-bird',
    title: 'እውነተኛዋ ወፍ',
    emoji: '🐦',
    color: '#f59e0b',
    text: 'አንዲት ወፍ የጎረቤቷን ቀይ እርሳስ አገኘች። እርሳሱን ለመውሰድ ሳይሆን ባለቤቱን ፈለገች። በመጨረሻ የጎረቤቷን ትንሽ ጎጆ አየችና እርሳሱን መለሰች። ጎረቤቷ ደስ ብሎት አመሰገናት።',
    moral: 'እውነተኛ መሆን እምነትን ያመጣል።',
  },
  {
    id: 'clean-yard',
    title: 'ንጹህ ግቢ',
    emoji: '🧹',
    color: '#14b8a6',
    text: 'ልጆቹ በግቢው ውስጥ ወረቀቶች ተበትነው አዩ። ሁሉም አንድ ቦርሳ ይዞ ወረቀቶቹን ሰበሰበ። ቆሻሻውን በተለየ ቦታ አስቀመጡ። ግቢው ንጹህ ሲሆን ልጆቹ በደስታ ኳስ ተጫወቱ።',
    moral: 'አካባቢያችንን አብረን እንጠብቅ።',
  },
];

const SONGS: Song[] = [
  { id: 'sunshine', title: 'የፀሐይ ሰላም', emoji: '☀️', color: '#f59e0b', lyrics: 'ሰላም ሰላም ፀሐይ ወጣች፣\nብርሃኗ ምድርን አስዋበች፣\nተነስ ተማር ተጫወት፣\nበደስታ እንዋል አብረን ዛሬ።', melody: [60, 64, 67, 64, 62, 65, 69, 65, 60, 62, 64, 60] },
  { id: 'counting', title: 'አንድ ሁለት ሦስት', emoji: '🔢', color: '#3b82f6', lyrics: 'አንድ ሁለት ሦስት ቁጠር፣\nአራት አምስት እየዘመርክ፣\nስድስት ሰባት ስምንት ደስ ይላል፣\nቁጥር መማር ጥሩ ጨዋታ ነው።', melody: [60, 60, 62, 62, 64, 64, 62, 60, 64, 65, 67, 67] },
  { id: 'clean-hands', title: 'ንጹህ እጆቼ', emoji: '🧼', color: '#06b6d4', lyrics: 'እጆቼን በሳሙና እታጠባለሁ፣\nከምግብ በፊት አጥራለሁ፣\nበውሃ በአረፋ እንታጠብ፣\nጤናችንን እንጠብቅ።', melody: [67, 65, 64, 62, 64, 65, 67, 69, 67, 64, 62, 60] },
  { id: 'colors', title: 'ቀለማት ይዘምራሉ', emoji: '🎨', color: '#ec4899', lyrics: 'ቀይ አበባ በግቢ አበበ፣\nቢጫ ፀሐይ ከላይ ፈነጠቀ፣\nአረንጓዴ ቅጠል ነፈሰ፣\nሰማያዊ ሰማይ ሁሉን አቀፈ።', melody: [60, 63, 65, 67, 69, 67, 65, 63, 60, 62, 64, 60] },
  { id: 'little-bird', title: 'ትንሿ ወፍ', emoji: '🐦', color: '#8b5cf6', lyrics: 'ትንሿ ወፍ በዛፍ ላይ፣\nጠዋት ላይ ትዘምራለች፣\nክንፏን እያራገበች፣\nወደ ሰማይ ትበራለች።', melody: [64, 67, 69, 72, 71, 69, 67, 64, 62, 64, 67, 60] },
  { id: 'my-family', title: 'ቤተሰቤ', emoji: '🏡', color: '#22c55e', lyrics: 'እናቴ አባቴ ይወዱኛል፣\nእኔም እወዳቸዋለሁ፣\nበፍቅር አብረን እንኖራለን፣\nቤተሰቤ ደስታዬ ነው።', melody: [60, 62, 64, 67, 65, 64, 62, 60, 64, 67, 69, 67] },
  { id: 'rain-dance', title: 'የዝናብ ዳንስ', emoji: '🌧️', color: '#0ea5e9', lyrics: 'ቆርቆሮ ላይ ዝናብ ይንጠባጠባል፣\nትንሽ ትልቅ ድምፅ ያሰማል፣\nዛፉ ይጠጣል አበባው ያድጋል፣\nዝናብ ለምድር በረከት ይሆናል።', melody: [60, 62, 60, 64, 62, 65, 64, 67, 65, 64, 62, 60] },
  { id: 'thank-you', title: 'እናመሰግናለን', emoji: '💛', color: '#f97316', lyrics: 'ለመምህራችን እናመሰግናለን፣\nለወላጆቻችን እናመሰግናለን፣\nለጓደኞቻችን እናመሰግናለን፣\nበደግነት እንኖራለን።', melody: [67, 67, 65, 64, 62, 64, 65, 67, 69, 67, 64, 60] },
];

export default function StoriesPage({ onClose }: { onClose: () => void }) {
  const [activeList, setActiveList] = useState<'stories' | 'songs'>('stories');
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [melodyPlaying, setMelodyPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const melodyTimerRef = useRef<number | null>(null);
  const hasSelectedContent = Boolean(selectedStory || selectedSong);

  const stopSound = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (melodyTimerRef.current !== null) window.clearTimeout(melodyTimerRef.current);
    melodyTimerRef.current = null;
    const context = audioContextRef.current;
    audioContextRef.current = null;
    if (context && context.state !== 'closed') void context.close().catch(() => undefined);
    setSpeaking(false);
    setMelodyPlaying(false);
  };

  useEffect(() => () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (melodyTimerRef.current !== null) window.clearTimeout(melodyTimerRef.current);
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      void audioContextRef.current.close().catch(() => undefined);
    }
  }, []);

  const readAloud = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'am-ET';
    utterance.rate = 0.88;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const playMelody = (song: Song) => {
    if (!('AudioContext' in window)) return;
    try {
      const context = new AudioContext();
      audioContextRef.current = context;
      void context.resume();
      const noteLength = 0.31;
      const startAt = context.currentTime + 0.05;
      song.melody.forEach((midiNote, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const noteAt = startAt + index * noteLength;
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(440 * (2 ** ((midiNote - 69) / 12)), noteAt);
        gain.gain.setValueAtTime(0, noteAt);
        gain.gain.linearRampToValueAtTime(0.065, noteAt + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, noteAt + noteLength * 0.82);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(noteAt);
        oscillator.stop(noteAt + noteLength * 0.9);
      });
      setMelodyPlaying(true);
      melodyTimerRef.current = window.setTimeout(() => {
        setMelodyPlaying(false);
        melodyTimerRef.current = null;
        if (audioContextRef.current === context) audioContextRef.current = null;
        if (context.state !== 'closed') void context.close().catch(() => undefined);
      }, song.melody.length * noteLength * 1000 + 250);
    } catch {
      setMelodyPlaying(false);
    }
  };

  const playSong = (song: Song) => {
    stopSound();
    playMelody(song);
    readAloud(song.lyrics.replaceAll('\n', ' '));
  };

  const selectedTitle = selectedStory?.title ?? selectedSong?.title;
  const selectedText = selectedStory?.text ?? selectedSong?.lyrics;
  const canPlayAudio = 'speechSynthesis' in window || 'AudioContext' in window;

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex justify-center bg-slate-950/50 p-0 sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.section
        className="relative flex h-full w-full max-w-[430px] flex-col overflow-hidden bg-[#f7f9ff] shadow-2xl sm:rounded-[30px]"
        initial={{ y: 32, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 32, opacity: 0 }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 bg-white px-5 py-4">
          <button
            onClick={() => {
              if (hasSelectedContent) {
                stopSound();
                setSelectedStory(null);
                setSelectedSong(null);
              } else {
                onClose();
              }
            }}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-50 text-pink-600"
            aria-label={hasSelectedContent ? 'Back to library' : 'Close stories and songs'}
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="font-display text-xl font-bold text-slate-800">{selectedTitle ?? 'ተረትና መዝሙር'}</h2>
            <p className="font-sans text-xs font-semibold text-slate-400">
              {selectedStory ? 'የተረት ጊዜ' : selectedSong ? 'የልጆች ዜማና ግጥም' : 'ተረት ወይም መዝሙር ይምረጡ'}
            </p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {selectedStory && selectedText ? (
            <motion.div key={selectedStory.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="flex-1 overflow-y-auto p-5 pb-10">
              <div className="mb-5 flex h-44 items-center justify-center rounded-[28px] text-7xl shadow-lg" style={{ background: `linear-gradient(145deg, ${selectedStory.color}44, ${selectedStory.color}18)` }}>{selectedStory.emoji}</div>
              <h3 className="mb-3 font-display text-2xl font-bold text-slate-800">{selectedStory.title}</h3>
              <p className="rounded-[24px] border border-slate-100 bg-white p-5 font-sans text-lg font-medium leading-9 text-slate-700 shadow-sm">{selectedStory.text}</p>
              <div className="mt-4 rounded-[20px] border border-amber-100 bg-amber-50 p-4">
                <p className="mb-1 font-display text-xs font-bold text-amber-600">የተረቱ ትምህርት</p>
                <p className="font-display font-bold leading-relaxed text-amber-900">{selectedStory.moral}</p>
              </div>
              <button onClick={speaking ? stopSound : () => readAloud(`${selectedStory.title}. ${selectedStory.text} ${selectedStory.moral}`)} disabled={!('speechSynthesis' in window)} className="mt-5 flex w-full items-center justify-center gap-2 rounded-[18px] bg-pink-500 py-4 font-display font-bold text-white shadow-[0_5px_0_#be185d] disabled:opacity-50">
                {speaking ? <Pause size={18} /> : <Volume2 size={18} />}
                {speaking ? 'አቁም' : 'ተረቱን አዳምጥ'}
              </button>
              {!('speechSynthesis' in window) && <p className="mt-2 text-center text-xs text-slate-400">የድምፅ ንባብ በዚህ መሣሪያ አይደገፍም።</p>}
            </motion.div>
          ) : selectedSong && selectedText ? (
            <motion.div key={selectedSong.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="flex-1 overflow-y-auto p-5 pb-10">
              <div className="mb-5 flex h-44 items-center justify-center rounded-[28px] text-7xl shadow-lg" style={{ background: `linear-gradient(145deg, ${selectedSong.color}44, ${selectedSong.color}18)` }}>{selectedSong.emoji}</div>
              <h3 className="mb-3 font-display text-2xl font-bold text-slate-800">{selectedSong.title}</h3>
              <p className="whitespace-pre-line rounded-[24px] border border-slate-100 bg-white p-5 text-center font-sans text-lg font-bold leading-10 text-slate-700 shadow-sm">{selectedSong.lyrics}</p>
              <button onClick={speaking || melodyPlaying ? stopSound : () => playSong(selectedSong)} disabled={!canPlayAudio} className="mt-5 flex w-full items-center justify-center gap-2 rounded-[18px] bg-violet-500 py-4 font-display font-bold text-white shadow-[0_5px_0_#6d28d9] disabled:opacity-50">
                {speaking || melodyPlaying ? <Pause size={18} /> : <Music2 size={18} />}
                {speaking || melodyPlaying ? 'አቁም' : 'ዜማውንና ግጥሙን አዳምጥ'}
              </button>
              <p className="mt-2 text-center text-xs text-slate-400">ዜማው በመሣሪያዎ ውስጥ ይፈጠራል፤ የድምፅ ንባብ የአማርኛ ድጋፍ ላይ ይመረኮዛል።</p>
            </motion.div>
          ) : (
            <motion.div key={activeList} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="flex-1 space-y-4 overflow-y-auto p-5 pb-10">
              <div className="grid grid-cols-2 gap-2 rounded-[18px] bg-slate-100 p-1">
                <button onClick={() => setActiveList('stories')} className={`flex items-center justify-center gap-2 rounded-[14px] py-3 font-display text-sm font-bold ${activeList === 'stories' ? 'bg-white text-pink-600 shadow-sm' : 'text-slate-500'}`}><BookOpen size={16} /> ተረቶች</button>
                <button onClick={() => setActiveList('songs')} className={`flex items-center justify-center gap-2 rounded-[14px] py-3 font-display text-sm font-bold ${activeList === 'songs' ? 'bg-white text-violet-600 shadow-sm' : 'text-slate-500'}`}><Music2 size={16} /> መዝሙሮች</button>
              </div>
              <div className={`rounded-[24px] p-5 text-white shadow-lg ${activeList === 'stories' ? 'bg-gradient-to-br from-pink-500 to-rose-400' : 'bg-gradient-to-br from-violet-500 to-indigo-500'}`}>
                <div className="mb-2 flex items-center gap-2 text-white/80">
                  {activeList === 'stories' ? <BookOpen size={16} /> : <Music2 size={16} />}
                  <span className="font-sans text-xs font-bold">{activeList === 'stories' ? `${STORIES.length} ተረቶች` : `${SONGS.length} መዝሙሮች`}</span>
                </div>
                <h3 className="font-display text-xl font-bold">{activeList === 'stories' ? 'ታሪክ ምረጥ፣ አንብብ ወይም አዳምጥ!' : 'ዜማ ምረጥ፣ ዘምርና ተማር!'}</h3>
              </div>
              {activeList === 'stories' ? STORIES.map((story, index) => (
                <motion.button key={story.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }} onClick={() => setSelectedStory(story)} className="flex w-full items-center gap-4 rounded-[22px] border border-slate-100 bg-white p-4 text-left shadow-sm">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] text-3xl" style={{ backgroundColor: `${story.color}20` }}>{story.emoji}</div>
                  <div className="min-w-0 flex-1"><h3 className="font-display font-bold text-slate-800">{story.title}</h3><p className="mt-1 line-clamp-2 font-sans text-xs font-medium leading-relaxed text-slate-400">{story.text}</p></div>
                  <Play size={18} className="shrink-0 text-pink-500" />
                </motion.button>
              )) : SONGS.map((song, index) => (
                <motion.button key={song.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }} onClick={() => setSelectedSong(song)} className="flex w-full items-center gap-4 rounded-[22px] border border-slate-100 bg-white p-4 text-left shadow-sm">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] text-3xl" style={{ backgroundColor: `${song.color}20` }}>{song.emoji}</div>
                  <div className="min-w-0 flex-1"><h3 className="font-display font-bold text-slate-800">{song.title}</h3><p className="mt-1 line-clamp-2 whitespace-pre-line font-sans text-xs font-medium leading-relaxed text-slate-400">{song.lyrics}</p></div>
                  <Music2 size={18} className="shrink-0 text-violet-500" />
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </motion.div>
  );
}
