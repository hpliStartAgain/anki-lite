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
    // In MVP, this directly calls AI API to gen 1 principle card as demo
    const res = await fetch('/api/cards/generate', {
      method: 'POST',
      body: JSON.stringify({ topicId, cardType: 'PRINCIPLE', count: 1 })
    });
    if (res.ok) {
      alert('Card successfully generated via AI!');
      // re-fetch or simply increment UI counter
      const updated = topics.map(t => t.id === topicId ? { ...t, _count: { cards: t._count.cards + 1 } } : t);
      setTopics(updated);
    } else {
      alert('Failed to generate cards.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <header className="flex justify-between items-end border-b border-zinc-800 pb-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold tracking-tight text-white">Topic Studio</h2>
          <p className="text-zinc-400">Manage your knowledge domains and orchestrate AI card generation.</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-2 bg-primary/20 hover:bg-primary/30 text-primary px-5 py-2.5 rounded-full font-semibold border border-primary/30 transition-colors"
        >
          <PlusCircle size={18} />
          New Topic
        </button>
      </header>

      {isCreating && (
        <form onSubmit={handleCreateTopic} className="glass-panel p-6 rounded-2xl flex gap-4 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input 
              autoFocus
              value={newTopicName}
              onChange={e => setNewTopicName(e.target.value)}
              placeholder="e.g. Distributed Systems, Postgres Internals..."
              className="w-full bg-black/50 border border-zinc-800 focus:border-primary/50 text-white rounded-xl pl-10 pr-4 py-3 outline-none transition-colors"
            />
          </div>
          <button type="submit" className="bg-white text-black font-semibold px-6 py-3 rounded-xl hover:bg-zinc-200 transition-colors">
            Create Domain
          </button>
        </form>
      )}

      {loading ? (
         <div className="text-zinc-500 text-center py-12">Booting Core Modules...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topics.map(topic => (
            <div key={topic.id} className="group relative glass-panel rounded-2xl p-6 hover:bg-zinc-800/20 transition-all hover:-translate-y-1 overflow-hidden border border-zinc-800/50 hover:border-primary/50">
               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Cpu size={100} />
               </div>
               
               <h3 className="text-xl font-bold text-white mb-2">{topic.name}</h3>
               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-zinc-900/80 border border-zinc-800 text-sm font-medium text-zinc-400 mb-6">
                 {topic._count.cards} Active Cards
               </div>

               <button 
                 onClick={() => handleGenerateCards(topic.id)}
                 className="w-full flex justify-center items-center gap-2 py-3 bg-zinc-900 border border-zinc-800 hover:border-primary/50 hover:text-primary rounded-xl text-zinc-300 font-medium transition-all group-hover:shadow-[0_0_15px_rgba(139,92,246,0.15)]"
               >
                  <MessageSquareWarning size={16} /> 
                  Generate AI Question
               </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
