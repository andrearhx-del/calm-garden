import Providers from '../components/Providers';
import AppShell from '../components/AppShell';
import './globals.css';
import { AudioProvider } from '@/context/AudioContext';
import ThemeSyncWatcher from '../components/ThemeSyncWatcher'; // <-- We will create this below

export const metadata = {
  title: 'Calm Garden',
  description: 'Grow calm. Grow you.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-calm-bg text-calm-text transition-colors duration-300">
        <Providers>
          {/* This client child script runs underneath Providers so it can access useSession smoothly */}
          <ThemeSyncWatcher /> 
          
          <AudioProvider>
            <AppShell>
              {children}
            </AppShell>
          </AudioProvider>
        </Providers>
      </body>
    </html>
  );
}