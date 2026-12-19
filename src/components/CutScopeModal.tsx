import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Scissors, CheckCircle2, Sparkles } from 'lucide-react';
import { Task, Project } from '../types';
import { APPLE_EASE } from './MotionPrimitives';

interface CutScopeModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
  tasks: Task[];
  hoursRemaining: number;
}

export const CutScopeModal: React.FC<CutScopeModalProps> = ({
  isOpen,
  onClose,
  project,
  tasks,
  hoursRemaining,
}) => {
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const keepTasks = tasks.filter((t) => t.isMvp || t.priority === 'CRITICAL');
  const candidateCutTasks = tasks.filter(
    (t) => (!t.isMvp && t.priority !== 'CRITICAL') || t.tags.includes('cut-candidate')
  );

  const handleRunAiPruning = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/ai/cut-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: project?.id }),
      });
      const data = await res.json();
      setAiAnalysis(data.recommendations);
    } catch (err: any) {
      setAiAnalysis(`Failed to load AI recommendations: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/45 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 14 }}
        transition={{ duration: 0.32, ease: APPLE_EASE }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-[#111111]/[0.1] rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#111111]/[0.08] flex items-center justify-between gap-4 bg-[#FAF9F6]">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-[#B45309] font-semibold">Hackathon Scope Pruning</span>
              <span className="text-[#C7C2B8]" aria-hidden="true">·</span>
              <span className="text-[#6B6760] tabular-nums">{hoursRemaining}h remaining</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-[#111111]">
              What Should We Cut?
            </h2>
          </div>

          <button
            onClick={onClose}
            aria-label="Close scope modal"
            className="text-[#7C7870] hover:text-[#111111] p-1.5 rounded-full hover:bg-[#EFECE5] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
          {/* Matte Obsidian Gemini Pruning Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-[#111111] text-[#FAF9F6] rounded-2xl">
            <div className="space-y-1">
              <span className="text-sm font-semibold block">
                Synthesize Gemini 3.8 Flash Pruning Plan
              </span>
              <p className="text-xs text-[#A39F97]">
                Evaluate dependency graph depth, unmerged PR risk, and recoverable rehearsal time.
              </p>
            </div>
            <button
              onClick={handleRunAiPruning}
              disabled={isLoading}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#F5F3EE] hover:bg-white text-[#111111] rounded-full text-xs font-semibold transition cursor-pointer disabled:opacity-50 shrink-0 self-start sm:self-center"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isLoading ? 'Synthesizing...' : 'Run AI Analysis'}</span>
            </button>
          </div>

          {/* AI Plan Output */}
          {aiAnalysis && (
            <div className="p-5 bg-[#FAF9F6] border border-[#111111]/[0.1] rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-[#111111] font-mono text-xs uppercase tracking-wider font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Recommendation · Gemini 3.8 Flash Pruning Strategy</span>
              </div>
              <div className="text-xs text-[#2B2A28] whitespace-pre-wrap font-mono leading-relaxed">
                {aiAnalysis}
              </div>
            </div>
          )}

          {/* Side-by-side KEEP vs CUT */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* KEEP Track */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#111111]/[0.08]">
                <span className="text-xs font-mono uppercase tracking-wider font-semibold text-[#15803D] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Keep · Non-Negotiable MVP</span>
                </span>
                <span className="text-xs font-mono text-[#7C7870] tabular-nums">
                  {keepTasks.length}
                </span>
              </div>

              <div className="divide-y divide-[#111111]/[0.06] bg-[#FAF9F6] rounded-2xl border border-[#111111]/[0.07] overflow-hidden">
                {keepTasks.slice(0, 6).map((t) => (
                  <div key={t.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0 space-y-0.5">
                      <span className="font-semibold text-[#111111] block truncate">{t.title}</span>
                      <span className="text-[11px] text-[#6B6760] font-mono tabular-nums">
                        {t.evidence?.deterministicProgress || 0}% · {t.priority}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-[#15803D] shrink-0">
                      RETAIN
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* CUT Track */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#111111]/[0.08]">
                <span className="text-xs font-mono uppercase tracking-wider font-semibold text-[#B91C1C] flex items-center gap-2">
                  <Scissors className="w-4 h-4" />
                  <span>Cut · Low Demo ROI</span>
                </span>
                <span className="text-xs font-mono text-[#7C7870] tabular-nums">
                  {candidateCutTasks.length}
                </span>
              </div>

              <div className="divide-y divide-[#111111]/[0.06] bg-[#FAF9F6] rounded-2xl border border-[#111111]/[0.07] overflow-hidden">
                {candidateCutTasks.slice(0, 6).map((t) => (
                  <div key={t.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0 space-y-0.5">
                      <span className="font-semibold text-[#111111] block truncate">{t.title}</span>
                      <span className="text-[11px] text-[#6B6760] font-mono">
                        {t.tags.includes('cut-candidate') ? 'Low demo value' : 'Non-MVP scope'}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-[#B91C1C] shrink-0">
                      PRUNE
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#111111]/[0.08] bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B6760]">
          <span>Pruning recovers ~3h 45m of testing and rehearsal buffer before final submission.</span>
          <button
            onClick={onClose}
            className="btn-obsidian px-5 py-2 rounded-full font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
