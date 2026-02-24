import React from 'react';
import { Card } from './UI';
import { CheckCircle2, AlertCircle, Target, BookOpen, ExternalLink } from 'lucide-react';

export const FitSnapshot = ({ context }: { context: any }) => {
  const { candidateProfile, roleProfile, matchAnalysis } = context;

  return (
    <div className="space-y-6">
      <Card className="p-5 border-l-4 border-l-black">
        <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Headline</h4>
        <p className="text-sm font-medium leading-relaxed">{candidateProfile.headline}</p>
      </Card>

      <div className="grid grid-cols-1 gap-4">
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Target size={16} className="text-zinc-400" />
            <h4 className="text-xs font-bold uppercase tracking-widest">Strongest Overlaps</h4>
          </div>
          <div className="space-y-2">
            {matchAnalysis.strongestOverlaps.map((item: any, i: number) => (
              <div key={i} className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle2 size={14} className="text-emerald-600" />
                  <span className="text-xs font-bold text-emerald-900">{item.skill}</span>
                </div>
                <p className="text-[11px] text-emerald-800/70 leading-tight">{item.evidence}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle size={16} className="text-zinc-400" />
            <h4 className="text-xs font-bold uppercase tracking-widest">Potential Gaps</h4>
          </div>
          <div className="space-y-2">
            {matchAnalysis.gaps.map((item: any, i: number) => (
              <div key={i} className="p-3 bg-amber-50/50 border border-amber-100 rounded-xl">
                <div className="flex items-center gap-2 mb-1">
                  <AlertCircle size={14} className="text-amber-600" />
                  <span className="text-xs font-bold text-amber-900">{item.gap}</span>
                </div>
                <p className="text-[11px] text-amber-800/70 leading-tight">
                  <span className="font-bold text-amber-900/40">Mitigation:</span> {item.mitigation}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-3">
            <BookOpen size={16} className="text-zinc-400" />
            <h4 className="text-xs font-bold uppercase tracking-widest">Keywords to Use</h4>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {matchAnalysis.keywords.map((kw: string, i: number) => (
              <span key={i} className="px-2 py-1 bg-zinc-100 text-zinc-600 rounded-md text-[10px] font-medium">
                {kw}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
