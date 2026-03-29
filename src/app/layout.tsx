import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Link from 'next/link';
import { BrainCircuit, BookType, LayoutDashboard } from 'lucide-react';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Anki-Lite | AI Interview Coach',
  description: 'AI-driven spaced repetition for extreme geeks.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen flex antialiased bg-[#09090b] text-zinc-100`}>
        {/* Sidebar */}
        <aside className="w-64 flex-shrink-0 border-r border-zinc-800 bg-[#09090b]/50 backdrop-blur-3xl flex flex-col p-6 z-20 hidden md:flex">
          <div className="flex items-center gap-3 mb-10 text-primary">
            <BrainCircuit size={28} />
            <h1 className="text-2xl font-bold tracking-tighter text-zinc-50">Anki<span className="text-primary">Lite</span></h1>
          </div>
          <nav className="flex flex-col gap-2">
            <NavItem href="/" icon={<LayoutDashboard size={20} />} label="Dashboard" />
            <NavItem href="/topics" icon={<BookType size={20} />} label="Topic Studio" />
            <NavItem href="/review" icon={<BrainCircuit size={20} />} label="Focus Room" />
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 relative overflow-y-auto w-full">
           {/* Ambient background glow */}
          <div className="fixed inset-0 pointer-events-none z-0">
             <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] mix-blend-screen opacity-50 translate-x-1/2 -translate-y-1/2" />
             <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px] mix-blend-screen opacity-30 -translate-x-1/3 translate-y-1/3" />
          </div>
          <div className="relative z-10 p-8 min-h-full">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}

function NavItem({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link 
      href={href} 
      className="flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-all font-medium"
    >
      {icon}
      {label}
    </Link>
  );
}
