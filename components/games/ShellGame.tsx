'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { RotateCcw, Trophy, Eye, Zap } from 'lucide-react';

type Phase = 'idle' | 'reveal' | 'shuffle' | 'guess' | 'result';
type CupCount = 3 | 5;

const SHUFFLE_STEPS: Record<CupCount, number> = { 3: 6, 5: 10 };

export default function ShellGame() {
  const [cupCount, setCupCount] = useState<CupCount>(3);
  const [phase, setPhase] = useState<Phase>('idle');
  const [ballIndex, setBallIndex] = useState(0);
  const [positions, setPositions] = useState<number[]>([]);
  const [guessedIndex, setGuessedIndex] = useState<number | null>(null);
  const [won, setWon] = useState<boolean | null>(null);
  const [score, setScore] = useState({ wins: 0, losses: 0 });
  const [streak, setStreak] = useState(0);
  const [round, setRound] = useState(0);
  const [shuffleSpeed, setShuffleSpeed] = useState(700);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const init = useCallback(
    (count: CupCount) => {
      clearTimers();
      setCupCount(count);
      setPositions(Array.from({ length: count }, (_, i) => i));
      setBallIndex(Math.floor(Math.random() * count));
      setGuessedIndex(null);
      setWon(null);
      setPhase('reveal');
      const t = setTimeout(() => startShuffle(count), 1400);
      timers.current.push(t);
    },
    [clearTimers]
  );

  const startShuffle = useCallback(
    (count: CupCount) => {
      setPhase('shuffle');
      let current = Array.from({ length: count }, (_, i) => i);
      let currentBall = ballIndex;
      const steps = SHUFFLE_STEPS[count];
      let step = 0;

      const doStep = () => {
        if (step >= steps) {
          setPhase('guess');
          return;
        }
        // Pick two distinct indices to swap
        const a = Math.floor(Math.random() * count);
        let b = Math.floor(Math.random() * count);
        while (b === a) b = Math.floor(Math.random() * count);

        const newPositions = [...current];
        [newPositions[a], newPositions[b]] = [
          newPositions[b],
          newPositions[a],
        ];
        // Track where the ball goes
        if (currentBall === a) currentBall = b;
        else if (currentBall === b) currentBall = a;

        current = newPositions;
        setPositions(newPositions);
        setBallIndex(currentBall);
        step++;
        const speed = Math.max(280, shuffleSpeed - step * 25);
        const t = setTimeout(doStep, speed);
        timers.current.push(t);
      };
      doStep();
    },
    [ballIndex, shuffleSpeed]
  );

  const handleGuess = useCallback(
    (slotIndex: number) => {
      if (phase !== 'guess') return;
      setGuessedIndex(slotIndex);
      const isWin = slotIndex === ballIndex;
      setWon(isWin);
      setPhase('result');
      setScore((s) =>
        isWin
          ? { ...s, wins: s.wins + 1 }
          : { ...s, losses: s.losses + 1 }
      );
      setStreak((st) => (isWin ? st + 1 : 0));
      const t = setTimeout(() => {
        setPhase('idle');
        setGuessedIndex(null);
        setWon(null);
      }, 2200);
      timers.current.push(t);
    },
    [phase, ballIndex]
  );

  // Auto-start on mount
  useEffect(() => {
    init(3);
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const winRate =
    score.wins + score.losses > 0
      ? Math.round((score.wins / (score.wins + score.losses)) * 100)
      : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      {/* Game stage */}
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-b from-amber-50 via-orange-50 to-rose-50 p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-slate-800">
            Sharik Topish
          </h2>
          <div className="flex items-center gap-2 text-sm">
            <span className="rounded-full bg-white/80 px-3 py-1 font-medium text-slate-600 shadow-sm">
              Round: <span className="text-orange-600">{round}</span>
            </span>
            <span className="rounded-full bg-white/80 px-3 py-1 font-medium text-slate-600 shadow-sm">
              Streak: <span className="text-emerald-600">{streak}🔥</span>
            </span>
          </div>
        </div>

        {/* Stage */}
        <div className="relative h-80 overflow-hidden rounded-2xl bg-gradient-to-b from-amber-100/60 to-orange-100/40 sm:h-96">
          {/* Table */}
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-b from-amber-200/50 to-amber-300/40" />
          <div className="absolute bottom-24 left-0 right-0 h-px bg-amber-300/40" />

          {/* Cups */}
          <div className="absolute inset-x-0 bottom-24 flex items-end justify-center gap-3 px-4 sm:gap-6">
            {positions.map((origIndex, slotIndex) => {
              const isBallHere = origIndex === ballIndex;
              const showBall =
                isBallHere &&
                (phase === 'reveal' ||
                  (phase === 'result' && guessedIndex === slotIndex));
              const isPicked = guessedIndex === slotIndex;
              const isWinner = phase === 'result' && isBallHere;
              const isLoser = phase === 'result' && isPicked && !won;
              return (
                <button
                  key={slotIndex}
                  onClick={() => handleGuess(slotIndex)}
                  disabled={phase !== 'guess'}
                  className={`group relative flex flex-col items-center transition-all duration-500 ${
                    phase === 'shuffle' ? 'animate-pulse' : ''
                  } ${
                    isWinner
                      ? 'animate-pop-in'
                      : isLoser
                      ? 'animate-shake'
                      : ''
                  }`}
                  style={{
                    transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                >
                  {/* Ball under cup */}
                  <div
                    className={`absolute -bottom-1 h-7 w-7 rounded-full bg-gradient-to-br from-rose-400 to-red-600 shadow-lg transition-opacity duration-300 ${
                      showBall ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{
                      boxShadow:
                        'inset -2px -2px 4px rgba(0,0,0,0.3), 0 4px 8px rgba(0,0,0,0.2)',
                    }}
                  />
                  {/* Cup */}
                  <div
                    className={`relative h-28 w-20 sm:h-32 sm:w-24 transition-all duration-300 ${
                      phase === 'guess'
                        ? 'cursor-pointer hover:-translate-y-2'
                        : ''
                    } ${isWinner ? '-translate-y-3' : ''}`}
                  >
                    <svg
                      viewBox="0 0 80 110"
                      className={`h-full w-full drop-shadow-md transition-colors ${
                        isWinner
                          ? 'text-emerald-500'
                          : isLoser
                          ? 'text-rose-400'
                          : 'text-orange-700'
                      }`}
                      fill="currentColor"
                    >
                      <path d="M8 8 L72 8 L68 95 Q68 102 60 102 L20 102 Q12 102 12 95 Z" />
                      <path
                        d="M8 8 L72 8 L70 18 L10 18 Z"
                        className="fill-black/20"
                      />
                      <ellipse
                        cx="40"
                        cy="14"
                        rx="32"
                        ry="6"
                        className="fill-orange-800/40"
                      />
                    </svg>
                  </div>
                  {/* Slot label */}
                  <div
                    className={`mt-2 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                      isWinner
                        ? 'bg-emerald-500 text-white'
                        : isLoser
                        ? 'bg-rose-500 text-white'
                        : 'bg-white/70 text-slate-500'
                    }`}
                  >
                    {slotIndex + 1}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Phase indicator */}
          <div className="absolute left-1/2 top-4 -translate-x-1/2">
            <PhaseBadge phase={phase} won={won} />
          </div>
        </div>

        {/* Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => {
              setRound((r) => r + 1);
              init(3);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/30 transition hover:bg-orange-600"
          >
            <RotateCcw className="h-4 w-4" />
            3 stakan
          </button>
          <button
            onClick={() => {
              setRound((r) => r + 1);
              init(5);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:bg-rose-600"
          >
            <RotateCcw className="h-4 w-4" />
            5 stakan
          </button>
        </div>
      </div>

      {/* Side panel */}
      <div className="flex flex-col gap-6">
        {/* Score */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-4 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            <h3 className="font-display text-lg font-semibold text-slate-800">
              Natijalar
            </h3>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <Stat label="Yutish" value={score.wins} color="text-emerald-600" />
            <Stat label="Maglubiyat" value={score.losses} color="text-rose-500" />
            <Stat label="Foiz" value={`${winRate}%`} color="text-sky-600" />
          </div>
          <div className="mt-4 rounded-2xl bg-slate-50 p-3 text-center text-sm text-slate-600">
            Ketma-ket yutish: <span className="font-bold">{streak}</span>
          </div>
        </div>

        {/* Difficulty */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-4 flex items-center gap-2">
            <Zap className="h-5 w-5 text-orange-500" />
            <h3 className="font-display text-lg font-semibold text-slate-800">
              Tezlik
            </h3>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Sekin', value: 900 },
              { label: 'Ortacha', value: 600 },
              { label: 'Tez', value: 350 },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setShuffleSpeed(opt.value)}
                className={`rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  shuffleSpeed === opt.value
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* How to play */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-3 flex items-center gap-2">
            <Eye className="h-5 w-5 text-sky-500" />
            <h3 className="font-display text-lg font-semibold text-slate-800">
              Qanday oynaladi
            </h3>
          </div>
          <ol className="space-y-2 text-sm text-slate-600">
            <li className="flex gap-2">
              <span className="font-bold text-orange-500">1.</span> Sharik
              stakan ostida korsatiladi.
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-orange-500">2.</span> Stakanlar
              aralashtiriladi — kuzating!
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-orange-500">3.</span> Sharik
              qaysi stakanda — tanlang.
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}

function PhaseBadge({
  phase,
  won,
}: {
  phase: Phase;
  won: boolean | null;
}) {
  let text = '';
  let cls = '';
  if (phase === 'reveal') {
    text = '👀 Sharikni eslab qoling';
    cls = 'bg-sky-500/90 text-white';
  } else if (phase === 'shuffle') {
    text = '🌀 Aralashtirish...';
    cls = 'bg-orange-500/90 text-white animate-pulse';
  } else if (phase === 'guess') {
    text = '🎯 Sharik qayerda?';
    cls = 'bg-emerald-500/90 text-white animate-pulse-ring';
  } else if (phase === 'result') {
    text = won ? '🎉 Topdingiz!' : '❌ Adashdingiz';
    cls = won
      ? 'bg-emerald-500 text-white'
      : 'bg-rose-500 text-white';
  }
  return (
    <div
      className={`rounded-full px-4 py-1.5 text-sm font-semibold shadow-lg backdrop-blur transition-all ${cls}`}
    >
      {text}
    </div>
  );
}

function Stat({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3">
      <div className={`font-display text-2xl font-bold ${color}`}>{value}</div>
      <div className="mt-0.5 text-xs text-slate-500">{label}</div>
    </div>
  );
}
