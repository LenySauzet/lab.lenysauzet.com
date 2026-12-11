import { Geist } from 'next/font/google';
import localFont from 'next/font/local';

const geist = Geist({ variable: '--font-display', subsets: ['latin'] });
const departureMono = localFont({ src: '../../public/fonts/DepartureMono-Regular.woff2', variable: '--font-mono' });

export const bodyClassName = `${geist.variable} ${departureMono.variable} font-display antialiased selection:bg-primary/15`;
