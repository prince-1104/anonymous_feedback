import type { Metadata, Viewport } from 'next';
import { Archivo, Courier_Prime } from 'next/font/google';
import './globals.css';
import AuthProvider from '@/context/AuthProvider';
import { Toaster } from 'sonner'; 
import { Analytics } from "@vercel/analytics/next"

const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
});
const courierPrime = Courier_Prime({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-courier-prime',
});

export const metadata: Metadata = {
  title: 'True Feedback',
  description: 'Real feedback from real people.',
};

export const viewport: Viewport = {
  themeColor: '#bfd8e8',
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={`${archivo.variable} ${courierPrime.variable}`}>
      <AuthProvider>
        <body className="min-h-screen">
          {children}
          <Analytics/>
          <Toaster position="top-center" richColors /> 
        </body>
      </AuthProvider>
    </html>
  );
}
