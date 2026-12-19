import React from 'react';
import { motion } from 'motion/react';
import { X, GitBranch, GitPullRequest, ShieldAlert, Cpu } from 'lucide-react';
import { Task, ProjectMember, TaskStatus, TaskPriority } from '../types';
import { MemberAvatar } from './MemberAvatar';
import { APPLE_EASE } from './MotionPrimitives';

interface TaskDetailModalProps {
  task: Task | null;
  onClose: () => void;
  members: ProjectMember[];
  allTasks: Task[];
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  task,
  onClose,
  members,
  allTasks,
  onUpdateTask,
}) => {
  if (!task) return null;

  const owner = members.find((m) => m.id === task.ownerId);
  const evidence = task.evidence;
  const inconsistencies = evidence?.inconsistencies || [];

  const handleToggleCriterion = (criterionId: string) => {
    const updated = task.acceptanceCriteria.map((c) =>
      c.id === criterionId ? { ...c, completed: !c.completed } : c
    );
    onUpdateTask(task.id, { acceptanceCriteria: updated });
  };

  const handleStatusChange = (newStatus: TaskStatus) => {
    onUpdateTask(task.id, { status: newStatus });
  };

  const handlePriorityChange = (newPriority: TaskPriority) => {
    onUpdateTask(task.id, { priority: newPriority });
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
        className="bg-white border border-[#111111]/[0.1] rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#111111]/[0.08] flex items-start justify-between gap-4 bg-[#FAF9F6]">
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="text-[#7C7870] uppercase">{task.id}</span>
              <span className="text-[#C7C2B8]" aria-hidden="true">·</span>
              <span
                className={
                  task.priority === 'CRITICAL'
                    ? 'text-[#B91C1C] font-semibold'
                    : task.priority === 'HIGH'
                    ? 'text-[#B45309] font-semibold'
                    : 'text-[#6B6760]'
                }
              >
                {task.priority}
              </span>
              {task.isMvp && (
                <>
                  <span className="text-[#C7C2B8]" aria-hidden="true">·</span>
                  <span className="text-[#111111] font-semibold">MVP Core</span>
                </>
              )}
            </div>
            <h2 className="font-display text-xl font-bold text-[#111111] leading-snug">
              {task.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            aria-label="Close task detail"
            className="text-[#7C7870] hover:text-[#111111] p-1.5 rounded-full hover:bg-[#EFECE5] transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-[#2B2A28]">
          {/* Consistency Warning */}
          {inconsistencies.length > 0 && (
            <div className="p-4 bg-[#FFF7F7] border border-[#B91C1C]/25 rounded-2xl space-y-2.5">
              <div className="flex items-center gap-2 text-[#B91C1C] font-mono font-semibold text-xs uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Consistency Discrepancy Detected</span>
              </div>
              {inconsistencies.map((inc, i) => (
                <div key={i} className="text-xs space-y-1.5">
                  <p className="font-semibold text-[#111111]">{inc.message}</p>
                  <p className="text-[#57544E] font-mono text-[11px] leading-relaxed">
                    Evidence: {inc.evidence}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Control Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-[#F5F3EE] rounded-2xl border border-[#111111]/[0.06] text-xs">
            <div>
              <span className="text-[11px] text-[#6B6760] font-mono block mb-1.5">Status</span>
              <select
                value={task.status}
                onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
                className="bg-white border border-[#111111]/[0.12] rounded-xl px-2.5 py-1.5 text-xs text-[#111111] font-medium focus:outline-none w-full cursor-pointer"
              >
                <option value="TODO">TODO</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="BLOCKED">BLOCKED</option>
                <option value="IN_REVIEW">IN_REVIEW</option>
                <option value="DONE">DONE</option>
              </select>
            </div>

            <div>
              <span className="text-[11px] text-[#6B6760] font-mono block mb-1.5">Priority</span>
              <select
                value={task.priority}
                onChange={(e) => handlePriorityChange(e.target.value as TaskPriority)}
                className="bg-white border border-[#111111]/[0.12] rounded-xl px-2.5 py-1.5 text-xs text-[#111111] font-medium focus:outline-none w-full cursor-pointer"
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>

            <div>
              <span className="text-[11px] text-[#6B6760] font-mono block mb-1.5">Assignee</span>
              <div className="flex items-center gap-2 text-[#111111] pt-0.5">
                {owner && (
                  <MemberAvatar
                    memberId={owner.id}
                    name={owner.name}
                    avatarUrl={owner.avatarUrl}
                    size="xs"
                  />
                )}
                <span className="truncate font-semibold">{owner ? owner.name : 'Unassigned'}</span>
              </div>
            </div>

            <div>
              <span className="text-[11px] text-[#6B6760] font-mono block mb-1.5">
                Code Progress
              </span>
              <div className="flex items-center gap-2.5 pt-1.5">
                <div className="flex-1 h-1.5 bg-[#E2DDD3] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#111111] rounded-full"
                    style={{ width: `${evidence?.deterministicProgress || 0}%` }}
                  />
                </div>
                <span className="font-mono text-[#111111] font-semibold tabular-nums">
                  {evidence?.deterministicProgress || 0}%
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#7C7870]">
              Description
            </h3>
            <p className="text-[#3A3834] text-sm leading-relaxed">{task.description}</p>
          </div>

          {/* Epistemic Evidence Split — Matte Obsidian Showcase */}
          <div className="p-5 bg-[#111111] text-[#F5F3EE] rounded-2xl space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono uppercase tracking-wider text-[#FAF9F6] flex items-center gap-2">
                <Cpu className="w-3.5 h-3.5 text-[#A39F97]" />
                <span>Engineering Evidence Reconciliation</span>
              </span>
              <span className="font-mono text-[#8E8A82]">
                Confidence:{' '}
                <strong className="text-[#FAF9F6]">{evidence?.confidence || 'Medium'}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-white/[0.1] text-xs">
              {/* Fact Column */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#A39F97]">
                  Fact · Observed GitHub Signals
                </div>
                <ul className="space-y-2 text-[11px] text-[#E7E4DC] font-mono">
                  {evidence?.branchName && (
                    <li className="flex items-center gap-2">
                      <GitBranch className="w-3.5 h-3.5 text-[#A39F97] shrink-0" />
                      <span>
                        {evidence.branchName} ({evidence.commitCount} commits)
                      </span>
                    </li>
                  )}
                  {evidence?.prNumber && (
                    <li className="flex items-center gap-2">
                      <GitPullRequest className="w-3.5 h-3.5 text-[#A39F97] shrink-0" />
                      <span>
                        PR #{evidence.prNumber} · {evidence.prStatus?.toUpperCase()}
                      </span>
                    </li>
                  )}
                  {evidence?.ciStatus && (
                    <li className="flex items-center gap-2">
                      <span
                        className={
                          evidence.ciStatus === 'passing' ? 'text-emerald-400' : 'text-rose-400'
                        }
                      >
                        CI {evidence.ciStatus.toUpperCase()} ({evidence.passingTests || 0}/
                        {evidence.totalTests || 0} passed)
                      </span>
                    </li>
                  )}
                  {evidence?.signals.map((sig, i) => (
                    <li key={i} className="text-[#A39F97]">
                      › {sig}
                    </li>
                  ))}
                </ul>
              </div>

              {/* AI Insight Column */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                  AI Insight · Project Lead Assessment
                </div>
                <p className="text-xs text-[#E7E4DC] leading-relaxed">
                  {task.status === 'DONE' && inconsistencies.length > 0
                    ? 'The task is declared complete, but PR #42 remains unmerged with failing tests. Return status to IN_REVIEW until integration tests pass.'
                    : task.status === 'BLOCKED'
                    ? 'Blocked by prerequisite backend contract. Recommend pairing to resolve the failing JWT test suite.'
                    : 'Implementation is progressing on the feature branch. Satisfy remaining acceptance criteria and finalize pull request review.'}
                </p>
                {evidence?.upstreamBlockers && evidence.upstreamBlockers.length > 0 && (
                  <div className="text-[11px] text-amber-300 font-mono pt-1">
                    Inference · Upstream Blockers: {evidence.upstreamBlockers.join(', ')}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Acceptance Criteria */}
          <div className="space-y-2.5">
            <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#7C7870]">
              Acceptance Criteria ({task.acceptanceCriteria.filter((c) => c.completed).length}/
              {task.acceptanceCriteria.length})
            </h3>
            <div className="divide-y divide-[#111111]/[0.06] bg-[#FAF9F6] rounded-2xl border border-[#111111]/[0.07] overflow-hidden">
              {task.acceptanceCriteria.map((c) => (
                <label
                  key={c.id}
                  onClick={() => handleToggleCriterion(c.id)}
                  className={`flex items-start gap-3 px-4 py-3 transition cursor-pointer text-xs hover:bg-[#F2EFE8] ${
                    c.completed ? 'text-[#8E8A82] line-through' : 'text-[#111111]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={c.completed}
                    onChange={() => {}}
                    className="mt-0.5 rounded border-[#111111]/25 accent-[#111111] cursor-pointer"
                  />
                  <span>{c.text}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Dependencies */}
          <div className="space-y-2.5">
            <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#7C7870]">
              Upstream Dependencies
            </h3>
            {task.dependencies.length === 0 ? (
              <p className="text-xs text-[#7C7870]">No upstream dependencies.</p>
            ) : (
              <div className="divide-y divide-[#111111]/[0.06] bg-[#FAF9F6] rounded-2xl border border-[#111111]/[0.07] overflow-hidden">
                {task.dependencies.map((depId) => {
                  const prereq = allTasks.find((t) => t.id === depId);
                  return (
                    <div
                      key={depId}
                      className="px-4 py-3 flex items-center justify-between gap-3 text-xs font-mono"
                    >
                      <span className="text-[#111111] truncate">
                        {prereq ? prereq.title : depId}
                      </span>
                      <span
                        className={
                          prereq?.status === 'DONE'
                            ? 'text-[#15803D] font-semibold shrink-0'
                            : 'text-[#B45309] font-semibold shrink-0'
                        }
                      >
                        {prereq?.status || 'UNKNOWN'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#111111]/[0.08] bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-3 text-xs text-[#7C7870]">
          <div className="flex items-center gap-2 font-mono tabular-nums">
            <span>Created {new Date(task.createdAt).toLocaleDateString()}</span>
            <span aria-hidden="true">·</span>
            <span>
              Synced{' '}
              {new Date(task.updatedAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
          <button
            onClick={onClose}
            className="btn-obsidian px-5 py-2 rounded-full font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
