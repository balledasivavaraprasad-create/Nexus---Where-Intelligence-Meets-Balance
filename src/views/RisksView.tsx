import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { RiskItem, Task } from '../types';
import {
  LuminousCard,
  EditorialReveal,
  MaskedHeadlineReveal,
} from '../components/MotionPrimitives';

interface RisksViewProps {
  risks: RiskItem[];
  tasks: Task[];
  onSelectTask: (task: Task) => void;
}

const CATEGORIES = [
  'all',
  'Deadline Risk',
  'Dependency Risk',
  'CI Risk',
  'Single-Owner Risk',
  'Technical Debt',
];

export const RisksView: React.FC<RisksViewProps> = ({ risks, tasks, onSelectTask }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredRisks = risks.filter((r) =>
    selectedCategory === 'all' ? true : r.category === selectedCategory
  );

  const criticalCount = risks.filter((r) => r.severity === 'CRITICAL').length;

  return (
    <div className="px-6 lg:px-10 py-10 max-w-7xl mx-auto space-y-10">
      {/* Header */}
      <MaskedHeadlineReveal>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#111111]/[0.08]">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2.5 text-xs font-mono text-[#6B6760] tabular-nums">
              <span>{risks.length} active risks</span>
              <span aria-hidden="true">·</span>
              <span className={criticalCount > 0 ? 'text-[#B91C1C] font-semibold' : 'text-[#15803D] font-semibold'}>
                {criticalCount} critical
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
              Engineering Risk Center
            </h1>
            <p className="text-sm text-[#57544E] leading-relaxed">
              Deterministic anomaly detection across delivery deadlines, failing pipelines, unmerged dependencies, and bus-factor bottlenecks.
            </p>
          </div>

          {/* Interactive Category Filter */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#E9E4DA] border border-[#111111]/[0.07] self-start lg:self-end">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#111111] text-[#FAF9F6] font-semibold shadow-sm'
                    : 'text-[#57544E] hover:text-[#111111]'
                }`}
              >
                {cat === 'all' ? 'All Risks' : cat}
              </button>
            ))}
          </div>
        </div>
      </MaskedHeadlineReveal>

      {/* Risks Feed */}
      <div className="space-y-6">
        {filteredRisks.length === 0 && (
          <div className="editorial-surface rounded-2xl p-10 text-center text-sm text-[#6B6760]">
            No active risks detected in this category.
          </div>
        )}

        {filteredRisks.map((risk, idx) => {
          const isCritical = risk.severity === 'CRITICAL';
          const isHigh = risk.severity === 'HIGH';

          return (
            <EditorialReveal key={risk.id} delay={idx * 0.05} y={16}>
              <LuminousCard
                variant={isCritical ? 'obsidian' : 'white'}
                className="rounded-3xl p-7 space-y-6"
              >
                {/* Top Metadata Row */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
                      <span
                        className={`font-semibold uppercase ${
                          isCritical
                            ? 'text-rose-400'
                            : isHigh
                            ? 'text-[#B45309]'
                            : 'text-[#57544E]'
                        }`}
                      >
                        {risk.severity} Severity
                      </span>
                      <span className="opacity-35" aria-hidden="true">·</span>
                      <span className={isCritical ? 'text-[#A39F97]' : 'text-[#6B6760]'}>
                        {risk.category}
                      </span>
                    </div>
                    <h2
                      className={`font-display text-2xl font-semibold tracking-tight ${
                        isCritical ? 'text-[#FAF9F6]' : 'text-[#111111]'
                      }`}
                    >
                      {risk.title}
                    </h2>
                  </div>

                  <div className="sm:text-right font-mono shrink-0">
                    <span
                      className={`text-[11px] block ${
                        isCritical ? 'text-[#8E8A82]' : 'text-[#7C7870]'
                      }`}
                    >
                      Engine Confidence
                    </span>
                    <span
                      className={`text-xl font-semibold tabular-nums ${
                        isCritical ? 'text-[#FAF9F6]' : 'text-[#111111]'
                      }`}
                    >
                      {risk.confidence}%
                    </span>
                  </div>
                </div>

                {/* Impact */}
                <p
                  className={`text-sm leading-relaxed max-w-4xl ${
                    isCritical ? 'text-[#D6D2C9]' : 'text-[#57544E]'
                  }`}
                >
                  {risk.impact}
                </p>

                {/* Epistemic Evidence & Triage Split */}
                <div
                  className={`grid grid-cols-1 lg:grid-cols-2 gap-6 pt-5 border-t ${
                    isCritical ? 'border-white/[0.1]' : 'border-[#111111]/[0.07]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div
                      className={`text-[11px] font-mono uppercase tracking-wider font-semibold ${
                        isCritical ? 'text-[#A39F97]' : 'text-[#6B6760]'
                      }`}
                    >
                      Fact · Observed Pipeline Evidence
                    </div>
                    <ul
                      className={`space-y-2 text-xs font-mono ${
                        isCritical ? 'text-[#E7E4DC]' : 'text-[#2B2A28]'
                      }`}
                    >
                      {risk.evidence.map((ev, i) => (
                        <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                          <span className="opacity-50 select-none">›</span>
                          <span>{ev}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2.5">
                    <div
                      className={`text-[11px] font-mono uppercase tracking-wider font-semibold flex items-center gap-1.5 ${
                        isCritical ? 'text-amber-300' : 'text-[#111111]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Recommended Triage Action</span>
                    </div>
                    <p
                      className={`text-sm leading-relaxed ${
                        isCritical ? 'text-[#FAF9F6]' : 'text-[#111111]'
                      }`}
                    >
                      {risk.recommendedAction}
                    </p>
                  </div>
                </div>

                {/* Affected Tasks */}
                {risk.affectedTaskIds.length > 0 && (
                  <div
                    className={`flex flex-wrap items-center gap-3 pt-4 border-t text-xs ${
                      isCritical ? 'border-white/[0.08]' : 'border-[#111111]/[0.07]'
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] ${
                        isCritical ? 'text-[#8E8A82]' : 'text-[#7C7870]'
                      }`}
                    >
                      Affected Deliverables:
                    </span>
                    {risk.affectedTaskIds.map((taskId) => {
                      const t = tasks.find((item) => item.id === taskId);
                      return (
                        <button
                          key={taskId}
                          onClick={() => t && onSelectTask(t)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full font-mono text-[11px] transition cursor-pointer ${
                            isCritical
                              ? 'bg-white/[0.09] hover:bg-white/[0.16] text-[#FAF9F6]'
                              : 'bg-[#F5F3EE] hover:bg-[#E7E2D8] text-[#111111]'
                          }`}
                        >
                          <span>{t ? t.title : taskId}</span>
                          <ArrowUpRight className="w-3 h-3 opacity-60" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </LuminousCard>
            </EditorialReveal>
          );
        })}
      </div>
    </div>
  );
};
