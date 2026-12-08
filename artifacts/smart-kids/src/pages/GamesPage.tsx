import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, BookHeart, Calculator, CheckCircle2, Crown, FlaskConical, Lightbulb, Palette, Play, Puzzle, RotateCcw, Search, Shapes, Star, Timer, XCircle } from 'lucide-react';
import ImagePuzzleGame, { IMAGE_PUZZLES } from '@/components/ImagePuzzleGame';

type GameId = 'letters' | 'numbers' | 'phonics' | 'story' | 'science' | 'shapes' | 'colors' | 'sequences';

interface Question {
  prompt: string;
  choices: string[];
  answer: string;
  hint: string;
}

interface Game {
  id: GameId;
  title: string;
  desc: string;
  icon: typeof Puzzle;
  color: string;
  lightColor: string;
  textColor: string;
  questions: Question[];
}

const GAMES: Game[] = [
  {
    id: 'letters',
    title: 'ፊደል ልምምድ',
    desc: 'ቀላል ፊደሎችን ፈልግ።',
    icon: Puzzle,
    color: 'bg-blue-500',
    lightColor: 'bg-blue-100',
    textColor: 'text-blue-500',
    questions: [
      { prompt: 'Find the letter ሀ.', choices: ['ሀ', 'ለ', 'መ'], answer: 'ሀ', hint: 'Look for the same letter: ሀ.' },
      { prompt: 'Find the letter ለ.', choices: ['ሰ', 'ለ', 'ነ'], answer: 'ለ', hint: 'Look for the same letter: ለ.' },
      { prompt: 'Which word starts with ሀ?', choices: ['🌙 ሀገር', '🏠 ቤት', '🐟 ዓሣ'], answer: '🌙 ሀገር', hint: 'ሀገር starts with ሀ.' },
      { prompt: 'Which word starts with ሰ?', choices: ['🐈 ድመት', '☀️ ሰማይ', '🏠 ቤት'], answer: '☀️ ሰማይ', hint: 'ሰማይ starts with ሰ.' },
      { prompt: 'Find ሙ.', choices: ['ሙ', 'ቡ', 'ሱ'], answer: 'ሙ', hint: 'Look for ሙ.' },
    ],
  },
  {
    id: 'numbers',
    title: 'የቁጥር ፍለጋ',
    desc: 'ቀላል የሂሳብ ጥያቄዎችን ፍታ።',
    icon: Calculator,
    color: 'bg-emerald-500',
    lightColor: 'bg-emerald-100',
    textColor: 'text-emerald-600',
    questions: [
      { prompt: '1 + 1 = ?', choices: ['1', '2', '3'], answer: '2', hint: 'Count one, then one more.' },
      { prompt: '2 + 1 = ?', choices: ['2', '3', '4'], answer: '3', hint: 'Count two, then one more.' },
      { prompt: 'Count the stars: ⭐⭐. How many?', choices: ['1', '2', '3'], answer: '2', hint: 'Point to each star as you count.' },
      { prompt: 'What number comes after 3?', choices: ['2', '4', '5'], answer: '4', hint: 'Count: 1, 2, 3, 4.' },
      { prompt: 'Find the number 5.', choices: ['3', '5', '8'], answer: '5', hint: 'Look for the number 5.' },
    ],
  },
  {
    id: 'phonics',
    title: 'ፊደል ፍለጋ',
    desc: 'የእንግሊዝኛ ፊደልና ድምፅ ተማር።',
    icon: Search,
    color: 'bg-orange-500',
    lightColor: 'bg-orange-100',
    textColor: 'text-orange-600',
    questions: [
      { prompt: 'Which letter starts “Apple”?', choices: ['A', 'B', 'C'], answer: 'A', hint: 'Apple starts with A.' },
      { prompt: 'Which letter starts “Ball”?', choices: ['A', 'B', 'C'], answer: 'B', hint: 'Ball starts with B.' },
      { prompt: 'Which letter starts “Cat”?', choices: ['C', 'D', 'S'], answer: 'C', hint: 'Cat starts with C.' },
      { prompt: 'Find the letter A.', choices: ['A', 'B', 'D'], answer: 'A', hint: 'Look for uppercase A.' },
      { prompt: 'Which big letter matches little a?', choices: ['A', 'B', 'C'], answer: 'A', hint: 'Little a matches big A.' },
    ],
  },
  {
    id: 'story',
    title: 'ታሪክ ደራሲ',
    desc: 'ታሪኩን በትክክለኛው ቀጣይ ክፍል አሟላ።',
    icon: BookHeart,
    color: 'bg-pink-500',
    lightColor: 'bg-pink-100',
    textColor: 'text-pink-600',
    questions: [
      { prompt: 'ሚሚ ፖም በላች። ምን በላች?', choices: ['🍎 ፖም', '🐱 ድመት', '💧 ውሃ'], answer: '🍎 ፖም', hint: 'ሚሚ ፖም በላች።' },
      { prompt: 'ውሻው ውሃ ጠጣ። ምን ጠጣ?', choices: ['ውሃ', 'ወተት', 'ጭማቂ'], answer: 'ውሃ', hint: 'ታሪኩ ውሻው ውሃ እንደጠጣ ይናገራል።' },
      { prompt: 'ልጁ ኳስ ተጫወተ። ምን ተጫወተ?', choices: ['ኳስ', 'መጽሐፍ', 'ጫማ'], answer: 'ኳስ', hint: 'ልጁ ኳስ ተጫወተ።' },
      { prompt: 'ፀሐይ ወጣች። አሁን ቀን ነው ወይስ ሌሊት?', choices: ['ቀን', 'ሌሊት', 'ዝናብ'], answer: 'ቀን', hint: 'ፀሐይ በቀን ትወጣለች።' },
      { prompt: 'ሳራ እጇን ታጠበች። ምን አደረገች?', choices: ['እጇን አጠበች', 'ተኛች', 'ዘመረች'], answer: 'እጇን አጠበች', hint: 'ሳራ እጇን አጠበች።' },
    ],
  },
  {
    id: 'science',
    title: 'የሳይንስ ጉዞ',
    desc: 'ስለ ሰውነት፣ እንስሳትና ተፈጥሮ ተማር።',
    icon: FlaskConical,
    color: 'bg-teal-500',
    lightColor: 'bg-teal-100',
    textColor: 'text-teal-600',
    questions: [
      { prompt: 'ለማየት ምን እንጠቀማለን?', choices: ['👀 ዓይን', '👂 ጆሮ', '👃 አፍንጫ'], answer: '👀 ዓይን', hint: 'በዓይናችን እናያለን።' },
      { prompt: '“ሚያው” የሚለው ድምፅ የሚያሰማው ማን ነው?', choices: ['🐱 ድመት', '🐄 ላም', '🦁 አንበሳ'], answer: '🐱 ድመት', hint: 'ድመት “ሚያው” ትላለች።' },
      { prompt: 'ስንጠማ ምን እንጠጣለን?', choices: ['ውሃ', 'ቀለም', 'አሸዋ'], answer: 'ውሃ', hint: 'ስንጠማ ውሃ እንጠጣለን።' },
      { prompt: 'የበሰለ ሙዝ ምን ቀለም ነው?', choices: ['ቢጫ', 'ሰማያዊ', 'ቀይ'], answer: 'ቢጫ', hint: 'የበሰለ ሙዝ ቢጫ ነው።' },
      { prompt: 'ፍራፍሬው የትኛው ነው?', choices: ['🍌 ሙዝ', '👟 ጫማ', '⚽ ኳስ'], answer: '🍌 ሙዝ', hint: 'ሙዝ ፍራፍሬ ነው።' },
    ],
  },
  {
    id: 'shapes',
    title: 'ቅርጽ አውቃለሁ',
    desc: 'ቅርጾችን በምስል ለይ።',
    icon: Shapes,
    color: 'bg-violet-500',
    lightColor: 'bg-violet-100',
    textColor: 'text-violet-600',
    questions: [
      { prompt: 'Find the circle.', choices: ['⚪ Circle', '🔺 Triangle', '⬜ Square'], answer: '⚪ Circle', hint: 'A circle is round.' },
      { prompt: 'Which shape looks like a ball?', choices: ['⚪ Circle', '🔺 Triangle', '⬜ Square'], answer: '⚪ Circle', hint: 'A ball is round like a circle.' },
      { prompt: 'Find the square.', choices: ['🔺 Triangle', '⬜ Square', '⚪ Circle'], answer: '⬜ Square', hint: 'Look for the square shape.' },
      { prompt: 'Find the triangle.', choices: ['⬜ Square', '⚪ Circle', '🔺 Triangle'], answer: '🔺 Triangle', hint: 'Look for the triangle shape.' },
      { prompt: 'Which shape is round?', choices: ['⚪ Circle', '⬜ Square', '🔺 Triangle'], answer: '⚪ Circle', hint: 'A circle is round.' },
    ],
  },
  {
    id: 'colors',
    title: 'የቀለም ጨዋታ',
    desc: 'ቀለሞችን ለይና አዛምድ።',
    icon: Palette,
    color: 'bg-fuchsia-500',
    lightColor: 'bg-fuchsia-100',
    textColor: 'text-fuchsia-600',
    questions: [
      { prompt: 'What color is the grass?', choices: ['🟢 Green', '🔵 Blue', '🔴 Red'], answer: '🟢 Green', hint: 'Grass is green.' },
      { prompt: 'What color is the sun?', choices: ['🟡 Yellow', '🔵 Blue', '🟣 Purple'], answer: '🟡 Yellow', hint: 'The sun looks yellow.' },
      { prompt: 'What color is a ripe banana?', choices: ['🟡 Yellow', '🔵 Blue', '🟣 Purple'], answer: '🟡 Yellow', hint: 'A ripe banana is yellow.' },
      { prompt: 'Find the red color.', choices: ['🔴 Red', '🟢 Green', '🔵 Blue'], answer: '🔴 Red', hint: 'Look for the red circle.' },
      { prompt: 'What color is the sky on a sunny day?', choices: ['🔵 Blue', '🟡 Yellow', '🟢 Green'], answer: '🔵 Blue', hint: 'The sky is blue.' },
    ],
  },
  {
    id: 'sequences',
    title: 'ቅደም ተከተል',
    desc: 'በቅደም ተከተል የሚቀጥለውን ቁጥር ፈልግ።',
    icon: Lightbulb,
    color: 'bg-amber-500',
    lightColor: 'bg-amber-100',
    textColor: 'text-amber-600',
    questions: [
      { prompt: '1, 2, 3, __. What comes next?', choices: ['2', '4', '5'], answer: '4', hint: 'Count: 1, 2, 3, 4.' },
      { prompt: '2, 3, 4, __. What comes next?', choices: ['5', '6', '7'], answer: '5', hint: 'Count one more: 5.' },
      { prompt: '1, __, 3. Which number is missing?', choices: ['2', '4', '5'], answer: '2', hint: 'Count: 1, 2, 3.' },
      { prompt: '3, __, 5. Which number is missing?', choices: ['2', '4', '6'], answer: '4', hint: 'Count: 3, 4, 5.' },
      { prompt: 'Find the number that comes after 5.', choices: ['4', '6', '8'], answer: '6', hint: 'Count: 5, 6.' },
    ],
  },
];

export default function GamesPage() {
  const [activeGame, setActiveGame] = useState<Game | null>(null);
  const [showImagePuzzle, setShowImagePuzzle] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);

  const startGame = (game: Game) => {
    setActiveGame(game);
    setQuestionIndex(0);
    setScore(0);
    setAnswer(null);
  };

  const question = activeGame?.questions[questionIndex];
  const finished = Boolean(activeGame && questionIndex >= activeGame.questions.length);

  const submitAnswer = (choice: string) => {
    if (!question || answer) return;
    setAnswer(choice);
    if (choice === question.answer) setScore((current) => current + 1);
  };

  const nextQuestion = () => {
    setQuestionIndex((current) => current + 1);
    setAnswer(null);
  };

  if (showImagePuzzle) {
    return <ImagePuzzleGame onBack={() => setShowImagePuzzle(false)} />;
  }

  if (activeGame && question && !finished) {
    const GameIcon = activeGame.icon;
    return (
      <div className="min-h-full p-5 pb-28">
        <BackButton onClick={() => setActiveGame(null)} />
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-[28px] bg-white p-5 shadow-sm">
          <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-[18px] ${activeGame.lightColor}`}>
            <GameIcon size={28} className={activeGame.textColor} />
          </div>
          <div className="mb-3 flex items-center justify-between">
            <span className="font-display text-sm font-bold text-slate-500">ጥያቄ {questionIndex + 1} / {activeGame.questions.length}</span>
            <span className="rounded-full bg-amber-50 px-3 py-1 font-display text-xs font-bold text-amber-700">⭐ {score}</span>
          </div>
          <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-100">
            <motion.div className={`h-full rounded-full ${activeGame.color}`} animate={{ width: `${((questionIndex + 1) / activeGame.questions.length) * 100}%` }} />
          </div>
          <h1 className="mb-5 font-display text-2xl font-bold leading-snug text-slate-800">{question.prompt}</h1>
          <div className="space-y-3">
            {question.choices.map((choice) => {
              const isCorrect = choice === question.answer;
              const isSelected = answer === choice;
              const resultClass = !answer
                ? 'border-slate-100 bg-white text-slate-700'
                : isCorrect
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : isSelected
                    ? 'border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-slate-100 bg-slate-50 text-slate-400';
              return (
                <button key={choice} onClick={() => submitAnswer(choice)} disabled={Boolean(answer)} className={`flex w-full items-center justify-between rounded-[18px] border-2 px-4 py-4 text-left font-display text-lg font-bold transition-colors ${resultClass}`}>
                  {choice}
                  {answer && isCorrect && <CheckCircle2 size={20} />}
                  {answer && isSelected && !isCorrect && <XCircle size={20} />}
                </button>
              );
            })}
          </div>
          {answer && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
              <p className={`mb-3 text-center font-sans font-bold ${answer === question.answer ? 'text-emerald-600' : 'text-amber-700'}`}>
                {answer === question.answer ? 'እጅግ ጥሩ! ትክክል ነው 🎉' : question.hint}
              </p>
              <button onClick={nextQuestion} className={`w-full rounded-[16px] py-3 font-display font-bold text-white ${activeGame.color}`}>
                {questionIndex + 1 === activeGame.questions.length ? 'ውጤቱን እይ' : 'ቀጣይ ጥያቄ →'}
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    );
  }

  if (activeGame && finished) {
    return (
      <div className="min-h-full p-6 pb-28 flex flex-col items-center justify-center text-center">
        <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full rounded-[30px] bg-white p-7 shadow-lg">
          <div className="mb-4 text-6xl">{score === activeGame.questions.length ? '🏆' : score > 0 ? '🌟' : '💪'}</div>
          <h1 className="font-display text-2xl font-bold text-slate-800">ጨዋታው ተጠናቋል!</h1>
          <p className="mt-2 font-sans font-semibold text-slate-500">{activeGame.title}</p>
          <p className="my-5 font-display text-4xl font-extrabold text-primary">{score} / {activeGame.questions.length}</p>
          <button onClick={() => startGame(activeGame)} className="mb-3 flex w-full items-center justify-center gap-2 rounded-[16px] bg-primary py-3 font-display font-bold text-white">
            <RotateCcw size={17} /> እንደገና ተጫወት
          </button>
          <button onClick={() => setActiveGame(null)} className="w-full py-3 font-display font-bold text-slate-500">ወደ ጨዋታዎች ተመለስ</button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-full p-6 pb-28 flex flex-col gap-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="pt-4">
        <h1 className="font-display text-3xl font-bold text-slate-800">ጨዋታ እና ትምህርት! 🎮</h1>
        <p className="text-slate-500 font-sans font-medium text-sm mt-1">ለትንንሽ ተማሪዎች ቀላል ጨዋታዎች።</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="bg-gradient-secondary rounded-[24px] p-5 shadow-lg relative overflow-hidden flex justify-between items-center">
        <div className="relative z-10 text-yellow-950">
          <div className="flex items-center gap-2 mb-1"><Timer size={16} strokeWidth={3} /><span className="font-sans font-bold text-xs uppercase tracking-wider">ዛሬ ብቻ!</span></div>
          <h2 className="font-display font-bold text-2xl leading-none mb-1">ቀላል የቁጥር ጨዋታ</h2>
          <p className="font-sans text-sm font-semibold opacity-80">ቁጠርና ኮከብ አግኝ ⭐</p>
        </div>
        <motion.button onClick={() => startGame(GAMES[1])} whileTap={{ scale: 0.9 }} className="relative z-10 w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-md" aria-label="Start number game">
          <Play size={24} className="fill-yellow-600 text-yellow-600 ml-1" />
        </motion.button>
        <div className="absolute right-[-10%] top-[-30%] text-[80px] opacity-10 rotate-12 pointer-events-none select-none">🏆</div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16 }}
        className="rounded-[24px] border border-slate-100 bg-white p-4 shadow-md"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-800">Picture puzzle 🧩</h2>
            <p className="mt-1 font-sans text-xs font-semibold text-slate-500">Slide real pictures of cats, fruit, clothes and letters into place.</p>
          </div>
          <Puzzle size={23} className="shrink-0 text-blue-500" />
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {IMAGE_PUZZLES.map((picture) => (
            <img key={picture.id} src={picture.image} alt={picture.title} className="aspect-square w-full rounded-[12px] object-cover" />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowImagePuzzle(true)}
          className="mt-3 w-full rounded-[14px] bg-blue-500 py-2.5 font-display text-sm font-extrabold text-white shadow-sm"
        >
          ተጫወት
        </button>
      </motion.div>

      <div className="grid grid-cols-2 gap-4">
        {GAMES.map((game, index) => {
          const GameIcon = game.icon;
          return (
            <motion.div key={game.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + index * 0.08, type: 'spring', stiffness: 300, damping: 20 }} className="bg-white rounded-[24px] p-4 border border-slate-100 shadow-md flex flex-col">
              <div className={`w-12 h-12 rounded-[16px] ${game.lightColor} flex items-center justify-center mb-3`}><GameIcon size={24} className={game.textColor} /></div>
              <h3 className="font-display font-bold text-slate-800 text-base leading-tight mb-1">{game.title}</h3>
              <p className="text-xs font-sans text-slate-500 font-medium mb-4 flex-1">{game.desc}</p>
              <button onClick={() => startGame(game)} className={`w-full py-2.5 rounded-xl font-display font-bold text-white text-sm ${game.color} shadow-sm`}>ተጫወት</button>
            </motion.div>
          );
        })}
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-white rounded-[24px] p-5 border border-slate-100 shadow-sm mt-2">
        <div className="flex items-center gap-2 mb-4"><Crown size={20} className="text-yellow-500 fill-yellow-500" /><h3 className="font-display font-bold text-xl text-slate-800">ዛሬ ምርጥ ተማሪዎች</h3></div>
        <div className="flex flex-col gap-3">
          {[
            { name: 'አቤል', score: '1,240', avatar: 'bg-blue-100 text-blue-600', initial: 'አ', rank: '🥇' },
            { name: 'አበበ', score: '1,180', avatar: 'bg-purple-100 text-purple-600', initial: 'አ', rank: '🥈' },
            { name: 'ዮናስ', score: '950', avatar: 'bg-orange-100 text-orange-600', initial: 'ዮ', rank: '🥉' },
          ].map((user) => (
            <div key={user.rank} className="flex items-center justify-between">
              <div className="flex items-center gap-3"><span className="text-xl w-7 text-center">{user.rank}</span><div className={`w-10 h-10 rounded-full ${user.avatar} flex items-center justify-center font-display font-bold text-lg`}>{user.initial}</div><span className="font-display font-bold text-slate-700 text-lg">{user.name}</span></div>
              <div className="flex items-center gap-1 bg-slate-50 px-3 py-1 rounded-full"><span className="font-sans font-bold text-slate-600 text-sm">{user.score}</span><Star size={12} className="text-yellow-500 fill-yellow-500" /></div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} className="flex items-center gap-2 font-display font-bold text-slate-500"><ArrowLeft size={19} /> ወደ ጨዋታዎች ተመለስ</button>;
}
