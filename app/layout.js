import { Bricolage_Grotesque, Source_Sans_3 } from 'next/font/google';
import AuthProvider from '@/components/AuthProvider';
import Navbar from '@/components/Navbar';
import './globals.css';

const heading = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-heading' });
const body = Source_Sans_3({ subsets: ['latin'], variable: '--font-body' });

export const metadata = {
  title: 'Cognora | Online course enrollment',
  description: 'Find a course, pay online and track your progress.',
};

export const viewport = { themeColor: '#14213d' };

export default function RootLayout({ children }) {
  return (
    // Browser extensions can add attributes to <html> before React loads; ignore that on this tag only.
    <html lang="en" className={`${heading.variable} ${body.variable}`} suppressHydrationWarning>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <AuthProvider>
          <Navbar />
          <main id="main" className="container">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
