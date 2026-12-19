import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Trash2 } from 'lucide-react';
import { ProjectMember, TaskPriority, Task } from '../types';
import { APPLE_EASE } from './MotionPrimitives';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  members: ProjectMember[];
  existingTasks: Task[];
  onCreateTask: (taskData: any) => void;
}

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
  isOpen,
  onClose,
  members,
  existingTasks,
  onCreateTask,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ownerId, setOwnerId] = useState(members[0]?.id || '');
  const [priority, setPriority] = useState<TaskPriority>('HIGH');
  const [isMvp, setIsMvp] = useState(true);
  const [linkedBranch, setLinkedBranch] = useState('');
  const [criteria, setCriteria] = useState<string[]>([
    'Automated integration tests pass',
    'Core API endpoint verified',
  ]);
  const [newCriterion, setNewCriterion] = useState('');
  const [selectedDependencies, setSelectedDependencies] = useState<string[]>([]);

  if (!isOpen) return null;

  const handleAddCriterion = () => {
    if (!newCriterion.trim()) return;
    setCriteria([...criteria, newCriterion.trim()]);
    setNewCriterion('');
  };

  const handleRemoveCriterion = (idx: number) => {
    setCriteria(criteria.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onCreateTask({
      title: title.trim(),
      description: description.trim(),
      ownerId: ownerId || members[0]?.id || '',
      priority,
      status: 'TODO',
      isMvp,
      linkedBranch: linkedBranch.trim() || undefined,
      dependencies: selectedDependencies,
      acceptanceCriteria: criteria.map((text, i) => ({
        id: `ac-custom-${Date.now()}-${i}`,
        text,
        completed: false,
      })),
      tags: [priority.toLowerCase(), isMvp ? 'mvp' : 'optional'],
    });

    setTitle('');
    setDescription('');
    setLinkedBranch('');
    setSelectedDependencies([]);
    onClose();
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
        className="bg-white border border-[#111111]/[0.1] rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#111111]/[0.08] flex items-center justify-between bg-[#FAF9F6]">
          <h2 className="font-display text-lg font-bold text-[#111111]">New Engineering Task</h2>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="text-[#7C7870] hover:text-[#111111] p-1.5 rounded-full hover:bg-[#EFECE5] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1 text-xs text-[#2B2A28]">
          <div>
            <label className="block text-[11px] font-mono text-[#6B6760] mb-1.5">
              Task Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. WebSocket Realtime Blocker Dispatcher"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#FAF9F6] border border-[#111111]/[0.12] focus:border-[#111111] rounded-xl px-3.5 py-2.5 text-[#111111] placeholder-[#9B968D] focus:outline-none transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#6B6760] mb-1.5">Description</label>
            <textarea
              rows={2}
              placeholder="What does this deliverable implement and how is it verified in code?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#FAF9F6] border border-[#111111]/[0.12] focus:border-[#111111] rounded-xl px-3.5 py-2.5 text-[#111111] placeholder-[#9B968D] focus:outline-none transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono text-[#6B6760] mb-1.5">Assignee</label>
              <select
                value={ownerId}
                onChange={(e) => setOwnerId(e.target.value)}
                className="w-full bg-[#FAF9F6] border border-[#111111]/[0.12] rounded-xl px-3 py-2.5 text-[#111111] focus:outline-none"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id} className="bg-white">
                    {m.name} ({m.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-[#6B6760] mb-1.5">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full bg-[#FAF9F6] border border-[#111111]/[0.12] rounded-xl px-3 py-2.5 text-[#111111] focus:outline-none"
              >
                <option value="LOW" className="bg-white">LOW</option>
                <option value="MEDIUM" className="bg-white">MEDIUM</option>
                <option value="HIGH" className="bg-white">HIGH</option>
                <option value="CRITICAL" className="bg-white">CRITICAL</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono text-[#6B6760] mb-1.5">
                Linked Git Branch
              </label>
              <input
                type="text"
                placeholder="e.g. feature/realtime-events"
                value={linkedBranch}
                onChange={(e) => setLinkedBranch(e.target.value)}
                className="w-full bg-[#FAF9F6] border border-[#111111]/[0.12] focus:border-[#111111] rounded-xl px-3.5 py-2.5 text-[#111111] placeholder-[#9B968D] focus:outline-none font-mono"
              />
            </div>

            <div className="flex items-center gap-2.5 sm:pt-6">
              <input
                type="checkbox"
                id="isMvpCheckbox"
                checked={isMvp}
                onChange={(e) => setIsMvp(e.target.checked)}
                className="rounded border-[#111111]/25 accent-[#111111] cursor-pointer"
              />
              <label htmlFor="isMvpCheckbox" className="text-xs text-[#111111] cursor-pointer select-none">
                Essential MVP Demo Feature
              </label>
            </div>
          </div>

          {/* Acceptance Criteria */}
          <div className="space-y-2.5 pt-3 border-t border-[#111111]/[0.08]">
            <label className="block text-[11px] font-mono text-[#6B6760]">
              Acceptance Criteria (Feeds Deterministic Progress)
            </label>
            <div className="space-y-1.5">
              {criteria.map((c, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between px-3.5 py-2 bg-[#FAF9F6] rounded-xl border border-[#111111]/[0.08]"
                >
                  <span className="text-[#111111]">{c}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCriterion(i)}
                    className="text-[#9B968D] hover:text-[#B91C1C] transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add verification criterion..."
                value={newCriterion}
                onChange={(e) => setNewCriterion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCriterion();
                  }
                }}
                className="flex-1 bg-[#FAF9F6] border border-[#111111]/[0.12] rounded-xl px-3.5 py-2 text-[#111111] placeholder-[#9B968D] focus:outline-none text-xs"
              />
              <button
                type="button"
                onClick={handleAddCriterion}
                className="px-4 py-2 bg-[#EFECE5] hover:bg-[#E5E0D5] text-[#111111] rounded-xl text-xs font-medium transition cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* Dependencies */}
          <div className="space-y-1.5 pt-3 border-t border-[#111111]/[0.08]">
            <label className="block text-[11px] font-mono text-[#6B6760]">
              Upstream Prerequisite Tasks
            </label>
            <select
              multiple
              value={selectedDependencies}
              onChange={(e) => {
                const values = Array.from(e.target.selectedOptions, (option) => option.value);
                setSelectedDependencies(values);
              }}
              className="w-full bg-[#FAF9F6] border border-[#111111]/[0.12] rounded-xl p-2.5 text-[#111111] h-24 focus:outline-none"
            >
              {existingTasks.map((t) => (
                <option key={t.id} value={t.id} className="bg-white py-0.5">
                  {t.title} ({t.status})
                </option>
              ))}
            </select>
            <p className="text-[11px] text-[#7C7870]">
              Hold Ctrl / Cmd to select multiple prerequisites.
            </p>
          </div>

          <div className="pt-4 border-t border-[#111111]/[0.08] flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#EFECE5] hover:bg-[#E5E0D5] text-[#57544E] rounded-full text-xs font-medium transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-obsidian px-5 py-2 rounded-full font-semibold text-xs cursor-pointer"
            >
              Create Task
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};
