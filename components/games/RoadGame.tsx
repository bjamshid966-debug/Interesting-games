'use client';

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from 'react';
import {
  RotateCcw,
  Heart,
  Timer,
  Car,
  Target,
  Flag,
  HelpCircle,
} from 'lucide-react';

const TOTAL_NUMBERS = 15;
const TIME_PER_STEP = 10; // seconds
const MAX_LIVES = 3;
const CAR_COUNT = 6;

type CardState = 'hidden' | 'revealed' | 'matched' | 'wrong';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type CarPos = { lane: number; x: number; dir: 1 | -1; speed: number };

export default function RoadGame() {
  const [numbers, setNumbers] = useState<number[]>(() =>
    shuffle(Array.from({ length: TOTAL_NUMBERS }, (_, i) => i + 1))
  );
  const [cardStates, setCardStates] = useState<CardState[]>(
    Array(TOTAL_NUMBERS).fill('hidden')
  );
  const [target, setTarget] = useState(1);
  const [lives, setLives] = useState(MAX_LIVES);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_STEP);
  const [progress, setProgress] = useState(0); // 0..TOTAL_NUMBERS
  const [isOver, setIsOver] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [hitFlash, setHitFlash] = useState(false);
  const [cars, setCars] = useState<CarPos[]>([]);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const carsRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Initialize cars
  useEffect(() => {
    const initialCars: CarPos[] = Array.from(
      { length: CAR_COUNT },
      (_, i) => ({
        lane: i % 5,
        x: Math.random() * 100,
        dir: Math.random() > 0.5 ? 1 : -1,
        speed: 0.3 + Math.random() * 0.4,
      })
    );
    setCars(initialCars);

    carsRef.current = setInterval(() => {
      setCars((prev) =>
        prev.map((c) => {
          let nx = c.x + c.dir * c.speed;
          let ndir = c.dir;
          if (nx > 100) {
            nx = 100;
            ndir = -1;
          } else if (nx < 0) {
            nx = 0;
            ndir = 1;
          }
          return { ...c, x: nx, dir: ndir };
        })
      );
    }, 50);

    return () => {
      if (carsRef.current) clearInterval(carsRef.current);
    };
  }, []);

  // Countdown timer
  useEffect(() => {
    if (isOver) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 0.1) {
          handleTimeout();
          return TIME_PER_STEP;
        }
        return t - 0.1;
      });
    }, 100);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOver, target]);

  const handleTimeout = useCallback(() => {
    setLives((l) => {
      const nl = l - 1;
      if (nl <= 0) {
        setIsOver(true);
        setIsWon(false);
      }
      return nl;
    });
    setHitFlash(true);
    setTimeout(() => setHitFlash(false), 600);
  }, []);

  const handleClick = useCallback(
    (idx: number) => {
      if (isOver) return;
      if (cardStates[idx] === 'matched' || cardStates[idx] === 'revealed')
        return;

      const num = numbers[idx];
      if (num === target) {
        // Correct!
        setCardStates((prev) => {
          const next = [...prev];
          next[idx] = 'matched';
          return next;
        });
        const newTarget = target + 1;
        const newProgress = progress + 1;
        setTarget(newTarget);
        setProgress(newProgress);
        setTimeLeft(TIME_PER_STEP);
        if (newProgress >= TOTAL_NUMBERS) {
          setIsOver(true);
          setIsWon(true);
        }
      } else {
        // Wrong!
        setCardStates((prev) => {
          const next = [...prev];
          next[idx] = 'wrong';
          return next;
        });
        setTimeout(() => {
          setCardStates((prev) => {
            const next = [...prev];
            if (next[idx] === 'wrong') next[idx] = 'hidden';
            return next;
          });
        }, 700);
        setLives((l) => {
          const nl = l - 1;
          if (nl <= 0) {
            setIsOver(true);
            setIsWon(false);
          }
          return nl;
        });
        setHitFlash(true);
        setTimeout(() => setHitFlash(false), 600);
      }
    },
    [isOver, cardStates, numbers, target, progress]
  );

  const reset = useCallback(() => {
    setNumbers(shuffle(Array.from({ length: TOTAL_NUMBERS }, (_, i) => i + 1)));
    setCardStates(Array(TOTAL_NUMBERS).fill('hidden'));
    setTarget(1);
    setLives(MAX_LIVES);
    setTimeLeft(TIME_PER_STEP);
    setProgress(0);
    setIsOver(false);
    setIsWon(false);
    setHitFlash(false);
  }, []);

  const timePct = useMemo(
    () => Math.max(0, Math.min(100, (timeLeft / TIME_PER_STEP) * 100)),
    [timeLeft]
  );

  const personLane = TOTAL_NUMBERS - progress; // from bottom
  const progressPct = (progress / TOTAL_NUMBERS) * 100;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      {/* Left: Road + status */}
      <div className="flex flex-col gap-6">
        {/* Status bar */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {Array.from({ length: MAX_LIVES }).map((_, i) => (
                <Heart
                  key={i}
                  className={`h-5 w-5 ${
                    i < lives
                      ? 'fill-rose-500 text-rose-500'
                      : 'text-slate-200'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <Target className="h-4 w-4" />
              Keyingi: <span className="font-bold">{target}</span>
            </div>
          </div>

          {/* Timer */}
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1">
                <Timer className="h-3.5 w-3.5" />
                Vaqt
              </span>
              <span
                className={`tabular-nums ${
                  timeLeft < 3 ? 'text-rose-500' : 'text-slate-600'
                }`}
              >
                {timeLeft.toFixed(1)}s
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-100 ${
                  timeLeft < 3
                    ? 'bg-rose-500'
                    : timeLeft < 6
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${timePct}%` }}
              />
            </div>
          </div>

          {/* Progress */}
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Yoldan otish</span>
              <span>
                {progress} / {TOTAL_NUMBERS}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Road */}
        <div
          className={`relative overflow-hidden rounded-3xl border border-slate-200 shadow-sm transition-all ${
            hitFlash ? 'animate-shake ring-4 ring-rose-400/50' : ''
          }`}
        >
          {/* Sky / finish */}
          <div className="relative h-12 bg-gradient-to-b from-emerald-300 to-emerald-200">
            <div className="absolute inset-0 flex items-center justify-center gap-2 text-sm font-bold text-emerald-800">
              <Flag className="h-4 w-4" />
              FINISH
            </div>
          </div>

          {/* Road */}
          <div className="relative h-72 bg-slate-700 sm:h-80">
            {/* Lane dividers */}
            <div className="absolute inset-0 flex flex-col justify-around">
              {Array.from({ length: TOTAL_NUMBERS - 1 }).map((_, i) => (
                <div
                  key={i}
                  className="h-px w-full bg-white/30"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(90deg, rgba(255,255,255,0.5) 0 24px, transparent 24px 48px)',
                  }}
                />
              ))}
            </div>

            {/* Cars */}
            {cars.map((car, i) => {
              const laneTop =
                (car.lane / 5) * 100; // distribute across 5 zones
              return (
                <div
                  key={i}
                  className="absolute transition-all duration-75"
                  style={{
                    top: `${20 + laneTop * 0.6}%`,
                    left: `${car.x}%`,
                    transform: `translateX(-50%) scaleX(${car.dir})`,
                  }}
                >
                  <div className="flex h-8 w-12 items-center justify-center rounded-md bg-gradient-to-r from-slate-900 to-slate-700 text-white shadow-lg sm:h-10 sm:w-14">
                    <Car className="h-5 w-5" />
                  </div>
                </div>
              );
            })}

            {/* Person */}
            <div
              className="absolute left-1/2 -translate-x-1/2 transition-all duration-500"
              style={{
                bottom: `${(progress / TOTAL_NUMBERS) * 88}%`,
              }}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-amber-400 to-orange-500 text-xl shadow-lg sm:h-12 sm:w-12 ${
                  hitFlash ? 'animate-shake' : isWon ? 'animate-pop-in' : ''
                }`}
              >
                {isWon ? '🎉' : hitFlash ? '💥' : '🧍'}
              </div>
            </div>

            {/* Hit flash overlay */}
            {hitFlash && (
              <div className="absolute inset-0 bg-rose-500/20 animate-fade-in" />
            )}
          </div>

          {/* Start */}
          <div className="relative h-10 bg-gradient-to-t from-slate-300 to-slate-200">
            <div className="absolute inset-0 flex items-center justify-center gap-2 text-sm font-bold text-slate-600">
              <Flag className="h-4 w-4 rotate-180" />
              START
            </div>
          </div>
        </div>
      </div>

      {/* Right: Number cards */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-slate-800">
            Yashirin sonlar
          </h2>
          <div className="flex items-center gap-1.5 text-sm text-slate-500">
            <HelpCircle className="h-4 w-4" />
            {target}-sonni toping
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {numbers.map((num, idx) => {
            const state = cardStates[idx];
            return (
              <button
                key={idx}
                onClick={() => handleClick(idx)}
                disabled={isOver || state === 'matched'}
                className={`relative flex h-20 items-center justify-center rounded-2xl text-2xl font-bold transition-all sm:h-24 sm:text-3xl ${
                  state === 'matched'
                    ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-md'
                    : state === 'wrong'
                    ? 'animate-shake bg-rose-500 text-white'
                    : state === 'revealed'
                    ? 'bg-slate-100 text-slate-400'
                    : isOver
                    ? 'bg-slate-100 text-slate-300'
                    : 'cursor-pointer border-2 border-slate-200 bg-gradient-to-br from-slate-700 to-slate-800 text-white hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg active:translate-y-0'
                }`}
              >
                {state === 'matched' ? (
                  num
                ) : state === 'wrong' ? (
                  num
                ) : state === 'hidden' && !isOver ? (
                  <span className="text-2xl opacity-70">?</span>
                ) : (
                  num
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
          <p className="font-semibold text-slate-700">Qoidalar:</p>
          <ul className="mt-1.5 space-y-1">
            <li>• Sonlarni 1 dan 15 gacha tartibda oching</li>
            <li>• Har bir son uchun 10 soniya vaqt beriladi</li>
            <li>• Notoqri sonni bossangiz, odamchaga mashina uradi</li>
            <li>• 3 ta jon — ehtiyot bo ling!</li>
          </ul>
        </div>

        <button
          onClick={reset}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-3 font-semibold text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-600"
        >
          <RotateCcw className="h-4 w-4" />
          Qayta boshlash
        </button>
      </div>

      {/* Result overlay */}
      {isOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in">
          <div className="animate-pop-in max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl">
            <div className="mb-4 text-6xl">{isWon ? '🏆' : '💥'}</div>
            <h3 className="font-display text-2xl font-bold text-slate-900">
              {isWon ? 'Yutdingiz!' : 'Oyin tugadi'}
            </h3>
            <p className="mt-2 text-slate-600">
              {isWon
                ? `Tabriklaymiz! Yoldan xavfsiz otdingiz.`
                : `Progress: ${progress} / ${TOTAL_NUMBERS}. Yana urinib koring!`}
            </p>
            <button
              onClick={reset}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-3 font-semibold text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-600"
            >
              <RotateCcw className="h-4 w-4" />
              Yana oynash
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
