import type { Metadata } from 'next';
import './globals.css';
import { IntroProvider } from '@/components/intro/IntroScreen';
import { LabProvider } from '@/context/LabContext';
import AppShell from '@/components/shell/AppShell';
import { PROJECT_CONFIG, INTRO_SESSION_STORAGE_KEY } from '@/config/project';

export const metadata: Metadata = {
  title: 'HACK LOGIC LAB | Nand to Tetris Capstone',
  description: `University Capstone Project: ${PROJECT_CONFIG.projectTitle}. Course: ${PROJECT_CONFIG.courseCode}, ${PROJECT_CONFIG.universityName}. HDL Computer, Two-Pass Python Assembler, and Software CPU Emulator.`,
};

const INTRO_PRE_PAINT_SCRIPT = `(function(){try{if(window.location.pathname==='/'&&!sessionStorage.getItem('${INTRO_SESSION_STORAGE_KEY}')){document.documentElement.setAttribute('data-intro-pending','1');setTimeout(function(){document.documentElement.removeAttribute('data-intro-pending');},2500);}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_PRE_PAINT_SCRIPT }} />
      </head>
      <body className="min-h-[100dvh] bg-bench text-ink antialiased selection:bg-signal-orange selection:text-white">
        <LabProvider>
          <IntroProvider>
            <AppShell>{children}</AppShell>
          </IntroProvider>
        </LabProvider>
      </body>
    </html>
  );
}
