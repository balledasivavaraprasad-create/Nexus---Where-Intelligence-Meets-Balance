import React, { useState } from 'react';
import {
  GitCommit,
  GitPullRequest,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import { ActivityEvent } from '../types';
import { EditorialReveal, MaskedHeadlineReveal } from '../components/MotionPrimitives';

interface ActivityViewProps {
  activity: ActivityEvent[];
  onSelectTaskId?: (taskId: string) => void;
}

const FILTERS = [
  { id: 'all', label: 'All Events' },
  { id: 'commits', label: 'Commits' },
  { id: 'ci', label: 'CI Runs' },
  { id: 'pr', label: 'Pull Requests' },
  { id: 'alerts', label: 'Alerts' },
];

export const ActivityView: React.FC<ActivityViewProps> = ({ activity, onSelectTaskId }) => {
  const [filterType, setFilterType] = useState<string>('all');

  const filteredEvents = activity.filter((event) => {
    if (filterType === 'all') return true;
    if (filterType === 'commits') return event.type === 'commit';
    if (filterType === 'ci') return event.type === 'ci_passed' || event.type === 'ci_failed';
    if (filterType === 'pr') return event.type.startsWith('pr_');
    if (filterType === 'alerts')
      return event.type === 'inconsistency_detected' || event.type === 'blocker_detected';
    return true;
  });

  const getEventIcon = (type: ActivityEvent['type']) => {
    switch (type) {
      case 'commit':
        return <GitCommit className="w-3.5 h-3.5 text-[#111111]" />;
      case 'ci_passed':
        return <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />;
      case 'ci_failed':
        return <AlertTriangle className="w-3.5 h-3.5 text-[#B91C1C]" />;
      case 'pr_opened':
      case 'pr_merged':
      case 'pr_approved':
        return <GitPullRequest className="w-3.5 h-3.5 text-[#111111]" />;
      case 'inconsistency_detected':
      case 'blocker_detected':
        return <ShieldAlert className="w-3.5 h-3.5 text-[#B45309]" />;
      default:
        return <Clock className="w-3.5 h-3.5 text-[#7C7870]" />;
    }
  };

  const getEventTone = (type: ActivityEvent['type']) => {
    switch (type) {
      case 'ci_passed':
        return 'text-[#15803D]';
      case 'ci_failed':
        return 'text-[#B91C1C]';
      case 'inconsistency_detected':
      case 'blocker_detected':
        return 'text-[#B45309]';
      default:
        return 'text-[#57544E]';
    }
  };

  return (
    <div className="px-6 lg:px-10 py-10 max-w-5xl mx-auto space-y-10">
      {/* Header */}
      <MaskedHeadlineReveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#111111]/[0.08]">
          <div className="space-y-2.5">
            <div className="text-xs font-mono text-[#6B6760] tabular-nums">
              {activity.length} recorded engineering signals
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
              Engineering Timeline
            </h1>
            <p className="text-sm text-[#57544E]">
              Chronological stream from GitHub webhooks, CI runners, and deterministic state reconciliation.
            </p>
          </div>

          {/* Interactive Segmented Filter */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#E9E4DA] border border-[#111111]/[0.07] self-start md:self-end">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilterType(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                  filterType === f.id
                    ? 'bg-[#111111] text-[#FAF9F6] font-semibold shadow-sm'
                    : 'text-[#57544E] hover:text-[#111111]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </MaskedHeadlineReveal>

      {/* Chronological Timeline */}
      <div className="relative pl-8 space-y-5 before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-px before:bg-[#111111]/[0.12]">
        {filteredEvents.length === 0 && (
          <div className="editorial-surface rounded-2xl p-8 text-center text-sm text-[#6B6760]">
            No engineering signals match the selected filter.
          </div>
        )}

        {filteredEvents.map((event, idx) => {
          const timeFormatted = new Date(event.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          });

          return (
            <EditorialReveal key={event.id} delay={Math.min(idx * 0.03, 0.25)} y={12} scale={false}>
              <div className="relative group">
                {/* Node Indicator */}
                <div className="absolute -left-8 top-4 w-6 h-6 rounded-full bg-white border border-[#111111]/[0.16] flex items-center justify-center shadow-xs">
                  {getEventIcon(event.type)}
                </div>

                {/* Event Surface */}
                <div className="editorial-surface rounded-2xl p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#111111]">{event.actor}</span>
                      <span className="text-[#C7C2B8]" aria-hidden="true">·</span>
                      <span className={`font-mono text-[11px] uppercase font-medium ${getEventTone(event.type)}`}>
                        {event.type.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#7C7870] tabular-nums">
                      {timeFormatted}
                    </span>
                  </div>

                  <p className="text-sm text-[#2B2A28] leading-relaxed">{event.summary}</p>

                  {event.details && (
                    <p className="text-xs text-[#6B6760] font-mono leading-relaxed pt-2 border-t border-[#111111]/[0.06]">
                      {event.details}
                    </p>
                  )}

                  {event.taskId && onSelectTaskId && (
                    <div className="pt-1">
                      <button
                        onClick={() => onSelectTaskId(event.taskId!)}
                        className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#111111] hover:opacity-70 transition cursor-pointer"
                      >
                        <span>Inspect task #{event.taskId}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </EditorialReveal>
          );
        })}
      </div>
    </div>
  );
};
