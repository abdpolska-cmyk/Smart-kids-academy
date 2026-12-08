import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, RotateCcw, Shuffle } from 'lucide-react';

import catPicture from '@assets/generated_images/puzzle-cat.jpg';
import fruitPicture from '@assets/generated_images/puzzle-fruit.jpg';
import clothesPicture from '@assets/generated_images/puzzle-clothes.jpg';
import letterPicture from '@assets/generated_images/puzzle-letters.jpg';

export interface PicturePuzzle {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  tint: string;
}

export const IMAGE_PUZZLES: PicturePuzzle[] = [
  { id: 'cat', title: 'Cat', subtitle: 'Put the kitten picture together', image: catPicture, tint: '#dbeafe' },
  { id: 'fruit', title: 'Fruit', subtitle: 'Complete the fruit bowl', image: fruitPicture, tint: '#dcfce7' },
  { id: 'clothes', title: 'Clothes', subtitle: 'Put the clothes in order', image: clothesPicture, tint: '#f3e8ff' },
  { id: 'letters', title: 'Letters', subtitle: 'Complete the alphabet blocks', image: letterPicture, tint: '#ffedd5' },
];

const SOLVED_TILES = [0, 1, 2, -1];

function getNeighbors(index: number) {
  const row = Math.floor(index / 2);
  const column = index % 2;
  const neighbors: number[] = [];
  if (row > 0) neighbors.push(index - 2);
  if (row < 1) neighbors.push(index + 2);
  if (column > 0) neighbors.push(index - 1);
  if (column < 1) neighbors.push(index + 1);
  return neighbors;
}

function createShuffledTiles() {
  let tiles = [...SOLVED_TILES];
  do {
    tiles = [...SOLVED_TILES];
    let blankIndex = 3;
    for (let move = 0; move < 6; move += 1) {
      const choices = getNeighbors(blankIndex);
      const nextIndex = choices[Math.floor(Math.random() * choices.length)];
      [tiles[blankIndex], tiles[nextIndex]] = [tiles[nextIndex], tiles[blankIndex]];
      blankIndex = nextIndex;
    }
  } while (tiles.every((tile, index) => tile === SOLVED_TILES[index]));

  return tiles;
}

function areAdjacent(first: number, second: number) {
  return getNeighbors(first).includes(second);
}

export default function ImagePuzzleGame({ onBack }: { onBack: () => void }) {
  const [selectedPuzzle, setSelectedPuzzle] = useState<PicturePuzzle | null>(null);
  const [tiles, setTiles] = useState<number[]>(SOLVED_TILES);
  const [moves, setMoves] = useState(0);

  const startPuzzle = (picture: PicturePuzzle) => {
    setSelectedPuzzle(picture);
    setTiles(createShuffledTiles());
    setMoves(0);
  };

  const returnToPictures = () => {
    setSelectedPuzzle(null);
    setMoves(0);
  };

  const moveTile = (position: number) => {
    const blankPosition = tiles.indexOf(-1);
    if (!areAdjacent(position, blankPosition)) return;
    const nextTiles = [...tiles];
    [nextTiles[position], nextTiles[blankPosition]] = [nextTiles[blankPosition], nextTiles[position]];
    setTiles(nextTiles);
    setMoves((current) => current + 1);
  };

  const isSolved = tiles.every((tile, index) => tile === SOLVED_TILES[index]);

  return (
    <div className="min-h-full px-5 pb-28 pt-5">
      {!selectedPuzzle ? (
        <>
          <button type="button" onClick={onBack} className="mb-5 inline-flex items-center gap-2 font-display font-bold text-slate-500">
            <ArrowLeft size={19} /> ወደ ጨዋታዎች ተመለስ
          </button>
          <h1 className="font-display text-2xl font-extrabold text-slate-800">Picture puzzles 🧩</h1>
          <p className="mt-1 font-sans text-sm font-semibold text-slate-500">Pick a picture and put the 4 pieces together.</p>

          <div className="mt-5 grid grid-cols-2 gap-4">
            {IMAGE_PUZZLES.map((picture, index) => (
              <motion.button
                key={picture.id}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => startPuzzle(picture)}
                className="overflow-hidden rounded-[24px] border border-slate-100 bg-white text-left shadow-sm"
              >
                <img src={picture.image} alt={picture.title} className="aspect-square w-full object-cover" />
                <span className="block px-3 pb-3 pt-2 font-display text-base font-extrabold text-slate-800">{picture.title}</span>
              </motion.button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="mb-5 flex items-center justify-between gap-3">
            <button type="button" onClick={returnToPictures} className="inline-flex items-center gap-2 font-display font-bold text-slate-500">
              <ArrowLeft size={19} /> Pictures
            </button>
            <button
              type="button"
              onClick={() => startPuzzle(selectedPuzzle)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 font-sans text-xs font-extrabold text-slate-600 shadow-sm"
            >
              <Shuffle size={14} /> Shuffle
            </button>
          </div>

          <div className="rounded-[26px] border border-slate-100 bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
              <h1 className="font-display text-xl font-extrabold text-slate-800">{selectedPuzzle.title} puzzle</h1>
                <p className="mt-0.5 font-sans text-xs font-semibold text-slate-500">{selectedPuzzle.subtitle}</p>
              </div>
              <span className="rounded-full px-3 py-1.5 font-sans text-xs font-extrabold text-slate-700" style={{ background: selectedPuzzle.tint }}>
                Moves: {moves}
              </span>
            </div>

            <div className="mx-auto grid aspect-square w-full max-w-[310px] grid-cols-2 gap-1.5 rounded-[18px] bg-slate-100 p-1.5">
              {tiles.map((tile, position) => {
                if (tile === -1) {
                  return (
                    <div
                      key="empty-space"
                      role="img"
                      aria-label="Empty puzzle space"
                      className="aspect-square rounded-[12px] border-2 border-dashed border-slate-300 bg-slate-200/70"
                    />
                  );
                }

                const blankPosition = tiles.indexOf(-1);
                const canMove = areAdjacent(position, blankPosition);
                const row = Math.floor(tile / 2);
                const column = tile % 2;
                return (
                  <button
                    key={tile}
                    type="button"
                    aria-label={`Picture piece ${tile + 1}${canMove ? ', tap to slide' : ''}`}
                    disabled={!canMove || isSolved}
                    onClick={() => moveTile(position)}
                    className={`aspect-square overflow-hidden rounded-[12px] bg-cover transition-transform ${
                      canMove ? 'cursor-pointer ring-2 ring-white hover:scale-[0.98]' : 'cursor-default'
                    }`}
                    style={{
                      backgroundImage: `url("${selectedPuzzle.image}")`,
                      backgroundSize: '200% 200%',
                      backgroundPosition: `${column * 100}% ${row * 100}%`,
                    }}
                  />
                );
              })}
            </div>

            <p className="mt-3 text-center font-sans text-xs font-semibold text-slate-500">
              Tap the picture piece beside the empty space.
            </p>
          </div>

          {isSolved && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="mt-4 rounded-[24px] border border-emerald-200 bg-emerald-50 p-4 text-center"
            >
              <CheckCircle2 size={34} className="mx-auto text-emerald-600" />
              <h2 className="mt-2 font-display text-xl font-extrabold text-emerald-800">Picture complete! Great job!</h2>
              <p className="mt-1 font-sans text-sm font-bold text-emerald-700">Solved in {moves} moves.</p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => startPuzzle(selectedPuzzle)}
                  className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[14px] bg-emerald-600 px-3 font-display font-bold text-white"
                >
                  <RotateCcw size={16} /> Play again
                </button>
                <button
                  type="button"
                  onClick={returnToPictures}
                  className="min-h-11 flex-1 rounded-[14px] bg-white px-3 font-display font-bold text-slate-700 shadow-sm"
                >
                  Choose picture
                </button>
              </div>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
