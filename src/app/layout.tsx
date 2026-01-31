import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Interactive TED Video Platform',
  description: 'Learn from TED talks with interactive activities, AI discussions, and gesture recognition',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-black text-white antialiased">
        <div className="flex flex-col min-h-screen">
          <header className="border-b border-gray-800 bg-ted-dark">
            <div className="container mx-auto px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-ted-red rounded-lg flex items-center justify-center font-bold text-xl">
                  T
                </div>
                <span className="text-xl font-semibold">Interactive Learning</span>
              </div>
              <nav className="flex items-center gap-6">
                <a href="/" className="hover:text-ted-red transition-colors">Home</a>
                <a href="/library" className="hover:text-ted-red transition-colors">Video Library</a>
                <a href="/editor" className="hover:text-ted-red transition-colors">Create</a>
                <a href="/progress" className="hover:text-ted-red transition-colors">My Progress</a>
              </nav>
            </div>
          </header>
          <main className="flex-1">
            {children}
          </main>
          <footer className="border-t border-gray-800 py-6 text-center text-gray-500 text-sm">
            Interactive TED Video Learning Platform - Powered by AI
          </footer>
        </div>
      </body>
    </html>
  );
}
