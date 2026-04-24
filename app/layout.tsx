import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import SmoothScroll from '@/components/SmoothScroll';

export const metadata: Metadata = {
  title: 'SkyZar — Find & Book Cheap Flights',
  description: 'Search hundreds of airlines and find the cheapest flight tickets to destinations worldwide. Best price guarantee.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppProvider>
          <SmoothScroll>
            {children}
          </SmoothScroll>
        </AppProvider>
      </body>
    </html>
  );
}
