import { prisma } from '@/lib/prisma';
import { Brain, Trophy, Zap } from 'lucide-react';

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
        <h2 className="text-4xl font-extrabold tracking-tight text-foreground mb-2">欢迎回来 👋</h2>
        <p className="text-muted-foreground text-lg">你的 AI 教练已就绪，准备开始今天的训练。</p>
      </header>

      {/* 数据概览 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="今日待复习" 
          value={dueCardsCount} 
          icon={<Zap className="text-amber-500" size={24} />} 
          accent="border-amber-500/30 bg-amber-500/5"
        />
        <StatCard 
          title="每日上限" 
          value={profile.dailyLimit} 
          icon={<Brain className="text-primary" size={24} />} 
          accent="border-primary/30 bg-primary/5"
        />
        <StatCard 
          title="活跃主题" 
          value={topicsCount} 
          icon={<Trophy className="text-emerald-500" size={24} />} 
          accent="border-emerald-500/30 bg-emerald-500/5"
        />
      </div>

      {/* AI 教练规划 */}
      <section className="glass-panel rounded-3xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Brain size={120} />
        </div>
        <div className="relative z-10 space-y-4 max-w-2xl">
          <div className="flex items-center gap-2 mb-6">
            <span className="bg-primary/20 text-primary border border-primary/30 px-3 py-1 rounded-full text-sm font-semibold tracking-wide uppercase">AI 策略</span>
          </div>
          <h3 className="text-2xl font-bold text-foreground">动态学习规划</h3>
          {profile.aiAdvice ? (
             <div className="prose dark:prose-invert border-l-2 border-primary pl-4 text-muted-foreground">
               {profile.aiAdvice.split('\n').map((line, i) => <p key={i} className="mb-2 last:mb-0">{line}</p>)}
             </div>
          ) : (
             <p className="text-muted-foreground italic">"开始做题吧，完成一些复习后即可解锁 AI 教练的个性化建议。"</p>
          )}
          
          <div className="pt-6">
            <a href="/review" className="inline-block bg-primary text-primary-foreground px-6 py-2.5 rounded-full font-semibold border-none hover:opacity-90 transition-opacity shadow-lg">
              开始复习
            </a>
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
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className="text-3xl font-bold text-foreground">{value}</p>
      </div>
      <div className="p-4 rounded-xl bg-secondary/50">
        {icon}
      </div>
    </div>
  );
}
