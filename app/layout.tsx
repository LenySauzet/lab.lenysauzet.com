import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import localFont from 'next/font/local';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const signature = localFont({
  src: './fonts/Signature-December.otf',
  display: 'swap',
  variable: '--font-signature',
});

export const metadata: Metadata = {
  title: 'The Lab of Lény Sauzet',
  description:
    "Hi I'm Lény, and this is my lab. This is a dedicated space for my technical experiments, creative coding, and real-time 3D explorations. From complex shaders to React Three Fiber demos, this is where I push the boundaries of the web, test new ideas, and share my most interactive prototypes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${signature.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
