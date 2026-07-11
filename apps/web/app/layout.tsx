import './globals.css';
import type { Metadata } from 'next';
import { LanguageProvider } from './language';

export const metadata: Metadata = {
  title: 'WazuQuest',
  description: 'Gamified Wazuh learning platform'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
