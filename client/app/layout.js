import { Poppins } from 'next/font/google';
import { Toaster } from "react-hot-toast";
import ReduxProvider from '../components/ReduxProvider';
import Navbar from '../components/Navbar';
import './globals.css';

const poppins = Poppins({ 
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
});

export const metadata = {
  title: 'LinkUp',
  description: 'Discover people based on shared skills, interests, education and connections.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${poppins.className} bg-background min-h-screen text-foreground`}>
        <ReduxProvider>
          <Toaster position="bottom-center" />
          <Navbar />
          <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </ReduxProvider>
      </body>
    </html>
  );
}
