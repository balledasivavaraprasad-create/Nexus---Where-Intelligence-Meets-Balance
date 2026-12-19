import React from 'react';
import { motion } from 'motion/react';
import { X, CheckCircle2, ShieldCheck, Zap, GitCommit, Clock } from 'lucide-react';
import { HealthBreakdown, DeadlineTrajectory } from '../types';
import { APPLE_EASE } from './MotionPrimitives';

interface HealthGaugeModalProps {
  isOpen: boolean;
  onClose: () => void;
  health: HealthBreakdown;
  trajectory: DeadlineTrajectory;
}

export const HealthGaugeModal: React.FC<HealthGaugeModalProps> = ({
  isOpen,
  onClose,
  health,
  trajectory,
}) => {
  if (!isOpen) return null;

  const metrics = [
    {
      name: 'Execution Velocity',
      score: health.executionScore,
      weight: '25%',
      explanation: health.explanations.execution,
      icon: <Zap className="w-4 h-4 text-[#111111]" />,
    },
    {
      name: 'Task Progress (Weighted)',
      score: health.taskProgressScore,
      weight: '25%',
      explanation: health.explanations.taskProgress,
      icon: <CheckCircle2 className="w-4 h-4 text-[#15803D]" />,
    },
    {
      name: 'CI Stability & Test Pass Rate',
      score: health.ciStabilityScore,
      weight: '20%',
      explanation: health.explanations.ciStability,
      icon: <ShieldCheck className="w-4 h-4 text-[#111111]" />,
    },
    {
      name: 'Dependency & Unblocked Health',
      score: health.dependencyHealthScore,
      weight: '15%',
      explanation: health.explanations.dependencies,
      icon: <GitCommit className="w-4 h-4 text-[#B45309]" />,
    },
    {
      name: 'Deadline Trajectory & Safety Buffer',
      score: health.deadlineRiskScore,
      weight: '15%',
      explanation: health.explanations.deadlineRisk,
      icon: <Clock className="w-4 h-4 text-[#57544E]" />,
    },
  ];

  const scoreTone =
    health.overallScore >= 75
      ? 'text-emerald-400'
      : health.overallScore >= 50
      ? 'text-amber-400'
      : 'text-rose-400';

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
        className="bg-white border border-[#111111]/[0.1] rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#111111]/[0.08] flex items-center justify-between gap-4 bg-[#FAF9F6]">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#111111] flex items-center justify-center shrink-0">
              <span className={`font-display text-2xl font-bold tabular-nums ${scoreTone}`}>
                {health.overallScore}
              </span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 text-xs font-mono">
                <span className="text-[#111111] font-semibold">{health.status}</span>
                <span className="text-[#C7C2B8]" aria-hidden="true">·</span>
                <span className="text-[#7C7870]">Composite Deterministic Score</span>
              </div>
              <h2 className="font-display text-xl font-bold text-[#111111]">
                Project Health Breakdown
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="text-[#7C7870] hover:text-[#111111] p-1.5 rounded-full hover:bg-[#EFECE5] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Metrics List */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {metrics.map((m, idx) => (
            <div
              key={idx}
              className="space-y-2.5 pb-5 last:pb-0 border-b last:border-b-0 border-[#111111]/[0.07]"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  {m.icon}
                  <span className="font-semibold text-[#111111]">{m.name}</span>
                  <span className="text-[11px] font-mono text-[#7C7870]">· Weight {m.weight}</span>
                </div>
                <span className="font-mono font-semibold text-[#111111] tabular-nums">
                  {m.score}%
                </span>
              </div>

              <div className="h-1.5 w-full bg-[#EFECE5] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${m.score}%` }}
                  transition={{ duration: 0.7, delay: idx * 0.05, ease: APPLE_EASE }}
                  className={`h-full rounded-full ${
                    m.score >= 80
                      ? 'bg-[#15803D]'
                      : m.score >= 60
                      ? 'bg-[#B45309]'
                      : 'bg-[#B91C1C]'
                  }`}
                />
              </div>

              <p className="text-xs text-[#57544E] leading-relaxed font-mono">{m.explanation}</p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#111111]/[0.08] bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B6760] font-mono">
          <span>
            Deadline: <strong className="text-[#111111]">{trajectory.submissionDeadline}</strong>
          </span>
          <span>
            Safety Buffer:{' '}
            <strong className={trajectory.bufferHours < 0 ? 'text-[#B91C1C]' : 'text-[#15803D]'}>
              {trajectory.bufferHours > 0 ? `+${trajectory.bufferHours}h` : `${trajectory.bufferHours}h`}
            </strong>
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
};
