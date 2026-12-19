import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Github,
  GitPullRequest,
  GitCommit,
  CheckCircle2,
  Zap,
  ExternalLink,
} from 'lucide-react';
import { Project, GitHubCommit, GitHubPR, CIRun } from '../types';
import {
  LuminousCard,
  EditorialReveal,
  MaskedHeadlineReveal,
  APPLE_EASE,
} from '../components/MotionPrimitives';

interface GitHubViewProps {
  project: Project;
  commits: GitHubCommit[];
  prs: GitHubPR[];
  ciRuns: CIRun[];
  onSimulateEvent: (type: 'push' | 'ci_fix' | 'pr_open') => void;
  isSimulating: boolean;
}

export const GitHubView: React.FC<GitHubViewProps> = ({
  project,
  commits,
  prs,
  ciRuns,
  onSimulateEvent,
  isSimulating,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'prs' | 'commits' | 'ci' | 'webhooks'>('prs');

  const openPrs = prs.filter((p) => p.status === 'open').length;
  const failingPrs = prs.filter((p) => p.ciStatus === 'failing').length;
  const passRate =
    ciRuns.length > 0
      ? Math.round((ciRuns.filter((r) => r.status === 'success').length / ciRuns.length) * 100)
      : 100;

  return (
    <div className="px-6 lg:px-10 py-10 max-w-7xl mx-auto space-y-10">
      {/* Header */}
      <MaskedHeadlineReveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-[#111111]/[0.08]">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2.5 text-xs font-mono text-[#6B6760]">
              <span>
                {project.repository.owner}/{project.repository.name}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#15803D] font-semibold">HMAC SHA-256 Verified</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
              GitHub Repository Pulse
            </h1>
            <p className="text-sm text-[#57544E] leading-relaxed">
              Normalized source of engineering truth reconciling branches, pull requests, and CI pipelines directly against your backlog.
            </p>
          </div>

          <a
            href={project.repository.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-white hover:bg-[#FAF9F6] text-[#111111] border border-[#111111]/[0.12] hover:border-[#111111]/[0.28] transition self-start sm:self-end shrink-0"
          >
            <Github className="w-3.5 h-3.5" />
            <span>Open Repository</span>
            <ExternalLink className="w-3 h-3 text-[#7C7870]" />
          </a>
        </div>
      </MaskedHeadlineReveal>

      {/* Telemetry Summary Strip */}
      <EditorialReveal delay={0.04} y={14}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="editorial-surface rounded-2xl p-5 space-y-1.5">
            <span className="text-[11px] font-mono text-[#7C7870] block">Default Branch</span>
            <div className="font-mono text-lg font-semibold text-[#111111]">
              {project.repository.defaultBranch}
            </div>
            <span className="text-xs text-[#6B6760] block truncate">
              {project.repository.owner}/{project.repository.name}
            </span>
          </div>

          <div className="editorial-surface rounded-2xl p-5 space-y-1.5">
            <span className="text-[11px] font-mono text-[#7C7870] block">Webhook Ingestion</span>
            <div className="font-mono text-lg font-semibold text-[#15803D]">Active</div>
            <span className="text-xs text-[#6B6760] block">Idempotent delivery guard</span>
          </div>

          <div className="editorial-surface rounded-2xl p-5 space-y-1.5">
            <span className="text-[11px] font-mono text-[#7C7870] block">Open Pull Requests</span>
            <div className="font-mono text-lg font-semibold text-[#111111] tabular-nums">
              {openPrs} <span className="text-xs font-normal text-[#7C7870]">/ {prs.length} total</span>
            </div>
            <span
              className={`text-xs font-mono font-medium block ${
                failingPrs > 0 ? 'text-[#B91C1C]' : 'text-[#15803D]'
              }`}
            >
              {failingPrs} failing CI checks
            </span>
          </div>

          <div className="editorial-surface rounded-2xl p-5 space-y-1.5">
            <span className="text-[11px] font-mono text-[#7C7870] block">CI Pass Rate</span>
            <div className="font-mono text-lg font-semibold text-[#111111] tabular-nums">
              {passRate}%
            </div>
            <span className="text-xs text-[#6B6760] font-mono block">
              Across {ciRuns.length} automated runs
            </span>
          </div>
        </div>
      </EditorialReveal>

      {/* Matte Obsidian Webhook Event Simulator */}
      <EditorialReveal delay={0.08} y={14}>
        <LuminousCard variant="obsidian" className="rounded-3xl p-6 sm:p-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#F5F3EE]" />
              <span className="font-display text-lg font-semibold text-[#FAF9F6]">
                Live Webhook & Activity Simulator
              </span>
            </div>
            <span className="text-xs text-[#A39F97]">
              Dispatch synthetic GitHub payloads to test deterministic reconciliation
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => onSimulateEvent('push')}
              disabled={isSimulating}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium bg-white/[0.09] hover:bg-white/[0.16] text-[#FAF9F6] transition cursor-pointer disabled:opacity-50"
            >
              <GitCommit className="w-3.5 h-3.5" />
              <span>Simulate Git Push (Auth Branch)</span>
            </button>

            <button
              onClick={() => onSimulateEvent('ci_fix')}
              disabled={isSimulating}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold bg-[#F5F3EE] hover:bg-white text-[#111111] transition cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Simulate CI Test Pass (Unblocks Auth API)</span>
            </button>

            <button
              onClick={() => onSimulateEvent('pr_open')}
              disabled={isSimulating}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium bg-white/[0.09] hover:bg-white/[0.16] text-[#FAF9F6] transition cursor-pointer disabled:opacity-50"
            >
              <GitPullRequest className="w-3.5 h-3.5" />
              <span>Simulate Open Pull Request</span>
            </button>
          </div>
        </LuminousCard>
      </EditorialReveal>

      {/* Underline Sub-Tabs */}
      <div className="space-y-6">
        <div className="flex items-center gap-7 border-b border-[#111111]/[0.1] overflow-x-auto">
          {[
            { id: 'prs', label: `Pull Requests (${prs.length})` },
            { id: 'commits', label: `Commits (${commits.length})` },
            { id: 'ci', label: `CI Runs (${ciRuns.length})` },
            { id: 'webhooks', label: 'Webhook Endpoint' },
          ].map((tab) => {
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`relative pb-3.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive ? 'text-[#111111] font-semibold' : 'text-[#6B6760] hover:text-[#111111]'
                }`}
              >
                {tab.label}
                {isActive && (
                  <motion.span
                    layoutId="githubSubTabUnderline"
                    transition={{ duration: 0.3, ease: APPLE_EASE }}
                    className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#111111]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Pull Requests */}
        {activeSubTab === 'prs' && (
          <div className="divide-y divide-[#111111]/[0.07] editorial-surface rounded-2xl overflow-hidden">
            {prs.map((pr) => (
              <div
                key={pr.number}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF9F6] transition"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-[#111111]">
                    <GitPullRequest className="w-4 h-4 text-[#57544E] shrink-0" />
                    <span className="font-mono text-[#7C7870]">#{pr.number}</span>
                    <span className="truncate">{pr.title}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-[#6B6760]">
                    <span className="text-[#111111]">{pr.branch}</span>
                    <span className="text-[#C7C2B8]" aria-hidden="true">·</span>
                    <span>@{pr.author}</span>
                    <span className="text-[#C7C2B8]" aria-hidden="true">·</span>
                    <span>
                      {new Date(pr.updatedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 font-mono text-xs shrink-0">
                  <span
                    className={`font-semibold ${
                      pr.ciStatus === 'passing' ? 'text-[#15803D]' : 'text-[#B91C1C]'
                    }`}
                  >
                    CI {pr.ciStatus}
                  </span>
                  <span className="text-[#C7C2B8]" aria-hidden="true">·</span>
                  <span className="text-[#57544E] uppercase font-medium">{pr.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Commits */}
        {activeSubTab === 'commits' && (
          <div className="divide-y divide-[#111111]/[0.07] editorial-surface rounded-2xl overflow-hidden">
            {commits.map((c) => (
              <div
                key={c.sha}
                className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#FAF9F6] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs font-semibold text-[#111111] shrink-0">
                    {c.sha}
                  </span>
                  <span className="text-sm text-[#2B2A28] truncate">{c.message}</span>
                </div>
                <div className="flex items-center gap-2.5 font-mono text-xs text-[#6B6760] shrink-0">
                  <span className="text-[#7C7870]">{c.branch}</span>
                  <span className="text-[#C7C2B8]" aria-hidden="true">·</span>
                  <span>{c.author}</span>
                  <span className="text-[#C7C2B8]" aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {new Date(c.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CI Runs */}
        {activeSubTab === 'ci' && (
          <div className="divide-y divide-[#111111]/[0.07] editorial-surface rounded-2xl overflow-hidden">
            {ciRuns.map((r) => (
              <div
                key={r.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF9F6] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-mono text-xs uppercase font-semibold shrink-0 ${
                      r.status === 'success' ? 'text-[#15803D]' : 'text-[#B91C1C]'
                    }`}
                  >
                    {r.status}
                  </span>
                  <span className="text-sm font-semibold text-[#111111] truncate">
                    {r.workflowName}
                  </span>
                  <span className="font-mono text-xs text-[#7C7870] truncate">{r.branch}</span>
                </div>

                <div className="flex items-center gap-3 font-mono text-xs text-[#6B6760] tabular-nums shrink-0">
                  <span>
                    Tests{' '}
                    <strong className={r.failedTests > 0 ? 'text-[#B91C1C]' : 'text-[#15803D]'}>
                      {r.passedTests}/{r.totalTests}
                    </strong>
                  </span>
                  <span className="text-[#C7C2B8]" aria-hidden="true">·</span>
                  <span>{r.durationSeconds}s</span>
                  <span className="text-[#C7C2B8]" aria-hidden="true">·</span>
                  <span className="text-[#111111]">{r.commitSha}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Webhook Endpoint */}
        {activeSubTab === 'webhooks' && (
          <div className="editorial-surface rounded-2xl p-6 space-y-5 font-mono text-xs">
            <div className="space-y-2">
              <span className="text-[#6B6760] block">Webhook Delivery URL</span>
              <div className="p-3.5 bg-[#FAF9F6] rounded-xl border border-[#111111]/[0.08] text-[#111111] flex flex-wrap items-center justify-between gap-2">
                <span>https://api.nexus-project.internal/api/webhooks/github</span>
                <span className="text-[#15803D] font-semibold">200 OK</span>
              </div>
            </div>
            <div className="space-y-1.5 text-[#57544E] leading-relaxed">
              <p>
                Signature Header: <span className="text-[#111111] font-medium">X-Hub-Signature-256</span>
              </p>
              <p>
                Handled Events:{' '}
                <span className="text-[#111111] font-medium">
                  push · pull_request · check_run · workflow_run
                </span>
              </p>
              <p>Idempotency Guarantee: Duplicates rejected via delivery hash before state mutation.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
