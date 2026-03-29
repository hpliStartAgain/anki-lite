'use client';

import { useState, useEffect } from 'react';
import { Send, CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react';

export default function ReviewPage() {
  const [cards, setCards] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    fetch('/api/cards/review')
      .then(res => res.json())
      .then(data => {
        if (data.cards) setCards(data.cards);
        setLoading(false);
      });
  }, []);

  const handleEvaluate = async () => {
    if (!userAnswer.trim()) return;
    setEvaluating(true);
    
    const card = cards[currentIndex];
    const res = await fetch(`/api/cards/${card.id}/evaluate`, {
      method: 'POST',
      body: JSON.stringify({ userAnswer })
    });
    
    if (res.ok) {
        const data = await res.json();
        setResult(data.evaluationInfo);
    }
    setEvaluating(false);
  };

  const nextCard = () => {
    setResult(null);
    setUserAnswer('');
    setCurrentIndex(prev => prev + 1);
  };

  if (loading) return <div className="text-center py-20 animate-pulse text-zinc-500 font-medium tracking-widest uppercase">Initializing Focus Room...</div>;

  if (cards.length === 0 || currentIndex >= cards.length) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
         <CheckCircle size={64} className="text-emerald-500 opacity-80" />
         <h2 className="text-4xl font-extrabold text-white">All Caught Up!</h2>
         <p className="text-zinc-400 max-w-md">You've cleared all your reviews for today. Take a break, your AI coach will prep the next batch.</p>
      </div>
    );
  }

  const card = cards[currentIndex];

  return (
    <div className="max-w-3xl mx-auto min-h-[80vh] flex flex-col items-center justify-center">
      
      {/* Progress Bar */}
      <div className="w-full bg-zinc-900 h-1.5 rounded-full mb-12 overflow-hidden shadow-inner">
        <div 
           className="h-full bg-primary transition-all duration-500 ease-out"
           style={{ width: `${(currentIndex / cards.length) * 100}%` }}
        />
      </div>

      <div className="w-full glass-panel p-8 md:p-12 rounded-[2rem] border border-zinc-800 shadow-2xl relative overflow-hidden">
         {/* Background accent */}
         <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
         <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl" />

         <div className="relative z-10 flex flex-col gap-8">
            <div className="flex justify-between items-center text-sm font-semibold tracking-wider text-zinc-500 uppercase">
                <span>{card.topic.name}</span>
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full border border-primary/20">{card.cardType}</span>
            </div>

            <h2 className="text-2xl md:text-3xl font-bold leading-relaxed text-zinc-100">
               {card.question}
            </h2>

            {!result ? (
               <div className="space-y-4">
                 <textarea 
                    value={userAnswer}
                    onChange={e => setUserAnswer(e.target.value)}
                    placeholder="Formulate your answer or pseudo-code here..."
                    className="w-full h-40 bg-black/40 border border-zinc-800 rounded-2xl p-6 text-zinc-200 focus:outline-none focus:border-primary/50 transition-colors resize-none placeholder-zinc-700"
                    onKeyDown={(e) => {
                       if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                         handleEvaluate();
                       }
                    }}
                 />
                 <div className="flex justify-between items-center text-xs text-zinc-600">
                    <span className="flex items-center gap-1"><AlertTriangle size={14}/> Be precise. The AI is ruthless.</span>
                    <span>Press <kbd className="bg-zinc-800 px-2 py-1 rounded">Cmd</kbd> + <kbd className="bg-zinc-800 px-2 py-1 rounded">Enter</kbd></span>
                 </div>
                 
                 <button 
                   onClick={handleEvaluate}
                   disabled={evaluating || !userAnswer.trim()}
                   className="w-full py-4 mt-6 bg-zinc-100 text-black font-bold rounded-2xl hover:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                 >
                   {evaluating ? 'Analyzing...' : 'Submit Evaluation'} <Send size={18} />
                 </button>
               </div>
            ) : (
               <div className="animate-in slide-in-from-bottom-4 fade-in duration-500 space-y-8">
                 <div className={`p-6 rounded-2xl border ${result.score >= 4 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-100' : result.score === 3 ? 'bg-amber-500/10 border-amber-500/30 text-amber-100' : 'bg-red-500/10 border-red-500/30 text-red-100'}`}>
                    <div className="flex items-center gap-4 mb-4">
                       <div className="text-5xl font-extrabold">{result.score}<span className="text-2xl opacity-50">/5</span></div>
                       <div>
                          <p className="font-bold text-lg uppercase tracking-wider">{result.score >= 4 ? 'EXCELLENT' : result.score >= 3 ? 'ACCEPTABLE' : 'NEEDS WORK'}</p>
                       </div>
                    </div>
                    <p className="leading-relaxed opacity-90">{result.feedback}</p>
                 </div>

                 <button 
                   onClick={nextCard}
                   className="w-full py-4 bg-primary text-white font-bold rounded-2xl hover:bg-primary/90 transition-all shadow-[0_4px_20px_rgba(139,92,246,0.3)] flex justify-center items-center gap-2"
                 >
                   Next Challenge <ArrowRight size={18} />
                 </button>
               </div>
            )}
         </div>
      </div>
    </div>
  );
}
