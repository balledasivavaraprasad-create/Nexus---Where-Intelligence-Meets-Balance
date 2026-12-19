import React, { useState } from 'react';
import {
  Search,
  Plus,
  GitBranch,
  GitPullRequest,
  AlertTriangle,
  ShieldAlert,
  LayoutGrid,
  List,
} from 'lucide-react';
import { Task, ProjectMember, TaskStatus } from '../types';
import { MemberAvatar } from '../components/MemberAvatar';
import { LuminousCard, MaskedHeadlineReveal } from '../components/MotionPrimitives';

interface TasksViewProps {
  tasks: Task[];
  members: ProjectMember[];
  onSelectTask: (task: Task) => void;
  onOpenCreateTaskModal: () => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
}

const STATUS_META: Record<TaskStatus, { label: string; tone: string }> = {
  TODO: { label: 'Queued', tone: 'text-[#6B6760]' },
  IN_PROGRESS: { label: 'In Progress', tone: 'text-[#111111]' },
  BLOCKED: { label: 'Blocked', tone: 'text-[#B91C1C]' },
  IN_REVIEW: { label: 'In Review', tone: 'text-[#B45309]' },
  DONE: { label: 'Delivered', tone: 'text-[#15803D]' },
};

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  members,
  onSelectTask,
  onOpenCreateTaskModal,
}) => {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterOwner, setFilterOwner] = useState<string>('all');

  const statuses: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'BLOCKED', 'IN_REVIEW', 'DONE'];

  const filteredTasks = tasks.filter((t) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q) ||
      (t.linkedBranch || '').toLowerCase().includes(q);
    const matchesPriority = filterPriority === 'all' || t.priority === filterPriority;
    const matchesOwner = filterOwner === 'all' || t.ownerId === filterOwner;
    return matchesSearch && matchesPriority && matchesOwner;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 space-y-7">
      {/* Header */}
      <MaskedHeadlineReveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#111111]/[0.08]">
          <div className="space-y-1.5">
            <div className="text-xs text-[#6B6760]">
              Engineering Backlog ·{' '}
              <span className="font-mono tabular-nums font-semibold text-[#111111]">
                {tasks.length}
              </span>{' '}
              tasks reconciled with repository signals
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
              What needs to be done
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Segmented Control */}
            <div className="flex items-center p-1 bg-[#E9E4DA] rounded-xl border border-[#111111]/[0.07]">
              <button
                onClick={() => setViewMode('kanban')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  viewMode === 'kanban'
                    ? 'bg-[#111111] text-[#FAF9F6] shadow-sm'
                    : 'text-[#57544E] hover:text-[#111111]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Board</span>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#111111] text-[#FAF9F6] shadow-sm'
                    : 'text-[#57544E] hover:text-[#111111]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Table</span>
              </button>
            </div>

            <button
              onClick={onOpenCreateTaskModal}
              className="btn-obsidian flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Task</span>
            </button>
          </div>
        </div>
      </MaskedHeadlineReveal>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-[#7C7870] absolute left-3.5 top-2.5" />
          <input
            type="text"
            placeholder="Filter by title, task ID, or git branch..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-[#111111]/[0.1] hover:border-[#111111]/[0.2] rounded-xl pl-10 pr-4 py-2 text-xs text-[#111111] placeholder-[#9B968D] focus:outline-none focus:border-[#111111] transition shadow-[0_1px_2px_rgba(17,17,17,0.02)]"
          />
        </div>

        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="bg-white border border-[#111111]/[0.1] rounded-xl px-3.5 py-2 text-xs text-[#111111] focus:outline-none cursor-pointer"
        >
          <option value="all">All Priorities</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>

        <select
          value={filterOwner}
          onChange={(e) => setFilterOwner(e.target.value)}
          className="bg-white border border-[#111111]/[0.1] rounded-xl px-3.5 py-2 text-xs text-[#111111] focus:outline-none cursor-pointer"
        >
          <option value="all">All Engineers</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {/* Kanban Board */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-6">
          {statuses.map((status) => {
            const colTasks = filteredTasks.filter((t) => t.status === status);
            const meta = STATUS_META[status];

            return (
              <div key={status} className="min-w-[235px] space-y-3">
                {/* Column Header */}
                <div className="flex items-baseline justify-between pb-2.5 border-b border-[#111111]/[0.1] px-1">
                  <span className={`text-xs font-semibold ${meta.tone}`}>{meta.label}</span>
                  <span className="font-mono text-xs text-[#7C7870] tabular-nums">
                    {colTasks.length}
                  </span>
                </div>

                {/* Task Cards */}
                <div className="space-y-3">
                  {colTasks.map((task) => {
                    const owner = members.find((m) => m.id === task.ownerId);
                    const inconsistencies = task.evidence?.inconsistencies || [];
                    const hasDiscrepancy = inconsistencies.length > 0;
                    const prog = task.evidence?.deterministicProgress || 0;

                    return (
                      <LuminousCard
                        key={task.id}
                        variant="white"
                        onClick={() => onSelectTask(task)}
                        className={`rounded-2xl p-4 space-y-3 ${
                          hasDiscrepancy ? 'border-[#B91C1C]/35 bg-[#FFFBFB]' : ''
                        }`}
                      >
                        {hasDiscrepancy && (
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#B91C1C]">
                            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">Code mismatch detected</span>
                          </div>
                        )}

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-mono text-[#7C7870]">
                            <span className="truncate max-w-[120px]">{task.id}</span>
                            <span
                              className={
                                task.priority === 'CRITICAL'
                                  ? 'text-[#B91C1C] font-semibold'
                                  : task.priority === 'HIGH'
                                  ? 'text-[#B45309] font-medium'
                                  : 'text-[#7C7870]'
                              }
                            >
                              {task.priority.charAt(0) + task.priority.slice(1).toLowerCase()}
                            </span>
                          </div>
                          <h3 className="text-[13px] font-semibold text-[#111111] leading-snug line-clamp-2">
                            {task.title}
                          </h3>
                        </div>

                        {/* Git Signals inline */}
                        {(task.linkedBranch || task.linkedPrNumber) && (
                          <div className="flex items-center gap-2.5 text-[11px] font-mono text-[#6B6760]">
                            {task.linkedBranch && (
                              <span className="flex items-center gap-1 truncate max-w-[125px] text-[#57544E]">
                                <GitBranch className="w-3 h-3 shrink-0 text-[#7C7870]" />
                                <span className="truncate">{task.linkedBranch}</span>
                              </span>
                            )}
                            {task.linkedPrNumber && (
                              <span className="flex items-center gap-1 text-[#111111] font-medium shrink-0">
                                <GitPullRequest className="w-3 h-3 text-[#6B6760]" />
                                #{task.linkedPrNumber}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Progress Hairline */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] font-mono text-[#7C7870] tabular-nums">
                            <span>Verified</span>
                            <span className="text-[#111111] font-medium">{prog}%</span>
                          </div>
                          <div className="h-[3px] w-full bg-[#EFECE5] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#111111] rounded-full"
                              style={{ width: `${prog}%` }}
                            />
                          </div>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between pt-2 border-t border-[#111111]/[0.06] text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <MemberAvatar
                              memberId={owner?.id}
                              name={owner?.name}
                              avatarUrl={owner?.avatarUrl}
                              size="xs"
                            />
                            <span className="text-[11px] text-[#57544E] truncate">
                              {owner?.name.split(' ')[0] || 'Unassigned'}
                            </span>
                          </div>
                          {(task.evidence?.upstreamBlockers.length ?? 0) > 0 && (
                            <span className="flex items-center gap-1 text-[11px] text-[#B91C1C] font-semibold">
                              <AlertTriangle className="w-3 h-3" />
                              <span>Blocked</span>
                            </span>
                          )}
                        </div>
                      </LuminousCard>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* High-Density Table View */
        <div className="editorial-surface rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#111111]/[0.08] text-[#6B6760] font-medium bg-[#FAF9F6]">
              <tr>
                <th className="py-3.5 px-4">Task</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4 text-right">Verified</th>
                <th className="py-3.5 px-4">Git Signal</th>
                <th className="py-3.5 px-4">Engineer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111111]/[0.06]">
              {filteredTasks.map((t) => {
                const owner = members.find((m) => m.id === t.ownerId);
                const hasInconsistency = (t.evidence?.inconsistencies.length ?? 0) > 0;
                const statusInfo = STATUS_META[t.status];

                return (
                  <tr
                    key={t.id}
                    onClick={() => onSelectTask(t)}
                    className="hover:bg-[#F5F3EE]/80 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#111111] flex items-center gap-2">
                        <span>{t.title}</span>
                        {hasInconsistency && (
                          <span className="text-[11px] text-[#B91C1C] font-semibold">
                            · Mismatch
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[11px] text-[#7C7870]">{t.id}</span>
                    </td>
                    <td className={`py-3.5 px-4 font-semibold ${statusInfo.tone}`}>
                      {statusInfo.label}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#57544E]">{t.priority}</td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#111111]">
                      {t.evidence?.deterministicProgress || 0}%
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#6B6760]">
                      {t.linkedBranch || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2 text-[#2B2A28]">
                        <MemberAvatar
                          memberId={owner?.id}
                          name={owner?.name}
                          avatarUrl={owner?.avatarUrl}
                          size="xs"
                        />
                        <span>{owner?.name || 'Unassigned'}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
