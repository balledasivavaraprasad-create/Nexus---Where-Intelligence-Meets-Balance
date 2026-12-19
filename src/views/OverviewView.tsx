import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Scissors,
  Zap,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  GitBranch,
  GitPullRequest,
} from 'lucide-react';
import {
  Project,
  HealthBreakdown,
  DeadlineTrajectory,
  Task,
  RiskItem,
  ProjectMember,
} from '../types';
import {
  LuminousCard,
  EditorialReveal,
  MaskedHeadlineReveal,
  AnimatedNumber,
  APPLE_EASE,
} from '../components/MotionPrimitives';
import { MemberAvatar } from '../components/MemberAvatar';
import { ActiveTab } from '../components/Sidebar';

interface OverviewViewProps {
  project: Project;
  health: HealthBreakdown;
  trajectory: DeadlineTrajectory;
  tasks: Task[];
  risks: RiskItem[];
  members: ProjectMember[];
  onOpenHealthModal: () => void;
  onOpenCutModal: () => void;
  onSelectTask: (task: Task) => void;
  onNavigateToTab: (tab: ActiveTab) => void;
  onSimulateEvent: (type: 'push' | 'ci_fix' | 'pr_open') => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  project,
  health,
  trajectory,
  tasks,
  risks,
  members,
  onOpenHealthModal,
  onOpenCutModal,
  onSelectTask,
  onNavigateToTab,
  onSimulateEvent,
}) => {
  const isHackathon = project.type === 'hackathon';
  const blockedTasks = tasks.filter(
    (t) => t.status === 'BLOCKED' || (t.evidence?.upstreamBlockers.length ?? 0) > 0
  );
  const inconsistentTasks = tasks.filter(
    (t) => (t.evidence?.inconsistencies.length ?? 0) > 0
  );
  const completedCount = tasks.filter((t) => t.status === 'DONE').length;

  const [countdown, setCountdown] = useState({ h: 18, m: 42, s: 10 });

  useEffect(() => {
    const updateClock = () => {
      const diff = Math.max(0, new Date(project.deadline).getTime() - Date.now());
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdown({ h, m, s });
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, [project.deadline]);

  // SVG radial arc calculation for sculptural obsidian health instrument
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (health.overallScore / 100) * circumference;

  const healthAccent =
    health.overallScore >= 75
      ? '#34D399'
      : health.overallScore >= 50
      ? '#F59E0B'
      : '#F87171';

  const healthTextToneOnObsidian =
    health.overallScore >= 75
      ? 'text-emerald-400'
      : health.overallScore >= 50
      ? 'text-amber-400'
      : 'text-rose-400';

  const progressRatio = Math.min(
    100,
    Math.max(
      8,
      Math.round(
        ((trajectory.hoursRemaining - Math.max(0, trajectory.bufferHours)) /
          Math.max(1, trajectory.hoursRemaining)) *
          100
      )
    )
  );

  return (
    <div className="max-w-6xl mx-auto px-6 lg:px-10 pb-24 space-y-14">
      {/* =====================================================================
          HERO STAGE — Apple-caliber Warm Beige Editorial Showcase
         ===================================================================== */}
      <section className="pt-10 lg:pt-14 pb-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#111111]/[0.08]">
        <div className="lg:col-span-8 space-y-6">
          {/* Quiet unboxed metadata line */}
          <MaskedHeadlineReveal delay={0}>
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#6B6760]">
              <span className="text-[#111111] font-semibold">
                {isHackathon ? 'Hackathon Mission Control' : `${project.type} workspace`}
              </span>
              <span aria-hidden="true" className="text-[#B6B1A6]">·</span>
              <span className="font-mono text-[#6B6760]">
                {project.repository.owner}/{project.repository.name}
              </span>
              <span aria-hidden="true" className="text-[#B6B1A6]">·</span>
              <span className="tabular-nums">{members.length} engineers</span>
              <span aria-hidden="true" className="text-[#B6B1A6]">·</span>
              <span className="tabular-nums">
                {completedCount}/{tasks.length} delivered
              </span>
            </div>
          </MaskedHeadlineReveal>

          {/* Editorial Display Headline */}
          <MaskedHeadlineReveal delay={0.06} className="space-y-3">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-[#111111] leading-[1.04]">
              {project.name}
            </h1>
            <p className="text-sm sm:text-base text-[#57544E] max-w-2xl leading-relaxed">
              {project.description}
            </p>
          </MaskedHeadlineReveal>

          {/* Action Row */}
          <MaskedHeadlineReveal delay={0.12}>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {isHackathon && (
                <button
                  onClick={onOpenCutModal}
                  className="btn-obsidian flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Scissors className="w-3.5 h-3.5" />
                  <span>What Should We Cut?</span>
                </button>
              )}
              <button
                onClick={() => onNavigateToTab('ai')}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-white text-[#111111] border border-[#111111]/[0.12] hover:border-[#111111]/[0.3] hover:shadow-sm transition cursor-pointer whitespace-nowrap"
              >
                <span>Consult AI Lead</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#6B6760]" />
              </button>
              <button
                onClick={() => onSimulateEvent('ci_fix')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium text-[#15803D] bg-[#15803D]/[0.07] hover:bg-[#15803D]/[0.13] transition cursor-pointer whitespace-nowrap"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Simulate CI Pass</span>
              </button>
            </div>
          </MaskedHeadlineReveal>
        </div>

        {/* Right Hero Anchor: Live Submission Clock */}
        <MaskedHeadlineReveal delay={0.1} className="lg:col-span-4 lg:text-right space-y-2 pb-1">
          <div className="text-xs text-[#6B6760] flex items-center lg:justify-end gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#111111]" />
            <span>{isHackathon ? 'Submission countdown' : 'Milestone window'}</span>
          </div>
          <div className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111] tabular-nums">
            {String(countdown.h).padStart(2, '0')}h {String(countdown.m).padStart(2, '0')}m{' '}
            <span className="text-[#9B968D]">{String(countdown.s).padStart(2, '0')}s</span>
          </div>
          {isHackathon && project.hackathonMode && (
            <div className="flex flex-wrap items-center lg:justify-end gap-3 text-xs font-mono text-[#6B6760] tabular-nums">
              <span>MVP {project.hackathonMode.mvpThresholdPercent}%</span>
              <span aria-hidden="true" className="text-[#C7C2B8]">/</span>
              <span>Demo {project.hackathonMode.demoReadinessPercent}%</span>
              <span aria-hidden="true" className="text-[#C7C2B8]">/</span>
              <span>Deploy {project.hackathonMode.deploymentReadinessPercent}%</span>
            </div>
          )}
        </MaskedHeadlineReveal>
      </section>

      {/* =====================================================================
          DISCREPANCY CALLOUT — Crisp Editorial Alert Surface
         ===================================================================== */}
      {inconsistentTasks.length > 0 && (
        <EditorialReveal y={14}>
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#B91C1C]/20 shadow-[0_8px_28px_-14px_rgba(185,28,28,0.14)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <ShieldAlert className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-[#B91C1C]">Plan vs. Code Discrepancy</span>
                  <span aria-hidden="true" className="text-[#C7C2B8]">·</span>
                  <span className="font-mono text-[#6B6760] tabular-nums">
                    {inconsistentTasks.length} mismatch detected
                  </span>
                </div>
                <p className="text-sm text-[#2B2A28] leading-relaxed">
                  <strong className="font-semibold text-[#111111]">
                    {inconsistentTasks[0]?.title}
                  </strong>{' '}
                  is marked Done, while GitHub shows PR #{inconsistentTasks[0]?.linkedPrNumber || 42} unmerged with failing integration tests.
                </p>
              </div>
            </div>
            <button
              onClick={() => onSelectTask(inconsistentTasks[0])}
              className="px-4 py-2.5 rounded-full text-xs font-semibold text-[#FAF9F6] bg-[#B91C1C] hover:bg-[#991B1B] transition shrink-0 cursor-pointer whitespace-nowrap"
            >
              Inspect Evidence
            </button>
          </div>
        </EditorialReveal>
      )}

      {/* =====================================================================
          SECTION 1: MATTE OBSIDIAN HEALTH INSTRUMENT + PURE WHITE TRAJECTORY
          Signature Apple juxtaposition of Black, White, and Warm Beige
         ===================================================================== */}
      <EditorialReveal>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Matte Obsidian Black Health Gauge */}
          <LuminousCard
            variant="obsidian"
            onClick={onOpenHealthModal}
            className="lg:col-span-5 rounded-3xl p-7 flex flex-col justify-between gap-7"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-semibold text-[#FAF9F6]">
                  Project Health
                </h2>
                <p className="text-xs text-[#A39F97]">
                  Deterministic index · Click for full breakdown
                </p>
              </div>
              <span className={`text-xs font-mono font-medium ${healthTextToneOnObsidian}`}>
                {health.status}
              </span>
            </div>

            {/* Radial Precision Gauge */}
            <div className="flex items-center gap-6 py-1">
              <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 148 148">
                  <circle
                    cx="74"
                    cy="74"
                    r={radius}
                    fill="none"
                    stroke="rgba(245,243,238,0.1)"
                    strokeWidth="8"
                  />
                  <motion.circle
                    cx="74"
                    cy="74"
                    r={radius}
                    fill="none"
                    stroke={healthAccent}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: dashOffset }}
                    transition={{ duration: 1.15, ease: APPLE_EASE }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <AnimatedNumber
                    value={health.overallScore}
                    className={`font-display text-4xl font-bold ${healthTextToneOnObsidian}`}
                  />
                  <span className="font-mono text-[11px] text-[#8E8A82]">out of 100</span>
                </div>
              </div>

              <div className="flex-1 space-y-2.5 text-xs">
                {[
                  { label: 'Execution', val: health.executionScore },
                  { label: 'Task Progress', val: health.taskProgressScore },
                  { label: 'CI Stability', val: health.ciStabilityScore },
                  { label: 'Dependencies', val: health.dependencyHealthScore },
                  { label: 'Deadline Risk', val: health.deadlineRiskScore },
                ].map((metric) => (
                  <div key={metric.label} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[#A39F97]">{metric.label}</span>
                      <span className="font-mono text-[#F5F3EE] tabular-nums">
                        {metric.val}%
                      </span>
                    </div>
                    <div className="h-[3px] w-full bg-white/[0.1] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: metric.val / 100 }}
                        transition={{ duration: 0.95, ease: APPLE_EASE }}
                        className="h-full origin-left rounded-full"
                        style={{
                          backgroundColor:
                            metric.val >= 75
                              ? '#34D399'
                              : metric.val >= 55
                              ? '#F59E0B'
                              : '#F87171',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </LuminousCard>

          {/* Crisp Pure White Deadline Trajectory Card */}
          <LuminousCard
            variant="white"
            className="lg:col-span-7 rounded-3xl p-7 flex flex-col justify-between gap-7"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-semibold text-[#111111]">
                  Deadline Trajectory
                </h2>
                <p className="text-xs text-[#6B6760]">
                  Velocity forecast estimated from remaining effort and open blockers
                </p>
              </div>
              <div className="text-right font-mono text-xs tabular-nums">
                <span className="text-[#7C7870]">Buffer </span>
                <span
                  className={`font-semibold ${
                    trajectory.bufferHours < 0
                      ? 'text-[#B91C1C]'
                      : trajectory.bufferHours < 2
                      ? 'text-[#B45309]'
                      : 'text-[#15803D]'
                  }`}
                >
                  {trajectory.bufferHours > 0
                    ? `+${trajectory.bufferHours}h`
                    : `${trajectory.bufferHours}h`}
                </span>
              </div>
            </div>

            {/* Architectural Telemetry Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-5 border-y border-[#111111]/[0.07]">
              <div className="space-y-1">
                <span className="text-xs text-[#7C7870] block">Estimated completion</span>
                <div className="font-mono text-base font-semibold text-[#111111] tabular-nums">
                  {trajectory.expectedCompletionTime}
                </div>
                <span className="text-[11px] font-mono text-[#7C7870] tabular-nums">
                  {trajectory.estimatedHoursRemaining}h effective effort
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-[#7C7870] block">Submission cutoff</span>
                <div className="font-mono text-base font-semibold text-[#111111] tabular-nums">
                  {trajectory.submissionDeadline}
                </div>
                <span className="text-[11px] font-mono text-[#7C7870] tabular-nums">
                  {trajectory.hoursRemaining}h remaining
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-[#7C7870] block">Observed velocity</span>
                <div className="font-mono text-base font-semibold text-[#111111] tabular-nums">
                  {trajectory.velocityTasksPerHour} tasks/hr
                </div>
                <span className="text-[11px] text-[#7C7870]">Calculated estimate</span>
              </div>
            </div>

            {/* Visual Horizon Track */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[#6B6760]">
                <span>Projected completion runway</span>
                <span className="font-mono tabular-nums text-[#111111] font-medium">
                  {progressRatio}% of remaining window
                </span>
              </div>
              <div className="h-2 w-full bg-[#EFECE5] rounded-full overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: progressRatio / 100 }}
                  transition={{ duration: 1.05, ease: APPLE_EASE }}
                  className={`h-full origin-left rounded-full ${
                    trajectory.isAtRisk ? 'bg-[#B91C1C]' : 'bg-[#111111]'
                  }`}
                />
              </div>
              <p className="text-xs text-[#57544E] leading-relaxed">
                {trajectory.isAtRisk
                  ? trajectory.riskMessage
                  : `Current delivery trajectory keeps a ${trajectory.bufferHours}h safety buffer before final submission. Unblocking Auth CI preserves this margin.`}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 text-xs text-[#6B6760]">
              <span className="font-mono tabular-nums">
                {tasks.filter((t) => t.priority === 'CRITICAL').length} critical-path tasks tracked
              </span>
              <button
                onClick={() => onNavigateToTab('dependencies')}
                className="flex items-center gap-1.5 text-[#111111] hover:opacity-70 font-semibold transition cursor-pointer"
              >
                <span>Open Dependency Graph</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </LuminousCard>
        </section>
      </EditorialReveal>

      {/* =====================================================================
          SECTION 2: ACTIVE BLOCKERS & TOP STRATEGIC RISKS (Editorial Rhythm)
         ===================================================================== */}
      <EditorialReveal delay={0.05}>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Active Execution Blockers */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-baseline justify-between pb-3 border-b border-[#111111]/[0.1]">
              <h2 className="font-display text-xl font-semibold text-[#111111]">
                Active Execution Blockers
              </h2>
              <span className="font-mono text-xs font-semibold text-[#B91C1C] tabular-nums">
                {blockedTasks.length} held
              </span>
            </div>

            {blockedTasks.length === 0 ? (
              <div className="py-10 text-sm text-[#57544E] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                <span>No execution blockers detected across the dependency graph.</span>
              </div>
            ) : (
              <div className="divide-y divide-[#111111]/[0.07]">
                {blockedTasks.map((task) => {
                  const owner = members.find((m) => m.id === task.ownerId);
                  return (
                    <div
                      key={task.id}
                      onClick={() => onSelectTask(task)}
                      className="py-4 group cursor-pointer flex items-start justify-between gap-4 hover:bg-white/75 -mx-3 px-3 rounded-xl transition-colors"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 text-sm">
                          <AlertTriangle className="w-3.5 h-3.5 text-[#B91C1C] shrink-0" />
                          <span className="font-semibold text-[#111111] truncate">
                            {task.title}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6760]">
                          <span className="text-[#B45309] font-medium">Inference</span>
                          <span aria-hidden="true" className="text-[#C7C2B8]">·</span>
                          <span className="font-mono text-[11px] truncate">
                            Waiting on {task.evidence?.upstreamBlockers.join(', ') || 'upstream PR'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        {owner && (
                          <MemberAvatar
                            memberId={owner.id}
                            name={owner.name}
                            avatarUrl={owner.avatarUrl}
                            size="xs"
                          />
                        )}
                        <ArrowRight className="w-3.5 h-3.5 text-[#9B968D] group-hover:text-[#111111] transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Top Strategic Risks */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-baseline justify-between pb-3 border-b border-[#111111]/[0.1]">
              <h2 className="font-display text-xl font-semibold text-[#111111]">
                Strategic Risk Signals
              </h2>
              <button
                onClick={() => onNavigateToTab('risks')}
                className="text-xs text-[#111111] hover:opacity-70 font-semibold transition cursor-pointer"
              >
                All {risks.length} risks →
              </button>
            </div>

            <div className="divide-y divide-[#111111]/[0.07]">
              {risks.slice(0, 3).map((risk) => (
                <div key={risk.id} className="py-4 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-sm font-semibold text-[#111111]">{risk.title}</h3>
                    <span
                      className={`font-mono text-[11px] font-semibold shrink-0 ${
                        risk.severity === 'CRITICAL'
                          ? 'text-[#B91C1C]'
                          : risk.severity === 'HIGH'
                          ? 'text-[#B45309]'
                          : 'text-[#6B6760]'
                      }`}
                    >
                      {risk.severity} · {risk.confidence}%
                    </span>
                  </div>
                  <p className="text-xs text-[#57544E] leading-relaxed">{risk.impact}</p>
                  <p className="text-xs text-[#111111] font-medium pt-0.5">
                    Next step: {risk.recommendedAction}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </EditorialReveal>

      {/* =====================================================================
          SECTION 3: ACTIVE ENGINEERING SIGNALS & TEAM PULSE
         ===================================================================== */}
      <EditorialReveal delay={0.08}>
        <LuminousCard variant="white" className="rounded-3xl p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#111111]/[0.07]">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#111111]">
                Active Codebase & Team Alignment
              </h2>
              <p className="text-xs text-[#6B6760] mt-0.5">
                Live branches reconciled directly with team ownership
              </p>
            </div>
            <div className="flex items-center gap-5 text-xs font-medium">
              <button
                onClick={() => onNavigateToTab('tasks')}
                className="text-[#57544E] hover:text-[#111111] transition cursor-pointer"
              >
                All Tasks
              </button>
              <button
                onClick={() => onNavigateToTab('team')}
                className="text-[#57544E] hover:text-[#111111] transition cursor-pointer"
              >
                Team Load
              </button>
              <button
                onClick={() => onNavigateToTab('github')}
                className="text-[#111111] font-semibold hover:opacity-70 transition cursor-pointer"
              >
                GitHub Pulse →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {tasks
              .filter((t) => t.status === 'IN_PROGRESS' || t.status === 'IN_REVIEW')
              .slice(0, 3)
              .map((task) => {
                const owner = members.find((m) => m.id === task.ownerId);
                return (
                  <div
                    key={task.id}
                    onClick={() => onSelectTask(task)}
                    className="group cursor-pointer space-y-3 py-1"
                  >
                    <div className="flex items-center justify-between text-xs text-[#6B6760]">
                      <span className="font-mono">{task.status.replace('_', ' ')}</span>
                      <span className="font-mono tabular-nums font-semibold text-[#111111]">
                        {task.evidence?.deterministicProgress || 0}%
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#111111] group-hover:opacity-75 transition-opacity line-clamp-1">
                      {task.title}
                    </h3>
                    <div className="h-[3px] w-full bg-[#EFECE5] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#111111] rounded-full transition-all duration-500"
                        style={{ width: `${task.evidence?.deterministicProgress || 0}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#6B6760] pt-1">
                      <span className="flex items-center gap-2 truncate">
                        {owner && (
                          <MemberAvatar
                            memberId={owner.id}
                            name={owner.name}
                            avatarUrl={owner.avatarUrl}
                            size="xs"
                          />
                        )}
                        <span className="truncate">{owner?.name || 'Unassigned'}</span>
                      </span>
                      <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#7C7870]">
                        {task.linkedPrNumber ? (
                          <>
                            <GitPullRequest className="w-3 h-3 text-[#111111]" />
                            <span>#{task.linkedPrNumber}</span>
                          </>
                        ) : (
                          <>
                            <GitBranch className="w-3 h-3 text-[#7C7870]" />
                            <span className="truncate max-w-[90px]">{task.linkedBranch || 'main'}</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        </LuminousCard>
      </EditorialReveal>
    </div>
  );
};
