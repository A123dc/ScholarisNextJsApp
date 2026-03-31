/* eslint-disable @typescript-eslint/no-unused-vars */
import { Space_Grotesk } from 'next/font/google';
import { Toaster } from "@/components/ui/sonner"
import localFont from 'next/font/local'
// import './globals.css';

import { SidebarProvider } from '@/context/SidebarContext';
import { ThemeProvider } from '@/context/ThemeContext';
import BarProvider from "@/context/BarContext";
import ToastProvider from '@/components/ui/ToastProvider';
import AcademicYearChangeOverlay from '@/components/layout/AcademicYearChangeOverlay';
import AcademicYearChangeHandler from '@/components/layout/AcademicYearChangeHandler';
import ProfileChangeOverlay from '@/components/layout/ProfileChangeOverlay';
import ProfileChangeHandler from '@/components/layout/ProfileChangeHandler';
import { QueryProvider } from '@/lib/react-query/QueryProvider';

const SpaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${SpaceGrotesk.className} dark:bg-gray-900 bg-gray-50`}>
      <QueryProvider>
        <BarProvider>
          <ThemeProvider>
            <ToastProvider>
              <SidebarProvider>{children}</SidebarProvider>
            </ToastProvider>
          </ThemeProvider>
          <Toaster />
        </BarProvider>
        <AcademicYearChangeOverlay />
        <AcademicYearChangeHandler />
        <ProfileChangeOverlay />
        <ProfileChangeHandler />
      </QueryProvider>
      </body>
    </html>
  );
}