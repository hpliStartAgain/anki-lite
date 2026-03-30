'use client';

import { useState, useEffect } from 'react';
import { PlusCircle, Search, Cpu, MessageSquareWarning } from 'lucide-react';

type Topic = { id: string; name: string; description: string; _count: { cards: number } };

export default function TopicsPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isCreating, setIsCreating] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');

  useEffect(() => {
    fetch('/api/topics').then(res => res.json()).then(data => {
      if (Array.isArray(data)) setTopics(data);
      setLoading(false);
    });
  }, []);

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicName) return;
    const res = await fetch('/api/topics', {
      method: 'POST',
      body: JSON.stringify({ name: newTopicName })
    });
    if (res.ok) {
      const topic = await res.json();
      setTopics([{ ...topic, _count: { cards: 0 } }, ...topics]);
      setIsCreating(false);
      setNewTopicName('');
    }
  };

  const handleGenerateCards = async (topicId: string) => {
    const res = await fetch('/api/cards/generate', {
      method: 'POST',
      body: JSON.stringify({ topicId, cardType: 'PRINCIPLE', count: 1 })
    });
    if (res.ok) {
      alert('AI 题目生成成功！');
      const updated = topics.map(t => t.id === topicId ? { ...t, _count: { cards: t._count.cards + 1 } } : t);
      setTopics(updated);
    } else {
      alert('生成题目失败，请稍后重试。');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <header className="flex justify-between items-end border-b border-border pb-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground">题库工坊</h2>
          <p className="text-muted-foreground">管理知识领域，调度 AI 自动出题。</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-2 bg-primary/20 hover:bg-primary/30 text-primary px-5 py-2.5 rounded-full font-semibold border border-primary/30 transition-colors"
        >
          <PlusCircle size={18} />
          新建主题
        </button>
      </header>

      {isCreating && (
        <form onSubmit={handleCreateTopic} className="glass-panel p-6 rounded-2xl flex gap-4 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input 
              autoFocus
              value={newTopicName}
              onChange={e => setNewTopicName(e.target.value)}
              placeholder="例如：分布式系统、Postgres 内核..."
              className="w-full bg-secondary/50 border border-border focus:border-primary/50 text-foreground rounded-xl pl-10 pr-4 py-3 outline-none transition-colors"
            />
          </div>
          <button type="submit" className="bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-xl hover:opacity-90 transition-opacity">
            创建领域
          </button>
        </form>
      )}

      {loading ? (
         <div className="text-muted-foreground text-center py-12">正在加载核心模块...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topics.map(topic => (
            <div key={topic.id} className="group relative glass-panel rounded-2xl p-6 hover:bg-secondary/20 transition-all hover:-translate-y-1 overflow-hidden border border-border/50 hover:border-primary/50">
               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Cpu size={100} />
               </div>
               
               <h3 className="text-xl font-bold text-foreground mb-2">{topic.name}</h3>
               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-secondary/80 border border-border text-sm font-medium text-muted-foreground mb-6">
                 {topic._count.cards} 道题
               </div>

               <button 
                 onClick={() => handleGenerateCards(topic.id)}
                 className="w-full flex justify-center items-center gap-2 py-3 bg-secondary border border-border hover:border-primary/50 hover:text-primary rounded-xl text-muted-foreground font-medium transition-all group-hover:shadow-[0_0_15px_rgba(139,92,246,0.15)]"
               >
                  <MessageSquareWarning size={16} /> 
                  AI 出题
               </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
