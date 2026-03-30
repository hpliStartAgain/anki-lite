import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Link from 'next/link';
import { BrainCircuit, BookType, LayoutDashboard } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AnkiLite | AI 面试私教',
  description: '由 AI 驱动的间隔重复面试复习系统',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="dark" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen flex antialiased bg-background text-foreground`}>
        {/* 侧边栏 */}
        <aside className="w-64 flex-shrink-0 border-r border-border bg-card/50 backdrop-blur-3xl flex flex-col p-6 z-20 hidden md:flex">
          <div className="flex items-center gap-3 mb-10 text-primary">
            <BrainCircuit size={28} />
            <h1 className="text-2xl font-bold tracking-tighter text-foreground">Anki<span className="text-primary">Lite</span></h1>
          </div>
          <nav className="flex flex-col gap-2">
            <NavItem href="/" icon={<LayoutDashboard size={20} />} label="控制台" />
            <NavItem href="/topics" icon={<BookType size={20} />} label="题库工坊" />
            <NavItem href="/review" icon={<BrainCircuit size={20} />} label="打分舱" />
          </nav>

          {/* 底部：主题切换 */}
          <div className="mt-auto pt-6 border-t border-border">
            <ThemeToggle />
          </div>
        </aside>

        {/* 主内容区 */}
        <main className="flex-1 relative overflow-y-auto w-full">
           {/* 背景光晕 */}
          <div className="fixed inset-0 pointer-events-none z-0">
             <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] mix-blend-normal translate-x-1/2 -translate-y-1/2" style={{ opacity: 'var(--glow-opacity)' }} />
             <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px] mix-blend-normal -translate-x-1/3 translate-y-1/3" style={{ opacity: 'var(--glow-opacity)' }} />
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
      className="flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all font-medium"
    >
      {icon}
      {label}
    </Link>
  );
}
