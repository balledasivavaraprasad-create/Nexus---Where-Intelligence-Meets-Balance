import React from 'react';
import { ArrowRight, Plus, Clock, AlertTriangle, CheckCircle2, Users } from 'lucide-react';
import {
  LuminousCard,
  EditorialReveal,
  MaskedHeadlineReveal,
  AnimatedNumber,
} from '../components/MotionPrimitives';

interface DashboardViewProps {
  projects: any[];
  onSelectProject: (projectId: string) => void;
  onOpenCreateProjectModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  projects,
  onSelectProject,
  onOpenCreateProjectModal,
}) => {
  const totalTasks = projects.reduce((acc, p) => acc + (p.tasksCount || 0), 0);
  const totalBlocked = projects.reduce((acc, p) => acc + (p.blockedCount || 0), 0);
  const totalDevs = projects.reduce((acc, p) => acc + (p.teamSize || 0), 0);

  return (
    <div className="max-w-6xl mx-auto px-6 lg:px-10 py-10 space-y-12">
      {/* Header */}
      <MaskedHeadlineReveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#111111]/[0.08]">
          <div className="space-y-2">
            <div className="text-xs text-[#6B6760]">
              Global Portfolio · Cross-repository intelligence
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
              What is happening across your projects
            </h1>
          </div>
          <button
            onClick={onOpenCreateProjectModal}
            className="btn-obsidian flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Task</span>
          </button>
        </div>
      </MaskedHeadlineReveal>

      {/* Portfolio Metrics Strip */}
      <EditorialReveal y={14}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 py-2">
          <div className="space-y-1">
            <span className="text-xs text-[#6B6760] block">Monitored Projects</span>
            <AnimatedNumber
              value={projects.length}
              className="font-display text-4xl font-bold text-[#111111]"
            />
            <span className="text-xs text-[#7C7870] block">Hackathon & Solo workspaces</span>
          </div>
          <div className="space-y-1">
            <span className="text-xs text-[#6B6760] block">Tracked Tasks</span>
            <AnimatedNumber
              value={totalTasks}
              className="font-display text-4xl font-bold text-[#111111]"
            />
            <span className="text-xs text-[#7C7870] block">Reconciled with Git signals</span>
          </div>
          <div className="space-y-1">
            <span className="text-xs text-[#6B6760] block">Active Blockers</span>
            <AnimatedNumber
              value={totalBlocked}
              className={`font-display text-4xl font-bold ${
                totalBlocked > 0 ? 'text-[#B91C1C]' : 'text-[#15803D]'
              }`}
            />
            <span className="text-xs text-[#7C7870] block">Awaiting upstream resolution</span>
          </div>
          <div className="space-y-1">
            <span className="text-xs text-[#6B6760] block">Active Engineers</span>
            <AnimatedNumber
              value={totalDevs}
              className="font-display text-4xl font-bold text-[#111111]"
            />
            <span className="text-xs text-[#7C7870] block">Across connected repositories</span>
          </div>
        </div>
      </EditorialReveal>

      {/* Project Cards */}
      <EditorialReveal delay={0.05}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {projects.map((proj, index) => {
            const score = proj.health?.overallScore ?? 78;
            const progress = proj.health?.taskProgressScore ?? 68;
            const isFeatured = index === 0;

            const scoreTone = isFeatured
              ? score >= 75
                ? 'text-emerald-400'
                : score >= 50
                ? 'text-amber-400'
                : 'text-rose-400'
              : score >= 75
              ? 'text-[#15803D]'
              : score >= 50
              ? 'text-[#B45309]'
              : 'text-[#B91C1C]';

            return (
              <LuminousCard
                key={proj.id}
                variant={isFeatured ? 'obsidian' : 'white'}
                onClick={() => onSelectProject(proj.id)}
                className="rounded-3xl p-7 space-y-6 group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div
                      className={`flex items-center gap-2 text-xs ${
                        isFeatured ? 'text-[#A39F97]' : 'text-[#6B6760]'
                      }`}
                    >
                      <span
                        className={`capitalize font-semibold ${
                          isFeatured ? 'text-[#F5F3EE]' : 'text-[#111111]'
                        }`}
                      >
                        {proj.type}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">
                        {proj.repository?.owner}/{proj.repository?.name}
                      </span>
                    </div>
                    <h2
                      className={`font-display text-2xl font-bold transition-opacity group-hover:opacity-80 ${
                        isFeatured ? 'text-[#FAF9F6]' : 'text-[#111111]'
                      }`}
                    >
                      {proj.name}
                    </h2>
                    <p
                      className={`text-xs line-clamp-2 leading-relaxed ${
                        isFeatured ? 'text-[#A39F97]' : 'text-[#57544E]'
                      }`}
                    >
                      {proj.description}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className={`font-display text-4xl font-bold tabular-nums ${scoreTone}`}>
                      {score}
                    </div>
                    <span
                      className={`text-[11px] font-mono block ${
                        isFeatured ? 'text-[#8E8A82]' : 'text-[#7C7870]'
                      }`}
                    >
                      {proj.health?.status || 'Healthy'}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className={isFeatured ? 'text-[#A39F97]' : 'text-[#6B6760]'}>
                      Verified completion
                    </span>
                    <span
                      className={`font-mono tabular-nums font-semibold ${
                        isFeatured ? 'text-[#F5F3EE]' : 'text-[#111111]'
                      }`}
                    >
                      {progress}%
                    </span>
                  </div>
                  <div
                    className={`h-1.5 w-full rounded-full overflow-hidden ${
                      isFeatured ? 'bg-white/[0.1]' : 'bg-[#EFECE5]'
                    }`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        isFeatured ? 'bg-[#F5F3EE]' : 'bg-[#111111]'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Metadata Row */}
                <div
                  className={`grid grid-cols-3 gap-4 pt-4 border-t text-xs ${
                    isFeatured ? 'border-white/[0.1]' : 'border-[#111111]/[0.07]'
                  }`}
                >
                  <div className="space-y-0.5">
                    <span
                      className={`block ${isFeatured ? 'text-[#8E8A82]' : 'text-[#7C7870]'}`}
                    >
                      Deadline
                    </span>
                    <span
                      className={`font-mono tabular-nums flex items-center gap-1.5 ${
                        isFeatured ? 'text-[#F5F3EE]' : 'text-[#111111]'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5 opacity-60" />
                      {proj.trajectory?.hoursRemaining ? `${proj.trajectory.hoursRemaining}h` : 'Open'}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span
                      className={`block ${isFeatured ? 'text-[#8E8A82]' : 'text-[#7C7870]'}`}
                    >
                      Blockers
                    </span>
                    {proj.blockedCount > 0 ? (
                      <span
                        className={`font-mono tabular-nums flex items-center gap-1.5 ${
                          isFeatured ? 'text-rose-400' : 'text-[#B91C1C]'
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {proj.blockedCount} active
                      </span>
                    ) : (
                      <span
                        className={`font-mono flex items-center gap-1.5 ${
                          isFeatured ? 'text-emerald-400' : 'text-[#15803D]'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Clear
                      </span>
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <span
                      className={`block ${isFeatured ? 'text-[#8E8A82]' : 'text-[#7C7870]'}`}
                    >
                      Team
                    </span>
                    <span
                      className={`font-mono tabular-nums flex items-center gap-1.5 ${
                        isFeatured ? 'text-[#F5F3EE]' : 'text-[#111111]'
                      }`}
                    >
                      <Users className="w-3.5 h-3.5 opacity-60" />
                      {proj.teamSize} devs
                    </span>
                  </div>
                </div>

                <div
                  className={`flex items-center justify-between text-xs font-semibold pt-1 ${
                    isFeatured ? 'text-[#F5F3EE]' : 'text-[#111111]'
                  }`}
                >
                  <span>Open Mission Control</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </LuminousCard>
            );
          })}
        </div>
      </EditorialReveal>
    </div>
  );
};
