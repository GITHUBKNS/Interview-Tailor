import React from 'react';
import { Card } from './UI';
import { Star, ChevronRight } from 'lucide-react';

export const StoryBank = ({ stories }: { stories: any[] }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Star size={16} className="text-zinc-400" />
        <h4 className="text-xs font-bold uppercase tracking-widest">STAR Story Bank</h4>
      </div>
      
      {stories.map((story, i) => (
        <Card key={i} className="p-4 hover:border-zinc-300 transition-colors cursor-pointer group">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h5 className="text-sm font-bold mb-1 group-hover:text-black transition-colors">{story.title}</h5>
              <div className="flex flex-wrap gap-1 mb-3">
                {story.skills.map((s: string, j: number) => (
                  <span key={j} className="text-[9px] font-bold text-zinc-400 uppercase tracking-tighter">{s}</span>
                ))}
              </div>
              <div className="space-y-2 text-[11px] text-zinc-500 leading-relaxed">
                <p><span className="font-bold text-zinc-900">S/T:</span> {story.situation} {story.task}</p>
                <p><span className="font-bold text-zinc-900">Action:</span> {story.actions}</p>
                <p><span className="font-bold text-zinc-900">Result:</span> {story.results}</p>
              </div>
            </div>
            <ChevronRight size={16} className="text-zinc-200 group-hover:text-zinc-400 shrink-0 mt-1" />
          </div>
        </Card>
      ))}
    </div>
  );
};
