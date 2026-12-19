import React, { useState } from 'react';
import { RefreshCw, CheckCircle2 } from 'lucide-react';
import { Project } from '../types';
import { EditorialReveal, MaskedHeadlineReveal } from '../components/MotionPrimitives';

interface SettingsViewProps {
  project: Project;
  onResetSeedData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ project, onResetSeedData }) => {
  const [resetting, setResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleReset = async () => {
    setResetting(true);
    try {
      await fetch('/api/seed', { method: 'POST' });
      onResetSeedData();
      setResetSuccess(true);
      setTimeout(() => setResetSuccess(false), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="px-6 lg:px-10 py-10 max-w-4xl mx-auto space-y-10">
      {/* Header */}
      <MaskedHeadlineReveal>
        <div className="pb-8 border-b border-[#111111]/[0.08] space-y-2.5">
          <div className="text-xs font-mono text-[#6B6760]">
            {project.type.toUpperCase()} · {project.id}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
            Project Configuration
          </h1>
          <p className="text-sm text-[#57544E]">
            Workspace parameters, submission deadline controls, repository linkage, and demo baseline restoration.
          </p>
        </div>
      </MaskedHeadlineReveal>

      <div className="space-y-6">
        {/* Project Parameters */}
        <EditorialReveal delay={0.04} y={14}>
          <div className="editorial-surface rounded-3xl p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-[#111111]">
              Project Parameters
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[11px] font-mono text-[#6B6760] block mb-1.5">
                  Project Name
                </span>
                <input
                  type="text"
                  disabled
                  value={project.name}
                  className="w-full bg-[#FAF9F6] border border-[#111111]/[0.08] rounded-xl px-3.5 py-2.5 text-[#111111] font-medium"
                />
              </div>
              <div>
                <span className="text-[11px] font-mono text-[#6B6760] block mb-1.5">
                  Workspace Mode
                </span>
                <input
                  type="text"
                  disabled
                  value={project.type.toUpperCase()}
                  className="w-full bg-[#FAF9F6] border border-[#111111]/[0.08] rounded-xl px-3.5 py-2.5 text-[#111111] font-mono"
                />
              </div>
            </div>
            <div className="text-xs">
              <span className="text-[11px] font-mono text-[#6B6760] block mb-1.5">
                Target Submission Deadline
              </span>
              <input
                type="text"
                disabled
                value={new Date(project.deadline).toLocaleString()}
                className="w-full bg-[#FAF9F6] border border-[#111111]/[0.08] rounded-xl px-3.5 py-2.5 text-[#111111] font-mono"
              />
            </div>
          </div>
        </EditorialReveal>

        {/* Repository Linkage */}
        <EditorialReveal delay={0.08} y={14}>
          <div className="editorial-surface rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#111111]">GitHub Linkage</h2>
            <div className="divide-y divide-[#111111]/[0.07] font-mono text-xs">
              <div className="py-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[#6B6760]">Repository URL</span>
                <span className="text-[#111111] font-medium">{project.repository.url}</span>
              </div>
              <div className="py-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[#6B6760]">Default Branch</span>
                <span className="text-[#111111] font-medium">{project.repository.defaultBranch}</span>
              </div>
              <div className="py-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[#6B6760]">Webhook Sync</span>
                <span className="text-[#15803D] font-semibold">Connected & Verified</span>
              </div>
            </div>
          </div>
        </EditorialReveal>

        {/* Demo Baseline Reset */}
        <EditorialReveal delay={0.12} y={14}>
          <div className="obsidian-surface rounded-3xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-semibold text-[#FAF9F6]">
                  Seed & Demo Baseline
                </h2>
                <p className="text-xs text-[#A39F97] leading-relaxed max-w-xl">
                  Restore all tasks, commits, CI test failures, and 5-engineer workloads back to the realistic baseline snapshot.
                </p>
              </div>
              <button
                onClick={handleReset}
                disabled={resetting}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#F5F3EE] hover:bg-white text-[#111111] rounded-full text-xs font-semibold transition cursor-pointer disabled:opacity-50 shrink-0 self-start sm:self-center"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
                <span>Reset Demo State</span>
              </button>
            </div>

            {resetSuccess && (
              <div className="pt-2 flex items-center gap-2 text-xs text-emerald-400 font-mono">
                <CheckCircle2 className="w-4 h-4" />
                <span>Project state restored to demo baseline.</span>
              </div>
            )}
          </div>
        </EditorialReveal>
      </div>
    </div>
  );
};
