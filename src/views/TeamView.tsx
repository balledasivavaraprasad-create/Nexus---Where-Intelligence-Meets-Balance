import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Github, ArrowUpRight, X } from 'lucide-react';
import { ProjectMember, Task } from '../types';
import { MemberAvatar } from '../components/MemberAvatar';
import {
  LuminousCard,
  EditorialReveal,
  MaskedHeadlineReveal,
  APPLE_EASE,
} from '../components/MotionPrimitives';

interface TeamViewProps {
  members: ProjectMember[];
  tasks: Task[];
  onSelectTask: (task: Task) => void;
  onAddMember: (memberData: any) => void;
}

export const TeamView: React.FC<TeamViewProps> = ({
  members,
  tasks,
  onSelectTask,
  onAddMember,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Full-Stack Engineer');
  const [handle, setHandle] = useState('');
  const [primaryFocus, setPrimaryFocus] = useState('Core Architecture');

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddMember({
      name: name.trim(),
      email: email.trim() || 'dev@nexus.dev',
      role,
      githubHandle: handle.trim() || name.toLowerCase().replace(/\s+/g, '-'),
      primaryFocus,
    });
    setName('');
    setEmail('');
    setHandle('');
    setShowAddModal(false);
  };

  const overloadedCount = members.filter((m) => m.workloadPercentage > 40).length;

  return (
    <div className="px-6 lg:px-10 py-10 max-w-7xl mx-auto space-y-10">
      {/* Header */}
      <MaskedHeadlineReveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-[#111111]/[0.08]">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2.5 text-xs font-mono text-[#6B6760]">
              <span>{members.length} engineers</span>
              <span aria-hidden="true">·</span>
              <span className={overloadedCount > 0 ? 'text-[#B45309] font-semibold' : 'text-[#15803D] font-semibold'}>
                {overloadedCount > 0
                  ? `${overloadedCount} carrying heavy critical path`
                  : 'Balanced distribution'}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
              Team Cognitive Load
            </h1>
            <p className="text-sm text-[#57544E] leading-relaxed">
              Evaluating architectural ownership, active blockers, and bus-factor concentration rather than raw commit volume.
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="btn-obsidian flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-xs cursor-pointer shrink-0 self-start sm:self-end"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Engineer</span>
          </button>
        </div>
      </MaskedHeadlineReveal>

      {/* Members Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.map((member, idx) => {
          const assignedTasks = tasks.filter((t) => t.ownerId === member.id);
          const activeTasks = assignedTasks.filter(
            (t) => t.status === 'IN_PROGRESS' || t.status === 'IN_REVIEW'
          );
          const blockedTasks = assignedTasks.filter(
            (t) => t.status === 'BLOCKED' || (t.evidence?.upstreamBlockers.length ?? 0) > 0
          );
          const doneTasks = assignedTasks.filter((t) => t.status === 'DONE');
          const isHeavyLoad = member.workloadPercentage > 40;

          return (
            <EditorialReveal key={member.id} delay={idx * 0.05} y={16}>
              <LuminousCard
                variant={isHeavyLoad ? 'obsidian' : 'white'}
                className="rounded-3xl p-6 h-full flex flex-col justify-between space-y-6"
              >
                <div className="space-y-5">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <MemberAvatar
                        memberId={member.id}
                        name={member.name}
                        avatarUrl={member.avatarUrl}
                        size="lg"
                      />
                      <div className="min-w-0">
                        <h3
                          className={`font-display text-base font-semibold truncate ${
                            isHeavyLoad ? 'text-[#FAF9F6]' : 'text-[#111111]'
                          }`}
                        >
                          {member.name}
                        </h3>
                        <p
                          className={`text-xs truncate ${
                            isHeavyLoad ? 'text-[#A39F97]' : 'text-[#6B6760]'
                          }`}
                        >
                          {member.role}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-[11px] font-mono font-semibold shrink-0 ${
                        isHeavyLoad ? 'text-rose-400' : 'text-[#15803D]'
                      }`}
                    >
                      {isHeavyLoad ? 'High Load' : 'Balanced'}
                    </span>
                  </div>

                  {/* Handle & Domain */}
                  <div className="space-y-1.5 text-xs">
                    <div
                      className={`flex items-center gap-1.5 font-mono ${
                        isHeavyLoad ? 'text-[#A39F97]' : 'text-[#6B6760]'
                      }`}
                    >
                      <Github className="w-3.5 h-3.5 opacity-70" />
                      <span>@{member.githubHandle}</span>
                    </div>
                    <div className={isHeavyLoad ? 'text-[#A39F97]' : 'text-[#6B6760]'}>
                      Domain:{' '}
                      <span
                        className={`font-semibold ${
                          isHeavyLoad ? 'text-[#F5F3EE]' : 'text-[#111111]'
                        }`}
                      >
                        {member.primaryFocus}
                      </span>
                    </div>
                  </div>

                  {/* Critical Path Share Bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className={isHeavyLoad ? 'text-[#8E8A82]' : 'text-[#7C7870]'}>
                        Critical Path Share
                      </span>
                      <span
                        className={`tabular-nums font-semibold ${
                          isHeavyLoad ? 'text-rose-400' : 'text-[#111111]'
                        }`}
                      >
                        {member.workloadPercentage}%
                      </span>
                    </div>
                    <div
                      className={`h-1.5 w-full rounded-full overflow-hidden ${
                        isHeavyLoad ? 'bg-white/[0.12]' : 'bg-[#EFECE5]'
                      }`}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${Math.min(100, member.workloadPercentage)}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.75, ease: APPLE_EASE }}
                        className={`h-full rounded-full ${
                          isHeavyLoad ? 'bg-rose-400' : 'bg-[#111111]'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Inline Telemetry Strip */}
                  <div
                    className={`flex items-center justify-between py-3 border-y font-mono text-xs tabular-nums ${
                      isHeavyLoad ? 'border-white/[0.1]' : 'border-[#111111]/[0.07]'
                    }`}
                  >
                    <div>
                      <span className={`mr-1.5 ${isHeavyLoad ? 'text-[#8E8A82]' : 'text-[#7C7870]'}`}>
                        Active
                      </span>
                      <span
                        className={`font-semibold ${
                          isHeavyLoad ? 'text-[#FAF9F6]' : 'text-[#111111]'
                        }`}
                      >
                        {activeTasks.length}
                      </span>
                    </div>
                    <span className="opacity-30" aria-hidden="true">·</span>
                    <div>
                      <span className={`mr-1.5 ${isHeavyLoad ? 'text-[#8E8A82]' : 'text-[#7C7870]'}`}>
                        Blocked
                      </span>
                      <span
                        className={
                          blockedTasks.length > 0
                            ? isHeavyLoad
                              ? 'text-rose-400 font-semibold'
                              : 'text-[#B91C1C] font-semibold'
                            : isHeavyLoad
                            ? 'text-[#A39F97]'
                            : 'text-[#6B6760]'
                        }
                      >
                        {blockedTasks.length}
                      </span>
                    </div>
                    <span className="opacity-30" aria-hidden="true">·</span>
                    <div>
                      <span className={`mr-1.5 ${isHeavyLoad ? 'text-[#8E8A82]' : 'text-[#7C7870]'}`}>
                        Done
                      </span>
                      <span
                        className={`font-semibold ${
                          isHeavyLoad ? 'text-emerald-400' : 'text-[#15803D]'
                        }`}
                      >
                        {doneTasks.length}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Assigned Deliverables */}
                <div className="space-y-2">
                  <span
                    className={`text-[11px] font-mono block ${
                      isHeavyLoad ? 'text-[#8E8A82]' : 'text-[#7C7870]'
                    }`}
                  >
                    Assigned Deliverables
                  </span>
                  {assignedTasks.length === 0 ? (
                    <p
                      className={`text-xs py-2 ${
                        isHeavyLoad ? 'text-[#8E8A82]' : 'text-[#7C7870]'
                      }`}
                    >
                      No active tasks assigned.
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {assignedTasks.slice(0, 3).map((task) => (
                        <button
                          key={task.id}
                          onClick={() => onSelectTask(task)}
                          className={`w-full text-left py-2 px-2.5 -mx-2.5 rounded-xl transition flex items-center justify-between gap-3 group cursor-pointer ${
                            isHeavyLoad ? 'hover:bg-white/[0.08]' : 'hover:bg-[#F5F3EE]'
                          }`}
                        >
                          <span
                            className={`text-xs truncate ${
                              isHeavyLoad
                                ? 'text-[#E7E4DC] group-hover:text-white'
                                : 'text-[#2B2A28] group-hover:text-[#111111]'
                            }`}
                          >
                            {task.title}
                          </span>
                          <span className="flex items-center gap-1.5 shrink-0 font-mono text-[10px]">
                            <span
                              className={
                                task.status === 'DONE'
                                  ? isHeavyLoad
                                    ? 'text-emerald-400'
                                    : 'text-[#15803D]'
                                  : task.status === 'BLOCKED'
                                  ? isHeavyLoad
                                    ? 'text-rose-400'
                                    : 'text-[#B91C1C]'
                                  : isHeavyLoad
                                  ? 'text-amber-300'
                                  : 'text-[#B45309]'
                              }
                            >
                              {task.status.replace('_', ' ')}
                            </span>
                            <ArrowUpRight className="w-3 h-3 opacity-50 group-hover:opacity-100 transition" />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </LuminousCard>
            </EditorialReveal>
          );
        })}
      </div>

      {/* Add Developer Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setShowAddModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/45 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.28, ease: APPLE_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-[#111111]/[0.1] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#111111]/[0.08]">
                <h2 className="font-display text-lg font-semibold text-[#111111]">
                  Add Team Engineer
                </h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-[#7C7870] hover:text-[#111111] p-1 rounded-lg hover:bg-[#F5F3EE] transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateMember} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[11px] font-mono text-[#6B6760] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alex Rivera"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#111111]/[0.12] focus:border-[#111111] rounded-xl px-3.5 py-2.5 text-[#111111] placeholder-[#9B968D] focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-[#6B6760] mb-1.5">
                    GitHub Username
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. alex-rivera"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#111111]/[0.12] focus:border-[#111111] rounded-xl px-3.5 py-2.5 text-[#111111] placeholder-[#9B968D] font-mono focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-[#6B6760] mb-1.5">
                    Engineering Role
                  </label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#111111]/[0.12] focus:border-[#111111] rounded-xl px-3.5 py-2.5 text-[#111111] focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-[#6B6760] mb-1.5">
                    Primary Domain Focus
                  </label>
                  <input
                    type="text"
                    value={primaryFocus}
                    onChange={(e) => setPrimaryFocus(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#111111]/[0.12] focus:border-[#111111] rounded-xl px-3.5 py-2.5 text-[#111111] focus:outline-none transition"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-full text-[#57544E] hover:text-[#111111] bg-[#EFECE5] hover:bg-[#E5E0D5] transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-obsidian px-5 py-2 rounded-full font-semibold cursor-pointer"
                  >
                    Add Engineer
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
