import React from 'react';
import { motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { ActiveTab } from './Sidebar';
import { APPLE_EASE } from './MotionPrimitives';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenCreateTaskModal: () => void;
}

const PRIMARY_NAV: Array<{ id: ActiveTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'dependencies', label: 'Graph' },
  { id: 'risks', label: 'Risks' },
  { id: 'ai', label: 'AI Lead' },
];

/**
 * Strict 1-row, 3-zone Top Bar Contract:
 * [Single-element Brand Wordmark] — [5 concise single-line text nav links] — [1 primary CTA]
 */
export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  onOpenCreateTaskModal,
}) => {
  return (
    <header className="h-16 border-b border-[#111111]/[0.08] bg-[#F5F3EE]/85 backdrop-blur-md px-6 lg:px-8 flex items-center justify-between gap-8 sticky top-0 z-30">
      {/* Zone 1: Single clean display wordmark */}
      <button
        onClick={() => onSelectTab('overview')}
        className="font-display text-lg font-bold tracking-tight text-[#111111] hover:opacity-75 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
      >
        NEXUS
      </button>

      {/* Zone 2: 5 single-line primary navigation links with fluid matte-black underline */}
      <nav aria-label="Primary workspace navigation" className="hidden md:flex items-center gap-7">
        {PRIMARY_NAV.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'text-[#111111]' : 'text-[#6B6760] hover:text-[#111111]'
              }`}
            >
              {item.label}
              {isActive && (
                <motion.span
                  layoutId="topNavUnderline"
                  transition={{ duration: 0.36, ease: APPLE_EASE }}
                  className="absolute left-0 right-0 -bottom-[17px] h-[2px] bg-[#111111]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: 1 focused primary action */}
      <div className="flex items-center shrink-0">
        <button
          onClick={onOpenCreateTaskModal}
          className="btn-obsidian flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Task</span>
        </button>
      </div>
    </header>
  );
};
