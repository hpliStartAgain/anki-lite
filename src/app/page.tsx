import { PrismaClient } from '@prisma/client';
import { Brain, Trophy, Zap, AlertCircle } from 'lucide-react';

const prisma = new PrismaClient();

export default async function Dashboard() {
  const profile = await prisma.studyProfile.findFirst() || await prisma.studyProfile.create({ data: {} });
  
  const today = new Date();
  const dueCardsCount = await prisma.card.count({
    where: { nextReviewDate: { lte: today } }
  });

  const topicsCount = await prisma.topic.count();

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <header className="space-y-2">
        <h2 className="text-4xl font-extrabold tracking-tight text-white mb-2">Welcome Back.</h2>
        <p className="text-zinc-400 text-lg">Your AI co-pilot is ready for today's session.</p>
      </header>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Due Today" 
          value={dueCardsCount} 
          icon={<Zap className="text-amber-400" size={24} />} 
          accent="border-amber-500/30 bg-amber-500/5"
        />
        <StatCard 
          title="Daily Limit" 
          value={profile.dailyLimit} 
          icon={<Brain className="text-primary" size={24} />} 
          accent="border-primary/30 bg-primary/5"
        />
        <StatCard 
          title="Active Topics" 
          value={topicsCount} 
          icon={<Trophy className="text-emerald-400" size={24} />} 
          accent="border-emerald-500/30 bg-emerald-500/5"
        />
      </div>

      {/* AI Coach Plan */}
      <section className="glass-panel rounded-3xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Brain size={120} />
        </div>
        <div className="relative z-10 space-y-4 max-w-2xl">
          <div className="flex items-center gap-2 mb-6">
            <span className="bg-primary/20 text-primary-foreground border border-primary/30 px-3 py-1 rounded-full text-sm font-semibold tracking-wide uppercase">AI Strategy</span>
          </div>
          <h3 className="text-2xl font-bold text-white">Dynamic Study Plan</h3>
          {profile.aiAdvice ? (
             <div className="prose prose-invert border-l-2 border-primary pl-4 text-zinc-300">
               {profile.aiAdvice.split('\n').map((line, i) => <p key={i} className="mb-2 last:mb-0">{line}</p>)}
             </div>
          ) : (
             <p className="text-zinc-400 italic">"Go crush some reviews to unlock customized AI coaching insights."</p>
          )}
          
          <div className="pt-6">
            <button className="bg-white text-black px-6 py-2.5 rounded-full font-semibold border-none hover:bg-zinc-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.3)]">
              Begin Review Session
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ title, value, icon, accent }: { title: string, value: number | string, icon: React.ReactNode, accent: string }) {
  return (
    <div className={`p-6 rounded-2xl border ${accent} flex items-center justify-between backdrop-blur-md`}>
      <div className="space-y-1">
        <p className="text-sm font-medium text-zinc-400">{title}</p>
        <p className="text-3xl font-bold text-zinc-50">{value}</p>
      </div>
      <div className="p-4 rounded-xl bg-black/20">
        {icon}
      </div>
    </div>
  );
}
