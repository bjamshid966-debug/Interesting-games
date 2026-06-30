import './globals.css';
import type { Metadata } from 'next';
import { Inter, Fredoka } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const fredoka = Fredoka({
  subsets: ['latin'],
  variable: '--font-fredoka',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Odamcha Oyinlari — 3 ta Qiziqarli Oyin',
  description:
    'Odamcha (hangman), Sharik Topish va Yoldan Otish oyinlari jamlangan qiziqarli sayt.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uz">
      <body
        className={`${inter.variable} ${fredoka.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
