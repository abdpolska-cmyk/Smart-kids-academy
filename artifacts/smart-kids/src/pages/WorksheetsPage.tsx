import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, ClipboardList, Printer, RotateCcw } from 'lucide-react';

type SubjectId = 'amharic' | 'hisab' | 'maths' | 'english' | 'science';

interface WorksheetQuestion {
  prompt: string;
  choices: string[];
  answer: string;
}

interface WorksheetSubject {
  id: SubjectId;
  title: string;
  subtitle: string;
  icon: string;
  from: string;
  to: string;
  shadow: string;
  worksheets: WorksheetQuestion[][];
}

const WORKSHEETS_PER_SUBJECT = 10;
const QUESTIONS_PER_WORKSHEET = 10;
const AMHARIC_FAMILIES = [
  'ሀሁሂሃሄህሆ', 'ለሉሊላሌልሎ', 'ሐሑሒሓሔሕሖ', 'መሙሚማሜምሞ',
  'ሠሡሢሣሤሥሦ', 'ረሩሪራሬርሮ', 'ሰሱሲሳሴስሶ', 'ሸሹሺሻሼሽሾ',
  'ቀቁቂቃቄቅቆ', 'በቡቢባቤብቦ', 'ተቱቲታቴትቶ', 'ቸቹቺቻቼችቾ',
  'ኀኁኂኃኄኅኆ', 'ነኑኒናኔንኖ', 'ኘኙኚኛኜኝኞ',
].map((family) => Array.from(family));
const ENGLISH_ALPHABET = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
const ENGLISH_WORDS = [
  'Apple', 'Ball', 'Cat', 'Dog', 'Egg', 'Fish', 'Goat', 'Hat', 'Igloo', 'Jam',
  'Kite', 'Lion', 'Moon', 'Nose', 'Orange', 'Pig', 'Queen', 'Rain', 'Sun', 'Tree',
  'Umbrella', 'Van', 'Water', 'Xylophone', 'Yo-yo', 'Zebra',
];

function makeChoices(answer: string, distractors: string[], seed: number) {
  const choices = Array.from(new Set([answer, ...distractors])).slice(0, 3);
  const shift = seed % choices.length;
  return [...choices.slice(shift), ...choices.slice(0, shift)];
}

function splitIntoWorksheets(questions: WorksheetQuestion[]) {
  return Array.from({ length: WORKSHEETS_PER_SUBJECT }, (_, index) =>
    questions.slice(index * QUESTIONS_PER_WORKSHEET, (index + 1) * QUESTIONS_PER_WORKSHEET),
  );
}

function createAmharicWorksheets() {
  const letters = AMHARIC_FAMILIES.flatMap((family) => family).slice(0, 100);
  const questions = letters.map((letter, index) => {
    const familyIndex = Math.floor(index / 7);
    const formIndex = index % 7;
    const family = AMHARIC_FAMILIES[familyIndex];
    const nextFamily = AMHARIC_FAMILIES[(familyIndex + 1) % AMHARIC_FAMILIES.length];
    return {
      prompt: `ፊደሉን አግኝ: ${letter}`,
      choices: makeChoices(letter, [family[(formIndex + 1) % 7], nextFamily[formIndex]], index),
      answer: letter,
    };
  });
  return splitIntoWorksheets(questions);
}

function createNumberWorksheets(isAmharic: boolean) {
  const questions = Array.from({ length: WORKSHEETS_PER_SUBJECT * QUESTIONS_PER_WORKSHEET }, (_, index) => {
    const worksheetNumber = Math.floor(index / QUESTIONS_PER_WORKSHEET) + 1;
    const questionNumber = index % QUESTIONS_PER_WORKSHEET;
    const seed = index + worksheetNumber;
    const number = 1 + (seed % 10);
    let prompt = '';
    let answer = '';
    let distractors: string[] = [];

    if (questionNumber === 0) {
      prompt = isAmharic ? `ቁጥር ${number}ን አግኝ።` : `Find the number ${number}.`;
      answer = String(number);
      distractors = number === 1
        ? ['2', '3']
        : number === 10
          ? ['9', '8']
          : [String(number - 1), String(number + 1)];
    } else if (questionNumber === 1) {
      const current = 1 + (seed % 9);
      prompt = isAmharic ? `ከ${current} በኋላ ምን ይመጣል?` : `What number comes after ${current}?`;
      answer = String(current + 1);
      distractors = [String(current), String(current + 2)];
    } else if (questionNumber === 2) {
      prompt = isAmharic ? `ፖሞቹን ቁጠር: ${'🍎'.repeat(number)} ስንት ናቸው?` : `Count the apples: ${'🍎'.repeat(number)} How many?`;
      answer = String(number);
      distractors = number === 1 ? ['2', '3'] : number === 10 ? ['9', '8'] : [String(number - 1), String(number + 1)];
    } else if (questionNumber === 3) {
      const first = 1 + (seed % 4);
      const second = 1 + (worksheetNumber % 3);
      const sum = first + second;
      prompt = `${first} + ${second} = ?`;
      answer = String(sum);
      distractors = [String(sum - 1), String(sum + 1)];
    } else if (questionNumber === 4) {
      const smallest = 1 + (seed % 8);
      prompt = isAmharic ? 'የትኛው ቁጥር ትልቅ ነው?' : 'Which number is bigger?';
      answer = String(smallest + 2);
      distractors = [String(smallest), String(smallest + 1)];
    } else if (questionNumber === 5) {
      const start = 1 + (seed % 8);
      prompt = isAmharic ? `${start}, __, ${start + 2}. የጎደለው ቁጥር ስንት ነው?` : `${start}, __, ${start + 2}. What number is missing?`;
      answer = String(start + 1);
      distractors = [String(start), String(start + 2)];
    } else if (questionNumber === 6) {
      const current = 2 + (seed % 9);
      prompt = isAmharic ? `ከ${current} በፊት ምን ይመጣል?` : `What number comes before ${current}?`;
      answer = String(current - 1);
      distractors = [String(current), String(current === 2 ? 4 : current - 2)];
    } else if (questionNumber === 7) {
      const count = 1 + (seed % 5);
      prompt = isAmharic ? `ኮከቦቹን ቁጠር: ${'⭐'.repeat(count)} ስንት ናቸው?` : `Count the stars: ${'⭐'.repeat(count)} How many?`;
      answer = String(count);
      distractors = count === 1 ? ['2', '3'] : [String(count - 1), String(count + 1)];
    } else if (questionNumber === 8) {
      const morePrompt = isAmharic ? 'የትኛው ቡድን ብዙ ነው?' : 'Which group has more?';
      prompt = `${morePrompt} 🍎🍎  or  🍓🍓🍓`;
      answer = isAmharic ? 'እንጆሪ' : 'Strawberries';
      distractors = isAmharic ? ['ፖም', 'እኩል'] : ['Apples', 'The same'];
    } else {
      const smallest = 1 + (seed % 8);
      prompt = isAmharic ? 'የትኛው ቁጥር ትንሽ ነው?' : 'Which number is smaller?';
      answer = String(smallest);
      distractors = [String(smallest + 1), String(smallest + 2)];
    }

    const choices = makeChoices(answer, distractors, seed);
    return { prompt, choices, answer };
  });
  return splitIntoWorksheets(questions);
}

function createEnglishWorksheets() {
  const questions = Array.from({ length: WORKSHEETS_PER_SUBJECT * QUESTIONS_PER_WORKSHEET }, (_, index) => {
    const letterIndex = index % ENGLISH_ALPHABET.length;
    const letter = ENGLISH_ALPHABET[letterIndex];
    const previousIndex = Math.max(0, letterIndex - 1);
    const nextIndex = Math.min(ENGLISH_ALPHABET.length - 1, letterIndex + 1);
    const neighborIndices: [number, number] = letterIndex === 0
      ? [1, 2]
      : letterIndex === ENGLISH_ALPHABET.length - 1
        ? [24, 23]
        : [letterIndex - 1, letterIndex + 1];
    const previous = ENGLISH_ALPHABET[previousIndex];
    const next = ENGLISH_ALPHABET[nextIndex];
    const word = ENGLISH_WORDS[letterIndex];
    const wordBefore = ENGLISH_WORDS[neighborIndices[0]];
    const wordAfter = ENGLISH_WORDS[neighborIndices[1]];
    const neighborLetters = neighborIndices.map((neighborIndex) => ENGLISH_ALPHABET[neighborIndex]);
    const questionType = index % 10;
    let prompt: string;
    let answer: string;
    let distractors: string[];

    if (questionType === 0) {
      prompt = `Find the letter ${letter}.`;
      answer = letter;
      distractors = neighborLetters;
    } else if (questionType === 1) {
      prompt = `Which letter starts “${word}”?`;
      answer = letter;
      distractors = neighborLetters;
    } else if (questionType === 2) {
      prompt = `Which big letter matches little ${letter.toLowerCase()}?`;
      answer = letter;
      distractors = neighborLetters;
    } else if (questionType === 3) {
      if (letterIndex === ENGLISH_ALPHABET.length - 1) {
        prompt = 'What letter comes before Z?';
        answer = previous;
        distractors = [letter, ENGLISH_ALPHABET[letterIndex - 2]];
      } else {
        prompt = `What letter comes after ${letter}?`;
        answer = next;
        distractors = [letter, ENGLISH_ALPHABET[Math.min(25, letterIndex + 2)]];
      }
    } else if (questionType === 4) {
      prompt = `Find the little letter for ${letter}.`;
      answer = letter.toLowerCase();
      distractors = neighborLetters.map((neighbor) => neighbor.toLowerCase());
    } else if (questionType === 5) {
      prompt = `Which word starts with ${letter}?`;
      answer = word;
      distractors = [wordBefore, wordAfter];
    } else if (questionType === 6) {
      prompt = `Find the letter that starts “${word}”.`;
      answer = letter;
      distractors = neighborLetters;
    } else if (questionType === 7) {
      if (letterIndex === 0) {
        prompt = 'A, __, C. Which letter is missing?';
        answer = 'B';
        distractors = ['A', 'C'];
      } else if (letterIndex === ENGLISH_ALPHABET.length - 1) {
        prompt = 'X, __, Z. Which letter is missing?';
        answer = 'Y';
        distractors = ['X', 'Z'];
      } else {
        prompt = `${previous}, __, ${next}. Which letter is missing?`;
        answer = letter;
        distractors = [previous, next];
      }
    } else if (questionType === 8) {
      prompt = `Find little ${letter.toLowerCase()}.`;
      answer = letter.toLowerCase();
      distractors = neighborLetters.map((neighbor) => neighbor.toLowerCase());
    } else {
      prompt = `Which letter starts “${word}”?`;
      answer = letter;
      distractors = neighborLetters;
    }

    return { prompt, choices: makeChoices(answer, distractors, index), answer };
  });
  return splitIntoWorksheets(questions);
}

type ScienceFact = { prompt: string; answer: string; distractors: [string, string] };

const SCIENCE_TOPICS: ScienceFact[][] = [
  [
    { prompt: 'ለማየት ምን እንጠቀማለን?', answer: '👀 ዓይን', distractors: ['👂 ጆሮ', '👃 አፍንጫ'] },
    { prompt: 'ድምፅ ለመስማት ምን እንጠቀማለን?', answer: '👂 ጆሮ', distractors: ['👀 ዓይን', '✋ እጅ'] },
    { prompt: 'ሽታ ለማሽተት ምን እንጠቀማለን?', answer: '👃 አፍንጫ', distractors: ['👂 ጆሮ', '🦶 እግር'] },
    { prompt: 'ምግብን ለመቅመስ ምን እንጠቀማለን?', answer: '👅 ምላስ', distractors: ['👀 ዓይን', '✋ እጅ'] },
    { prompt: 'በምን እንራመዳለን?', answer: '🦶 እግር', distractors: ['👂 ጆሮ', '👃 አፍንጫ'] },
    { prompt: 'እጃችንን ለማጨብጨብ ምን እንጠቀማለን?', answer: '✋ እጅ', distractors: ['🦶 እግር', '👀 ዓይን'] },
  ],
  [
    { prompt: '“ሚያው” የሚለው ድምፅ የሚያሰማው ማን ነው?', answer: '🐱 ድመት', distractors: ['🐄 ላም', '🦁 አንበሳ'] },
    { prompt: '“ሙ” የሚለው ድምፅ የሚያሰማው ማን ነው?', answer: '🐄 ላም', distractors: ['🐶 ውሻ', '🐱 ድመት'] },
    { prompt: '“ውፍ ውፍ” የሚለው ድምፅ የሚያሰማው ማን ነው?', answer: '🐶 ውሻ', distractors: ['🐄 ላም', '🦆 ዳክዬ'] },
    { prompt: 'ከእነዚህ ውስጥ የዱር እንስሳ የትኛው ነው?', answer: '🦁 አንበሳ', distractors: ['🐱 ድመት', '🐄 ላም'] },
    { prompt: 'የሚበር እንስሳ የትኛው ነው?', answer: '🐦 ወፍ', distractors: ['🐟 ዓሣ', '🐄 ላም'] },
    { prompt: 'በውሃ ውስጥ የሚኖረው የትኛው ነው?', answer: '🐟 ዓሣ', distractors: ['🐱 ድመት', '🐶 ውሻ'] },
  ],
  [
    { prompt: 'የበሰለ ሙዝ ምን ቀለም ነው?', answer: '🟡 ቢጫ', distractors: ['🔵 ሰማያዊ', '🔴 ቀይ'] },
    { prompt: 'ሣር ምን ቀለም ነው?', answer: '🟢 አረንጓዴ', distractors: ['🔵 ሰማያዊ', '🟣 ሐምራዊ'] },
    { prompt: 'ሰማይ በፀሐይ ቀን ምን ቀለም ነው?', answer: '🔵 ሰማያዊ', distractors: ['🟢 አረንጓዴ', '🔴 ቀይ'] },
    { prompt: 'ቲማቲም ምን ቀለም ነው?', answer: '🔴 ቀይ', distractors: ['🔵 ሰማያዊ', '🟡 ቢጫ'] },
    { prompt: 'ወተት ምን ቀለም ነው?', answer: '⚪ ነጭ', distractors: ['⚫ ጥቁር', '🟢 አረንጓዴ'] },
    { prompt: 'ብርቱካን ምን ቀለም ነው?', answer: '🟠 ብርቱካናማ', distractors: ['🔵 ሰማያዊ', '⚫ ጥቁር'] },
  ],
  [
    { prompt: 'ከእነዚህ ውስጥ ፍራፍሬ የትኛው ነው?', answer: '🍌 ሙዝ', distractors: ['👟 ጫማ', '⚽ ኳስ'] },
    { prompt: 'ከእነዚህ ውስጥ አትክልት የትኛው ነው?', answer: '🥕 ካሮት', distractors: ['🍌 ሙዝ', '📘 መጽሐፍ'] },
    { prompt: 'ጣፋጭ ፍራፍሬ የትኛው ነው?', answer: '🍎 ፖም', distractors: ['🧦 ካልሲ', '🪑 ወንበር'] },
    { prompt: 'የምንበላው አትክልት የትኛው ነው?', answer: '🥬 ጎመን', distractors: ['✏️ እርሳስ', '👒 ኮፍያ'] },
    { prompt: 'ጭማቂ ለመስራት የሚጠቅመው የትኛው ነው?', answer: '🍊 ብርቱካን', distractors: ['👟 ጫማ', '🧸 አሻንጉሊት'] },
    { prompt: 'ከዛፍ ላይ የሚበቅለው ፍራፍሬ የትኛው ነው?', answer: '🥭 ማንጎ', distractors: ['📏 መለኪያ', '🧼 ሳሙና'] },
  ],
  [
    { prompt: 'ሸሚዝ የት እንለብሳለን?', answer: '👕 በሰውነት', distractors: ['🦶 በእግር', '👂 በጆሮ'] },
    { prompt: 'ጫማ የት እንለብሳለን?', answer: '👟 በእግር', distractors: ['🧤 በእጅ', '🎩 በራስ'] },
    { prompt: 'ኮፍያ የት እንለብሳለን?', answer: '🧢 በራስ', distractors: ['🦶 በእግር', '✋ በእጅ'] },
    { prompt: 'ቀዝቃዛ ቀን ምን እንለብሳለን?', answer: '🧥 ኮት', distractors: ['🩳 ቁምጣ', '🩱 የመዋኛ ልብስ'] },
    { prompt: 'ካልሲ የት እንለብሳለን?', answer: '🧦 በእግር', distractors: ['🎩 በራስ', '👕 በሰውነት'] },
    { prompt: 'እጃችንን ከብርድ የሚጠብቀው ምንድን ነው?', answer: '🧤 ጓንት', distractors: ['👟 ጫማ', '🧢 ኮፍያ'] },
  ],
  [
    { prompt: 'በምን እንጽፋለን?', answer: '✏️ እርሳስ', distractors: ['🥄 ማንኪያ', '👟 ጫማ'] },
    { prompt: 'ታሪክ ለማንበብ ምን እንጠቀማለን?', answer: '📘 መጽሐፍ', distractors: ['🧦 ካልሲ', '🥣 ሳህን'] },
    { prompt: 'ለመቀመጥ ምን እንጠቀማለን?', answer: '🪑 ወንበር', distractors: ['✏️ እርሳስ', '🧼 ሳሙና'] },
    { prompt: 'ለመተኛት የት እንተኛለን?', answer: '🛏️ አልጋ', distractors: ['📘 መጽሐፍ', '🪑 ወንበር'] },
    { prompt: 'እጅ ለመታጠብ ምን እንጠቀማለን?', answer: '🧼 ሳሙና', distractors: ['🖍️ ክሬዮን', '⚽ ኳስ'] },
    { prompt: 'ምግብ ለመብላት ምን እንጠቀማለን?', answer: '🥄 ማንኪያ', distractors: ['📏 መለኪያ', '🧢 ኮፍያ'] },
  ],
  [
    { prompt: 'ኳስ የምትመስለው ቅርጽ የትኛው ነው?', answer: '⚪ ክብ', distractors: ['🔺 ሶስት ማዕዘን', '⬜ ካሬ'] },
    { prompt: 'አራት እኩል ጎኖች ያሉት ቅርጽ የትኛው ነው?', answer: '⬜ ካሬ', distractors: ['⚪ ክብ', '🔺 ሶስት ማዕዘን'] },
    { prompt: 'የጣሪያ ጫፍ የሚመስለው ቅርጽ የትኛው ነው?', answer: '🔺 ሶስት ማዕዘን', distractors: ['⚪ ክብ', '⬜ ካሬ'] },
    { prompt: 'መጽሐፍ ብዙ ጊዜ የሚመስለው ቅርጽ የትኛው ነው?', answer: '▭ አራት ማዕዘን', distractors: ['⚪ ክብ', '🔺 ሶስት ማዕዘን'] },
    { prompt: 'ማዕዘን የሌለው ቅርጽ የትኛው ነው?', answer: '⚪ ክብ', distractors: ['⬜ ካሬ', '🔺 ሶስት ማዕዘን'] },
    { prompt: 'መስኮት የሚመስለው ቅርጽ የትኛው ነው?', answer: '⬜ ካሬ', distractors: ['⚪ ክብ', '🔺 ሶስት ማዕዘን'] },
  ],
  [
    { prompt: 'ፀሐይ ብዙ ጊዜ መቼ ትወጣለች?', answer: '☀️ በቀን', distractors: ['🌙 በሌሊት', '🌧️ በዝናብ'] },
    { prompt: 'ዝናብ ሲዘንብ ምን እንጠቀማለን?', answer: '☂️ ጃንጥላ', distractors: ['🕶️ መነጽር', '🥄 ማንኪያ'] },
    { prompt: 'ተክል ለማደግ ምን ይፈልጋል?', answer: '💧 ውሃ', distractors: ['👟 ጫማ', '⚽ ኳስ'] },
    { prompt: 'ኮከቦችን ብዙ ጊዜ መቼ እናያለን?', answer: '🌙 በሌሊት', distractors: ['☀️ በቀን', '🌧️ በዝናብ'] },
    { prompt: 'ደመና የት ይታያል?', answer: '☁️ በሰማይ', distractors: ['🛏️ በአልጋ', '👟 በጫማ'] },
    { prompt: 'በአትክልት ላይ የሚበቅለው ምንድን ነው?', answer: '🌼 አበባ', distractors: ['📘 መጽሐፍ', '🧦 ካልሲ'] },
  ],
];

function createScienceWorksheets() {
  const questions = Array.from({ length: WORKSHEETS_PER_SUBJECT * QUESTIONS_PER_WORKSHEET }, (_, index) => {
    const worksheetNumber = Math.floor(index / QUESTIONS_PER_WORKSHEET);
    const questionNumber = index % QUESTIONS_PER_WORKSHEET;
    const topicIndex = questionNumber % SCIENCE_TOPICS.length;
    const repeatIndex = Math.floor(questionNumber / SCIENCE_TOPICS.length);
    const topic = SCIENCE_TOPICS[topicIndex];
    const fact = topic[(worksheetNumber * 2 + repeatIndex) % topic.length];
    return {
      prompt: fact.prompt,
      choices: makeChoices(fact.answer, fact.distractors, index),
      answer: fact.answer,
    };
  });
  return splitIntoWorksheets(questions);
}

const WORKSHEETS: WorksheetSubject[] = [
  {
    id: 'amharic',
    title: 'አማርኛ',
    subtitle: 'የፊደል እና ቃላት ልምምድ',
    icon: 'ሀ',
    from: '#fda4af',
    to: '#e11d48',
    shadow: '#9f1239',
    worksheets: createAmharicWorksheets(),
  },
  {
    id: 'hisab',
    title: 'ሒሳብ',
    subtitle: 'ቁጥር መቁጠር እና ቀላል መደመር',
    icon: '፩',
    from: '#c4b5fd',
    to: '#7c3aed',
    shadow: '#5b21b6',
    worksheets: createNumberWorksheets(true),
  },
  {
    id: 'maths',
    title: 'Maths',
    subtitle: 'Numbers 1–10 and easy sums',
    icon: '＋',
    from: '#93c5fd',
    to: '#2563eb',
    shadow: '#1d4ed8',
    worksheets: createNumberWorksheets(false),
  },
  {
    id: 'english',
    title: 'English',
    subtitle: 'Letters, sounds and first words',
    icon: 'A',
    from: '#f9a8d4',
    to: '#db2777',
    shadow: '#9d174d',
    worksheets: createEnglishWorksheets(),
  },
  {
    id: 'science',
    title: 'አጠቃላይ ሳይንስ',
    subtitle: 'Colors, body parts, animals and food',
    icon: '🔬',
    from: '#86efac',
    to: '#16a34a',
    shadow: '#15803d',
    worksheets: createScienceWorksheets(),
  },
];

if (WORKSHEETS.some((subject) => (
  subject.worksheets.length !== WORKSHEETS_PER_SUBJECT
  || subject.worksheets.some((worksheet) => (
    worksheet.length !== QUESTIONS_PER_WORKSHEET
    || worksheet.some((question) => (
      question.choices.length !== 3
      || new Set(question.choices).size !== 3
      || !question.choices.includes(question.answer)
    ))
  ))
))) {
  throw new Error('Each worksheet must have 10 questions, and every question must have three unique choices including its answer.');
}

function SubjectIcon({ subject, size = 64 }: { subject: WorksheetSubject; size?: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-[22px] font-display font-extrabold text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        background: `linear-gradient(145deg, ${subject.from}, ${subject.to})`,
        boxShadow: `0 ${size * 0.1}px 0 ${subject.shadow}, 0 ${size * 0.15}px ${size * 0.28}px ${subject.shadow}55`,
      }}
      aria-hidden="true"
    >
      {subject.icon}
    </div>
  );
}

export default function WorksheetsPage() {
  const [mode, setMode] = useState<'practice' | 'printable'>('practice');
  const [selectedSubjectId, setSelectedSubjectId] = useState<SubjectId | null>(null);
  const [selectedWorksheetNumber, setSelectedWorksheetNumber] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isChecked, setIsChecked] = useState(false);
  const subject = WORKSHEETS.find((item) => item.id === selectedSubjectId);
  const questions = subject && selectedWorksheetNumber !== null
    ? subject.worksheets[selectedWorksheetNumber - 1] ?? []
    : [];
  const score = questions.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0);

  const chooseSubject = (id: SubjectId) => {
    setSelectedSubjectId(id);
    setSelectedWorksheetNumber(null);
    setAnswers({});
    setIsChecked(false);
  };

  const chooseWorksheet = (number: number) => {
    setSelectedWorksheetNumber(number);
    setAnswers({});
    setIsChecked(false);
  };

  const returnToSubjects = () => {
    setSelectedSubjectId(null);
    setSelectedWorksheetNumber(null);
    setAnswers({});
    setIsChecked(false);
  };

  const returnToWorksheets = () => {
    setSelectedWorksheetNumber(null);
    setAnswers({});
    setIsChecked(false);
  };

  const selectMode = (nextMode: 'practice' | 'printable') => {
    setMode(nextMode);
    setSelectedSubjectId(null);
    setSelectedWorksheetNumber(null);
    setAnswers({});
    setIsChecked(false);
  };

  const resetWorksheet = () => {
    setAnswers({});
    setIsChecked(false);
  };

  return (
    <div className="worksheet-screen min-h-full">
      <AnimatePresence mode="wait">
        {!subject ? (
          <motion.section
            key={`worksheet-subjects-${mode}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -24 }}
            className="flex min-h-full flex-col"
          >
            <header className="px-6 pb-5 pt-6">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                <ClipboardList size={26} strokeWidth={2.5} />
              </div>
              <h1 className="font-display text-3xl font-bold text-slate-800">Worksheets 📝</h1>
              <p className="mt-1 font-sans text-sm font-semibold text-slate-500">
                Easy activities for kindergarten.
              </p>
              <div className="mt-5 grid grid-cols-2 rounded-[18px] bg-white/80 p-1.5 shadow-sm" role="tablist" aria-label="Worksheet type">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'practice'}
                  onClick={() => selectMode('practice')}
                  className={`min-h-11 rounded-[14px] px-2 font-display text-sm font-extrabold transition-colors ${
                    mode === 'practice' ? 'bg-blue-500 text-white shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Practice
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'printable'}
                  onClick={() => selectMode('printable')}
                  className={`min-h-11 rounded-[14px] px-2 font-display text-sm font-extrabold transition-colors ${
                    mode === 'printable' ? 'bg-amber-400 text-amber-950 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Printable Worksheet
                </button>
              </div>
            </header>
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 pb-28">
              {WORKSHEETS.map((item, index) => (
                <motion.button
                  key={item.id}
                  type="button"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => chooseSubject(item.id)}
                  className="flex w-full items-center gap-4 rounded-[26px] border bg-white/95 p-4 text-left shadow-sm"
                  style={{ borderColor: `${item.from}88` }}
                >
                  <SubjectIcon subject={item} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-lg font-bold leading-tight text-slate-800">{item.title}</span>
                    <span className="mt-1 block font-sans text-xs font-semibold text-slate-500">{item.subtitle}</span>
                    <span className="mt-2 inline-flex rounded-full px-2.5 py-1 font-sans text-[10px] font-extrabold" style={{ background: `${item.to}18`, color: item.to }}>
                      {mode === 'practice' ? '10 worksheets · 100 questions' : 'Choose a worksheet to print'}
                    </span>
                  </span>
                  <span className="text-2xl font-bold text-slate-300" aria-hidden="true">›</span>
                </motion.button>
              ))}
            </div>
          </motion.section>
        ) : selectedWorksheetNumber === null ? (
          <motion.section
            key={`worksheet-levels-${subject.id}-${mode}`}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            className="flex min-h-full flex-col px-5 pb-28 pt-6"
          >
            <button
              type="button"
              onClick={returnToSubjects}
              className="mb-5 inline-flex items-center gap-2 font-display font-bold text-slate-600"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm">
                <ArrowLeft size={18} />
              </span>
              All subjects
            </button>
            <div className="mb-5 flex items-center gap-4 rounded-[24px] p-4" style={{ background: `linear-gradient(135deg, ${subject.from}44, white)` }}>
              <SubjectIcon subject={subject} size={58} />
              <div className="min-w-0">
                <h1 className="font-display text-2xl font-bold leading-tight text-slate-800">{subject.title}</h1>
                <p className="mt-1 font-sans text-xs font-semibold text-slate-500">
                  Choose Worksheet 1–10 · 10 easy questions each
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {subject.worksheets.map((worksheet, index) => (
                <motion.button
                  key={`${subject.id}-worksheet-${index + 1}`}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => chooseWorksheet(index + 1)}
                  className="flex min-h-28 flex-col items-center justify-center rounded-[22px] border bg-white p-3 text-center shadow-sm"
                  style={{ borderColor: `${subject.from}88` }}
                >
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-full font-display text-lg font-extrabold text-white"
                    style={{ background: `linear-gradient(135deg, ${subject.from}, ${subject.to})` }}
                  >
                    {index + 1}
                  </span>
                  <span className="mt-2 font-display text-sm font-extrabold text-slate-800">
                    Worksheet {index + 1}
                  </span>
                  <span className="mt-0.5 font-sans text-[11px] font-semibold text-slate-500">
                    {worksheet.length} easy questions
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.section>
        ) : mode === 'printable' ? (
          <motion.section
            key={`printable-${subject.id}-${selectedWorksheetNumber}`}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            className="flex flex-col px-5 pb-8 pt-6"
          >
            <div className="worksheet-print-hide mb-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={returnToWorksheets}
                className="inline-flex items-center gap-2 font-display font-bold text-slate-600"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm">
                  <ArrowLeft size={18} />
                </span>
                All worksheets
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-amber-400 px-4 py-2.5 font-sans text-xs font-extrabold text-amber-950 shadow-sm"
              >
                <Printer size={15} /> Print worksheet
              </button>
            </div>

            <article className="worksheet-print-sheet rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="border-b-2 border-slate-800 pb-4">
                <p className="font-sans text-xs font-extrabold uppercase tracking-widest text-slate-500">Smart Kids Academy</p>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-slate-900">{subject.title} Worksheet {selectedWorksheetNumber}</h1>
                <p className="mt-1 font-sans text-sm font-semibold text-slate-600">{subject.subtitle}</p>
                <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3 font-sans text-sm font-semibold text-slate-700">
                  <p>Name: <span className="worksheet-writing-line" /></p>
                  <p>Grade: <span className="worksheet-writing-line" /></p>
                  <p className="col-span-2">Date: <span className="worksheet-writing-line worksheet-writing-line-short" /></p>
                </div>
              </div>
              <p className="mb-4 mt-4 font-sans text-sm font-bold text-slate-700">Look and circle one answer.</p>
              <ol className="flex flex-col gap-5">
                {questions.map((question, index) => (
                  <li key={`print-${subject.id}-${selectedWorksheetNumber}-${index}`} className="worksheet-print-question">
                    <p className="font-display text-base font-bold leading-snug text-slate-900">
                      <span className="mr-2">{index + 1}.</span>{question.prompt}
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 pl-1">
                      {question.choices.map((choice) => (
                        <div key={choice} className="flex items-center gap-2 font-sans text-sm font-semibold text-slate-800">
                          <span className="inline-block h-4 w-4 shrink-0 rounded-full border-2 border-slate-600" aria-hidden="true" />
                          <span>{choice}</span>
                        </div>
                      ))}
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-7 border-t border-slate-200 pt-3 text-right font-sans text-xs font-semibold text-slate-500">Keep learning and keep trying!</p>
            </article>
          </motion.section>
        ) : (
          <motion.section
            key={`worksheet-${subject.id}-${selectedWorksheetNumber}`}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            className="flex flex-col"
          >
            <header className="px-5 pb-5 pt-6">
              <button
                type="button"
                onClick={returnToWorksheets}
                className="worksheet-print-hide mb-5 inline-flex items-center gap-2 font-display font-bold text-slate-600"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm">
                  <ArrowLeft size={18} />
                </span>
                All worksheets
              </button>
              <div className="flex items-center gap-4 rounded-[24px] p-4" style={{ background: `linear-gradient(135deg, ${subject.from}44, white)` }}>
                <SubjectIcon subject={subject} size={58} />
                <div className="min-w-0">
                  <p className="font-sans text-xs font-bold uppercase tracking-wide text-slate-500">
                    Worksheet {selectedWorksheetNumber} of {WORKSHEETS_PER_SUBJECT}
                  </p>
                  <h1 className="font-display text-2xl font-bold leading-tight text-slate-800">{subject.title}</h1>
                  <p className="mt-1 font-sans text-xs font-semibold text-slate-500">{subject.subtitle}</p>
                </div>
              </div>
              <div className="worksheet-print-hide mt-4 flex items-center justify-between gap-2">
                <p className="font-sans text-xs font-semibold text-slate-500">Tap one answer.</p>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-2 font-sans text-xs font-extrabold text-slate-600 shadow-sm"
                >
                  <Printer size={14} /> Print
                </button>
              </div>
            </header>

            <div className="flex flex-col gap-3 px-5 pb-28">
              {questions.map((question, index) => {
                const selectedAnswer = answers[index];
                const correct = selectedAnswer === question.answer;
                return (
                  <article key={`${subject.id}-${index}`} className="worksheet-question rounded-[22px] border border-slate-100 bg-white p-4 shadow-sm">
                    <h2 className="font-display text-base font-bold leading-snug text-slate-800">
                      <span className="mr-2 text-slate-400">{index + 1}.</span>{question.prompt}
                    </h2>
                    <div className="mt-3 flex flex-col gap-2">
                      {question.choices.map((choice) => {
                        const isSelected = selectedAnswer === choice;
                        const isCorrectChoice = isChecked && choice === question.answer;
                        const isWrongSelection = isChecked && isSelected && !correct;
                        return (
                          <button
                            key={choice}
                            type="button"
                            disabled={isChecked}
                            onClick={() => setAnswers((current) => ({ ...current, [index]: choice }))}
                            className={`flex min-h-11 items-center justify-between rounded-[14px] border px-3 py-2 text-left font-sans text-sm font-bold transition-colors ${
                              isCorrectChoice
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                : isWrongSelection
                                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                                  : isSelected
                                    ? 'border-blue-300 bg-blue-50 text-blue-800'
                                    : 'border-slate-100 bg-slate-50 text-slate-700'
                            }`}
                          >
                            <span>{choice}</span>
                            {isCorrectChoice && <Check size={17} className="shrink-0 text-emerald-600" />}
                          </button>
                        );
                      })}
                    </div>
                    {isChecked && !correct && (
                      <p className="mt-2 font-sans text-xs font-bold text-rose-600">
                        Correct answer: {question.answer}
                      </p>
                    )}
                  </article>
                );
              })}

              {isChecked && (
                <div className="rounded-[22px] border border-emerald-200 bg-emerald-50 p-4 text-center">
                  <p className="font-display text-lg font-extrabold text-emerald-800">
                    {score === questions.length ? 'Excellent work! 🎉' : 'Worksheet complete! 🌟'}
                  </p>
                  <p className="mt-1 font-sans text-sm font-bold text-emerald-700">
                    Score: {score} / {questions.length}
                  </p>
                </div>
              )}

              <div className="worksheet-print-hide mt-1 flex gap-3">
                {isChecked ? (
                  <button
                    type="button"
                    onClick={resetWorksheet}
                    className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-[16px] bg-white font-display font-bold text-slate-700 shadow-sm"
                  >
                    <RotateCcw size={17} /> Try again
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={Object.keys(answers).length !== questions.length}
                    onClick={() => setIsChecked(true)}
                    className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-[16px] font-display font-bold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-45"
                    style={{ background: `linear-gradient(135deg, ${subject.from}, ${subject.to})`, boxShadow: `0 4px 0 ${subject.shadow}` }}
                  >
                    <Check size={18} /> Check answers
                  </button>
                )}
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
