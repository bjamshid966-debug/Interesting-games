'use client';

import { useState, useMemo, useCallback } from 'react';
import { RotateCcw, Heart, BookOpen, Lightbulb } from 'lucide-react';

const ALPHABET = [
  'A', 'B', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N',
  'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'X', 'Y', 'Z',
  "O'", "G'", 'SH', 'CH',
];

type WordEntry = { word: string; hint: string };

const WORDS: WordEntry[] = [
  { word: 'OLMA', hint: 'Meva — qizil yoki yashil' },
  { word: 'KITOB', hint: 'Oqib olish uchun' },
  { word: 'MAKTAB', hint: 'Bolalar oqadigan joy' },
  { word: 'OQOQ', hint: 'Suvda suzadigan qush' },
  { word: 'BOLALAR', hint: 'Kichkina odamlar' },
  { word: 'DARAXT', hint: 'Barglari bor, soy beradi' },
  { word: "G'ULOM", hint: 'Ism — erkak ismi' },
  { word: 'QOR', hint: 'Qishda yogadi, oq' },
  { word: 'QUYOSH', hint: 'Kunduzi osmonda charaqdaydi' },
  { word: 'OY', hint: 'Kechqurun osmonda chiqadi' },
  { word: 'SUW', hint: 'Ichimlik — suzadi' },
  { word: 'TORTA', hint: 'Oziq-ovqat — shirin' },
  { word: 'CHAQMOQ', hint: 'Yomgir bilan charqillaydi' },
  { word: 'KOMPYUTER', hint: 'Elektron moslama' },
  { word: 'TELEFON', hint: 'Boglanish uchun' },
  { word: 'DOSTON', hint: 'Ism yoki katta asar' },
  { word: 'BAHOR', hint: 'Yil fasli — gullar ochadi' },
  { word: 'QISH', hint: 'Yil fasli — sovuq' },
  { word: 'Yoz', hint: 'Yil fasli — issiq' },
  { word: 'KUZ', hint: 'Yil fasli — barglar tokiladi' },
  { word: 'OLCHA', hint: 'Meva — kichkina qizil' },
  { word: 'TARMOQ', hint: 'Internet — boglanish' },
  { word: 'SHAHAR', hint: 'Katta aholi punkti' },
  { word: 'QOY', hint: 'Hayvon — jun beradi' },
  { word: 'MUSHUK', hint: 'Uy hayvoni — mushukcha' },
  { word: 'IT', hint: 'Uy hayvoni — quvnoq' },
  { word: 'OT', hint: 'Uy hayvoni — chopadi' },
  { word: 'SIGIR', hint: 'Uy hayvoni — sut beradi' },
  { word: 'TOY', hint: 'Kichkina ot' },
  { word: 'QUSH', hint: 'Uchadigan hayvon' },
  { word: 'Baliq', hint: 'Suvda suzadi' },
  { word: 'KEMAN', hint: 'Suvda suzadigan vosita' },
  { word: 'UCHOQ', hint: 'Olov — issiqlik beradi' },
  { word: 'YULDUZ', hint: 'Kechqurun osmonda charaqdaydi' },
  { word: 'BULUT', hint: 'Osmonda suzadi' },
];

const MAX_WRONG = 7;

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function HangmanGame() {
  const [entry, setEntry] = useState<WordEntry>(() => pickRandom(WORDS));
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState<string[]>([]);

  const word = entry.word.toUpperCase();
  const wrongCount = wrong.length;
  const isWon = useMemo(
    () =>
      [...word].every((ch) => ch === ' ' || guessed.has(ch)),
    [word, guessed]
  );
  const isLost = wrongCount >= MAX_WRONG;
  const isOver = isWon || isLost;

  const guess = useCallback(
    (letter: string) => {
      if (isOver || guessed.has(letter) || wrong.includes(letter)) return;
      if (word.includes(letter)) {
        setGuessed((prev) => new Set(prev).add(letter));
      } else {
        setWrong((prev) => [...prev, letter]);
      }
    },
    [isOver, guessed, wrong, word]
  );

  const reset = useCallback(() => {
    setEntry(pickRandom(WORDS));
    setGuessed(new Set());
    setWrong([]);
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      {/* Left: Hangman drawing + status */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-slate-800">
            Odamcha
          </h2>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: MAX_WRONG }).map((_, i) => (
              <Heart
                key={i}
                className={`h-5 w-5 ${
                  i < MAX_WRONG - wrongCount
                    ? 'fill-rose-500 text-rose-500'
                    : 'text-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        <HangmanFigure wrongCount={wrongCount} isLost={isLost} isWon={isWon} />

        <div className="mt-4 flex items-center justify-center gap-2 text-sm">
          <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600">
            Xato: <span className="text-rose-500">{wrongCount}</span> / {MAX_WRONG}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600">
            Topilgan: <span className="text-emerald-600">{guessed.size}</span>
          </span>
        </div>
      </div>

      {/* Right: Word + alphabet */}
      <div className="flex flex-col gap-6">
        {/* Word display */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-500">
            <BookOpen className="h-4 w-4" />
            Topish kerak bolgan soz
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {[...word].map((ch, i) => {
              const revealed = guessed.has(ch) || isLost || ch === ' ';
              return (
                <span
                  key={i}
                  className={`flex h-12 w-10 items-center justify-center rounded-xl border-2 text-2xl font-bold sm:h-14 sm:w-12 sm:text-3xl ${
                    ch === ' '
                      ? 'border-transparent'
                      : revealed
                      ? ch === ' '
                        ? ''
                        : 'border-emerald-300 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-slate-50 text-slate-300'
                  }`}
                >
                  {revealed && ch !== ' ' ? ch : ''}
                </span>
              );
            })}
          </div>

          {/* Hint */}
          <div className="mt-5 flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-800 ring-1 ring-amber-200">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <span className="font-semibold">Maslahat:</span> {entry.hint}
            </span>
          </div>
        </div>

        {/* Alphabet */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-4 text-sm font-medium text-slate-500">
            Harfni tanlang
          </div>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-7">
            {ALPHABET.map((letter) => {
              const isGuessed = guessed.has(letter);
              const isWrong = wrong.includes(letter);
              const disabled = isGuessed || isWrong || isOver;
              return (
                <button
                  key={letter}
                  onClick={() => guess(letter)}
                  disabled={disabled}
                  className={`flex h-11 items-center justify-center rounded-xl text-sm font-bold transition-all sm:h-12 sm:text-base ${
                    isGuessed
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : isWrong
                      ? 'bg-rose-100 text-rose-400 line-through'
                      : disabled
                      ? 'bg-slate-100 text-slate-300'
                      : 'border border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600 hover:shadow-md active:translate-y-0'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Result overlay */}
      {isOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in">
          <div className="animate-pop-in max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl">
            <div className="mb-4 text-6xl">{isWon ? '🎉' : '💀'}</div>
            <h3 className="font-display text-2xl font-bold text-slate-900">
              {isWon ? 'Yutdingiz!' : 'Odamcha osildi'}
            </h3>
            <p className="mt-2 text-slate-600">
              Soz:{' '}
              <span className="font-bold text-slate-900">{word}</span>
            </p>
            <button
              onClick={reset}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-sky-500 px-6 py-3 font-semibold text-white shadow-lg shadow-sky-500/30 transition hover:bg-sky-600"
            >
              <RotateCcw className="h-4 w-4" />
              Yana oynash
            </button>
          </div>
        </div>
      )}

      {/* Reset button */}
      {!isOver && (
        <button
          onClick={reset}
          className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-lg transition hover:shadow-xl"
        >
          <RotateCcw className="h-4 w-4" />
          Qayta boshlash
        </button>
      )}
    </div>
  );
}

function HangmanFigure({
  wrongCount,
  isLost,
  isWon,
}: {
  wrongCount: number;
  isLost: boolean;
  isWon: boolean;
}) {
  return (
    <div
      className={`relative mx-auto flex h-64 items-center justify-center rounded-2xl bg-gradient-to-b from-sky-50 to-slate-50 sm:h-72 ${
        isLost ? 'animate-shake' : ''
      }`}
    >
      <svg
        viewBox="0 0 200 220"
        className="h-full w-full"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Gallows — always visible */}
        <g className="text-slate-700" strokeWidth="3">
          <line x1="20" y1="210" x2="100" y2="210" />
          <line x1="50" y1="210" x2="50" y2="20" />
          <line x1="50" y1="20" x2="140" y2="20" />
          <line x1="50" y1="50" x2="80" y2="20" />
          <line x1="140" y1="20" x2="140" y2="40" />
        </g>

        {/* Head */}
        {wrongCount >= 1 && (
          <circle
            cx="140"
            cy="55"
            r="15"
            className={`text-slate-800 ${isLost ? 'text-rose-500' : ''}`}
            strokeWidth="3"
          />
        )}
        {/* Body */}
        {wrongCount >= 2 && (
          <line
            x1="140"
            y1="70"
            x2="140"
            y2="130"
            className={isLost ? 'text-rose-500' : 'text-slate-800'}
            strokeWidth="3"
          />
        )}
        {/* Left arm */}
        {wrongCount >= 3 && (
          <line
            x1="140"
            y1="90"
            x2="115"
            y2="110"
            className={isLost ? 'text-rose-500' : 'text-slate-800'}
            strokeWidth="3"
          />
        )}
        {/* Right arm */}
        {wrongCount >= 4 && (
          <line
            x1="140"
            y1="90"
            x2="165"
            y2="110"
            className={isLost ? 'text-rose-500' : 'text-slate-800'}
            strokeWidth="3"
          />
        )}
        {/* Left leg */}
        {wrongCount >= 5 && (
          <line
            x1="140"
            y1="130"
            x2="120"
            y2="165"
            className={isLost ? 'text-rose-500' : 'text-slate-800'}
            strokeWidth="3"
          />
        )}
        {/* Right leg */}
        {wrongCount >= 6 && (
          <line
            x1="140"
            y1="130"
            x2="160"
            y2="165"
            className={isLost ? 'text-rose-500' : 'text-slate-800'}
            strokeWidth="3"
          />
        )}
        {/* Face (X eyes) — dead */}
        {wrongCount >= 7 && (
          <g className="text-rose-500" strokeWidth="2.5">
            <line x1="134" y1="50" x2="140" y2="56" />
            <line x1="140" y1="50" x2="134" y2="56" />
            <line x1="144" y1="50" x2="150" y2="56" />
            <line x1="150" y1="50" x2="144" y2="56" />
            <path d="M134 64 Q140 60 146 64" />
          </g>
        )}
        {/* Happy face — won */}
        {isWon && wrongCount < 7 && (
          <g className="text-emerald-500" strokeWidth="2.5">
            <circle cx="135" cy="53" r="1.5" fill="currentColor" />
            <circle cx="145" cy="53" r="1.5" fill="currentColor" />
            <path d="M132 60 Q140 66 148 60" />
          </g>
        )}
      </svg>

      {/* Floating decoration */}
      <div className="pointer-events-none absolute right-4 top-4 text-3xl opacity-40">
        {isWon ? '🎉' : isLost ? '💀' : '🪢'}
      </div>
    </div>
  );
}
