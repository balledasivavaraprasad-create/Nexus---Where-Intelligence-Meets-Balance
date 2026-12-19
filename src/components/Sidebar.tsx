import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Flame,
  KanbanSquare,
  Network,
  Users,
  History,
  AlertTriangle,
  Github,
  Bot,
  Terminal,
  Settings,
  Scissors,
  Zap,
  ChevronDown,
} from 'lucide-react';
import { Project } from '../types';
import { APPLE_EASE } from './MotionPrimitives';

export type ActiveTab =
  | 'dashboard'
  | 'overview'
  | 'tasks'
  | 'dependencies'
  | 'team'
  | 'activity'
  | 'risks'
  | 'github'
  | 'ai'
  | 'mcp'
  | 'settings';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  projects: Project[];
  currentProject: Project | null;
  onSelectProject: (projectId: string) => void;
  inconsistencyCount: number;
  riskCount: number;
  onOpenCutModal: () => void;
  onSimulateEvent: (type: 'push' | 'ci_fix' | 'pr_open') => void;
  isSimulating: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  projects,
  currentProject,
  onSelectProject,
  inconsistencyCount,
  riskCount,
  onOpenCutModal,
  onSimulateEvent,
  isSimulating,
}) => {
  const [simMenuOpen, setSimMenuOpen] = useState(false);

  const navGroups: Array<{
    title: string;
    items: Array<{
      id: ActiveTab;
      label: string;
      icon: React.ReactNode;
      meta?: string;
      metaTone?: string;
    }>;
  }> = [
    {
      title: 'Workspace',
      items: [
        { id: 'overview', label: 'Mission Control', icon: <Flame className="w-4 h-4" /> },
        { id: 'dashboard', label: 'Portfolio', icon: <LayoutDashboard className="w-4 h-4" /> },
        {
          id: 'tasks',
          label: 'Tasks & Code',
          icon: <KanbanSquare className="w-4 h-4" />,
          meta: inconsistencyCount > 0 ? `${inconsistencyCount}` : undefined,
          metaTone: 'text-[#B91C1C]',
        },
        { id: 'dependencies', label: 'Dependency Graph', icon: <Network className="w-4 h-4" /> },
      ],
    },
    {
      title: 'Intelligence',
      items: [
        {
          id: 'risks',
          label: 'Risk Center',
          icon: <AlertTriangle className="w-4 h-4" />,
          meta: riskCount > 0 ? `${riskCount}` : undefined,
          metaTone: 'text-[#B45309]',
        },
        { id: 'ai', label: 'AI Project Lead', icon: <Bot className="w-4 h-4" /> },
        { id: 'team', label: 'Team Workload', icon: <Users className="w-4 h-4" /> },
        { id: 'activity', label: 'Activity Stream', icon: <History className="w-4 h-4" /> },
      ],
    },
    {
      title: 'Systems',
      items: [
        { id: 'github', label: 'GitHub Pulse', icon: <Github className="w-4 h-4" /> },
        { id: 'mcp', label: 'MCP Protocol', icon: <Terminal className="w-4 h-4" /> },
        { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  return (
    <aside className="w-64 border-r border-[#111111]/[0.08] bg-[#EFECE5] flex flex-col justify-between p-4 select-none shrink-0 overflow-y-auto">
      <div className="space-y-6">
        {/* Project Selector */}
        <div className="space-y-1.5">
          <label
            htmlFor="workspace-project-select"
            className="text-[11px] font-medium text-[#7C7870] px-1 block"
          >
            Active Project
          </label>
          <div className="relative">
            <select
              id="workspace-project-select"
              value={currentProject?.id || ''}
              onChange={(e) => onSelectProject(e.target.value)}
              className="w-full appearance-none bg-white text-xs font-semibold text-[#111111] border border-[#111111]/[0.1] hover:border-[#111111]/[0.24] rounded-xl px-3.5 py-2.5 pr-8 focus:outline-none transition cursor-pointer truncate shadow-[0_1px_2px_rgba(17,17,17,0.03)]"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id} className="bg-white text-[#111111]">
                  {p.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#7C7870] absolute right-3 top-3 pointer-events-none" />
          </div>
          {currentProject?.repository && (
            <div className="px-1 text-[11px] font-mono text-[#7C7870] truncate">
              {currentProject.repository.owner}/{currentProject.repository.name}
            </div>
          )}
        </div>

        {/* Navigation Groups */}
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            <div className="px-3 pb-1 text-[11px] font-medium text-[#7C7870]">
              {group.title}
            </div>
            {group.items.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#FAF9F6]'
                      : 'text-[#57544E] hover:text-[#111111] hover:bg-[#111111]/[0.04]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebarActivePill"
                      transition={{ duration: 0.34, ease: APPLE_EASE }}
                      className="absolute inset-0 rounded-xl bg-[#111111] shadow-[0_4px_12px_-4px_rgba(17,17,17,0.35)]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5 truncate">
                    <span className={isActive ? 'text-[#F5F3EE]' : 'text-[#7C7870]'}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.meta && (
                    <span
                      className={`relative z-10 font-mono text-[11px] tabular-nums font-semibold ${
                        isActive ? 'text-[#F5F3EE]/85' : item.metaTone || 'text-[#7C7870]'
                      }`}
                    >
                      {item.meta}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Bottom Workspace Utilities */}
      <div className="pt-5 mt-5 border-t border-[#111111]/[0.08] space-y-2">
        {currentProject?.type === 'hackathon' && (
          <button
            onClick={onOpenCutModal}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#111111] bg-white border border-[#111111]/[0.1] hover:border-[#111111]/[0.25] transition cursor-pointer shadow-[0_1px_2px_rgba(17,17,17,0.03)]"
          >
            <span className="flex items-center gap-2">
              <Scissors className="w-3.5 h-3.5 text-[#B45309]" />
              <span>What to Cut</span>
            </span>
            <span className="font-mono text-[10px] text-[#7C7870]">Scope</span>
          </button>
        )}

        {/* GitHub Event Simulator */}
        <div className="relative">
          <button
            disabled={isSimulating}
            onClick={() => setSimMenuOpen((o) => !o)}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-[#111111] bg-[#E6E1D6]/75 hover:bg-[#DED8CA] border border-[#111111]/[0.07] transition cursor-pointer disabled:opacity-50"
          >
            <span className="flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-[#111111]" />
              <span>{isSimulating ? 'Syncing...' : 'Simulate Event'}</span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#6B6760] transition-transform duration-200 ${
                simMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence>
            {simMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.2, ease: APPLE_EASE }}
                className="mt-1.5 py-1.5 bg-white border border-[#111111]/[0.1] rounded-xl shadow-[0_12px_28px_-10px_rgba(17,17,17,0.16)] space-y-0.5"
              >
                <button
                  onClick={() => {
                    setSimMenuOpen(false);
                    onSimulateEvent('push');
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs text-[#2B2A28] hover:bg-[#F5F3EE] flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>Push Auth Commit</span>
                  <span className="font-mono text-[10px] text-[#7C7870]">git</span>
                </button>
                <button
                  onClick={() => {
                    setSimMenuOpen(false);
                    onSimulateEvent('ci_fix');
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#15803D] hover:bg-[#F5F3EE] flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>Pass Auth CI Suite</span>
                  <span className="font-mono text-[10px] text-[#15803D]/80">unblock</span>
                </button>
                <button
                  onClick={() => {
                    setSimMenuOpen(false);
                    onSimulateEvent('pr_open');
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs text-[#2B2A28] hover:bg-[#F5F3EE] flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>Open Pull Request</span>
                  <span className="font-mono text-[10px] text-[#7C7870]">pr</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </aside>
  );
};
