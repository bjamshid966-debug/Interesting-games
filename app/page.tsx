'use client';

import { useState } from 'react';
import { Gamepad2, ArrowLeft, Sparkles, Trophy, Heart } from 'lucide-react';
import HangmanGame from '@/components/games/HangmanGame';
import ShellGame from '@/components/games/ShellGame';
import RoadGame from '@/components/games/RoadGame';

type GameId = 'hangman' | 'shell' | 'road' | null;

type GameMeta = {
  id: Exclude<GameId, null>;
  title: string;
  tagline: string;
  description: string;
  emoji: string;
  gradient: string;
  accent: string;
  difficulty: string;
  icon: React.ReactNode;
};

const GAMES: GameMeta[] = [
  {
    id: 'hangman',
    title: 'Odamcha (Soz Topish)',
    tagline: 'Alfavit harflarini tanlab sozni toping',
    description:
      'Yashirin sozni topish uchun harflarni tanlang. 7 ta xato harfdan keyin odamcha osiladi. Aqlli tanlov qiling!',
    emoji: '🪢',
    gradient: 'from-sky-400 via-blue-500 to-indigo-600',
    accent: 'bg-sky-500',
    difficulty: 'Ortacha',
    icon: <Sparkles className="h-6 w-6" />,
  },
  {
    id: 'shell',
    title: 'Sharik Topish',
    tagline: 'Stakanlar aylanadi — sharikni kuzating',
    description:
      '3 yoki 5 ta stakan ichida bitta sharik yashiriladi. Stakanlar aralashtirilgandan keyin togrisini toping. Ehtiyot bo ling, tezlik oshadi!',
    emoji: '🥤',
    gradient: 'from-amber-400 via-orange-500 to-rose-500',
    accent: 'bg-orange-500',
    difficulty: 'Oson',
    icon: <Trophy className="h-6 w-6" />,
  },
  {
    id: 'road',
    title: 'Yoldan Otish',
    tagline: 'Yashirin sonlarni oching va yulga chiqing',
    description:
      'Yulda 15 ta yashirin son yashirilgan. Har birini ochib, kichikdan kattaga tartiblangan sonlarni toping va odamchani xavfsiz otkazing. Mashinalarga urilman!',
    emoji: '🚗',
    gradient: 'from-emerald-400 via-teal-500 to-cyan-600',
    accent: 'bg-emerald-500',
    difficulty: 'Qiziqarli',
    icon: <Heart className="h-6 w-6" />,
  },
];

export default function Home() {
  const [activeGame, setActiveGame] = useState<GameId>(null);

  if (activeGame) {
    const meta = GAMES.find((g) => g.id === activeGame)!;
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 bg-grid">
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
            <button
              onClick={() => setActiveGame(null)}
              className="group inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:shadow-md"
            >
              <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-0.5" />
              Oyinlar menusi
            </button>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{meta.emoji}</span>
              <span className="font-display text-lg font-semibold text-slate-800">
                {meta.title}
              </span>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
          {activeGame === 'hangman' && <HangmanGame />}
          {activeGame === 'shell' && <ShellGame />}
          {activeGame === 'road' && <RoadGame />}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100">
      {/* Decorative background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-sky-200/40 blur-3xl" />
        <div className="absolute right-0 top-40 h-80 w-80 rounded-full bg-orange-200/40 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
        {/* Hero */}
        <section className="text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-4 py-1.5 text-sm font-medium text-slate-600 shadow-sm backdrop-blur">
            <Gamepad2 className="h-4 w-4 text-sky-500" />
            3 ta qiziqarli oyin bir joyda
          </div>
          <h1 className="font-display text-5xl font-bold tracking-tight text-slate-900 sm:text-7xl">
            Odamcha{' '}
            <span className="bg-gradient-to-r from-sky-500 via-orange-500 to-emerald-500 bg-clip-text text-transparent">
              Oyinlari
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-balance text-lg text-slate-600">
            Soz topish, sharik topish va yoldan otish — barchasi bir saytda.
            Odamchani osishdan saqlang, sharikni kuzating va yoldan xavfsiz
            oting!
          </p>
          <div className="mt-8 flex items-center justify-center gap-3 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 shadow-sm ring-1 ring-slate-200">
              <span className="h-2 w-2 rounded-full bg-sky-500" /> 1 nafar uchun
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 shadow-sm ring-1 ring-slate-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Hech qanday
              registratsiyasiz
            </span>
          </div>
        </section>

        {/* Game cards */}
        <section className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GAMES.map((game, idx) => (
            <button
              key={game.id}
              onClick={() => setActiveGame(game.id)}
              style={{ animationDelay: `${idx * 80}ms` }}
              className="group animate-slide-up relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
            >
              {/* Gradient header */}
              <div
                className={`relative mb-5 flex h-32 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${game.gradient}`}
              >
                <div className="absolute inset-0 bg-dots opacity-30" />
                <span className="relative text-6xl drop-shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                  {game.emoji}
                </span>
                <div className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-sm">
                  {game.difficulty}
                </div>
              </div>

              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-xl font-semibold text-slate-900">
                  {game.title}
                </h3>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${game.accent} text-white shadow-sm transition-transform group-hover:rotate-12`}
                >
                  {game.icon}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-slate-500">
                {game.tagline}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {game.description}
              </p>

              <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-sky-600">
                Oynash
                <ArrowLeft className="h-4 w-4 rotate-180 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </section>

        {/* Footer */}
        <footer className="mt-16 text-center text-sm text-slate-400">
          <p>Odamcha Oyinlari — Next.js bilan yasaldi.</p>
        </footer>
      </div>
    </div>
  );
}
