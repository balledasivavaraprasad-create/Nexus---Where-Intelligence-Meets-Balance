/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { HealthGaugeModal } from './components/HealthGaugeModal';
import { TaskDetailModal } from './components/TaskDetailModal';
import { CutScopeModal } from './components/CutScopeModal';
import { CreateTaskModal } from './components/CreateTaskModal';
import { ScrollProgressLine, APPLE_EASE } from './components/MotionPrimitives';

import { DashboardView } from './views/DashboardView';
import { OverviewView } from './views/OverviewView';
import { TasksView } from './views/TasksView';
import { DependenciesView } from './views/DependenciesView';
import { TeamView } from './views/TeamView';
import { ActivityView } from './views/ActivityView';
import { RisksView } from './views/RisksView';
import { GitHubView } from './views/GitHubView';
import { AIView } from './views/AIView';
import { MCPView } from './views/MCPView';
import { SettingsView } from './views/SettingsView';

import {
  Project,
  Task,
  ProjectMember,
  TaskDependency,
  RiskItem,
  HealthBreakdown,
  DeadlineTrajectory,
} from './types';
import {
  INITIAL_PROJECT,
  INITIAL_HEALTH,
  INITIAL_TRAJECTORY,
  INITIAL_PROJECTS_LIST,
} from './data/initialData';

export default function App() {
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS_LIST);
  const [currentProjectId, setCurrentProjectId] = useState<string>('proj-nexus-hackathon');
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

  // Loaded Project State (pre-populated with initial baseline for instant zero-latency paint)
  const [project, setProject] = useState<Project | null>(INITIAL_PROJECT);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [dependencies, setDependencies] = useState<TaskDependency[]>([]);
  const [githubCommits, setGithubCommits] = useState<any[]>([]);
  const [githubPrs, setGithubPrs] = useState<any[]>([]);
  const [githubCiRuns, setGithubCiRuns] = useState<any[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [health, setHealth] = useState<HealthBreakdown | null>(INITIAL_HEALTH);
  const [trajectory, setTrajectory] = useState<DeadlineTrajectory | null>(INITIAL_TRAJECTORY);
  const [risks, setRisks] = useState<RiskItem[]>([]);

  // Smooth Scroll Hairline Tracking
  const mainScrollRef = useRef<HTMLElement>(null);
  const scrollRafRef = useRef<number | null>(null);
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  // Modals & UI feedback
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isHealthModalOpen, setIsHealthModalOpen] = useState(false);
  const [isCutModalOpen, setIsCutModalOpen] = useState(false);
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }, []);

  const handleMainScroll = useCallback(() => {
    const el = mainScrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    const ratio = Math.max(0, Math.min(1, el.scrollTop / maxScroll));

    if (scrollRafRef.current === null) {
      scrollRafRef.current = requestAnimationFrame(() => {
        setScrollProgress(ratio);
        scrollRafRef.current = null;
      });
    }
  }, []);

  // Reset scroll smoothly when switching views
  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setScrollProgress(0);
  }, [activeTab]);

  // Escape closes any open modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedTask) setSelectedTask(null);
        else if (isHealthModalOpen) setIsHealthModalOpen(false);
        else if (isCutModalOpen) setIsCutModalOpen(false);
        else if (isCreateTaskModalOpen) setIsCreateTaskModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedTask, isHealthModalOpen, isCutModalOpen, isCreateTaskModalOpen]);

  // Fetch all projects list
  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch('/api/projects');
      const data = await res.json();
      setProjects(data.projects || []);
      if (!currentProjectId && data.projects?.length > 0) {
        setCurrentProjectId(data.projects[0].id);
      }
    } catch (e) {
      console.error('Error fetching projects:', e);
    }
  }, [currentProjectId]);

  // Fetch active project state
  const fetchProjectState = useCallback(async (projId: string) => {
    try {
      const res = await fetch(`/api/projects/${projId}/state`);
      if (!res.ok) return;
      const data = await res.json();
      const state = data.state;
      if (state) {
        setProject(state.project);
        setMembers(state.members || []);
        setTasks(state.tasks || []);
        setDependencies(state.dependencies || []);
        setGithubCommits(state.github?.commits || []);
        setGithubPrs(state.github?.prs || []);
        setGithubCiRuns(state.github?.ciRuns || []);
        setActivity(state.activity || []);
        setHealth(state.health);
        setTrajectory(state.trajectory);
        setRisks(state.risks || []);

        setSelectedTask((prev) =>
          prev ? state.tasks?.find((t: Task) => t.id === prev.id) || null : null
        );
      }
    } catch (e) {
      console.error('Error fetching project state:', e);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    if (currentProjectId) {
      fetchProjectState(currentProjectId);
    }
  }, [currentProjectId, fetchProjectState]);

  // Actions
  const handleSelectProject = (id: string) => {
    setCurrentProjectId(id);
    setActiveTab('overview');
  };

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      const res = await fetch(`/api/projects/${currentProjectId}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        await fetchProjectState(currentProjectId);
        showToast('Task updated and project intelligence reconciled');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateTask = async (taskData: any) => {
    try {
      const res = await fetch(`/api/projects/${currentProjectId}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
      });
      if (res.ok) {
        await fetchProjectState(currentProjectId);
        showToast(`Created task "${taskData.title}"`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddDependency = async (taskId: string, dependsOnId: string) => {
    try {
      const res = await fetch(`/api/projects/${currentProjectId}/dependencies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, dependsOnId }),
      });
      if (res.ok) {
        await fetchProjectState(currentProjectId);
        showToast('Added dependency edge');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddMember = async (memberData: any) => {
    try {
      const res = await fetch(`/api/projects/${currentProjectId}/team`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(memberData),
      });
      if (res.ok) {
        await fetchProjectState(currentProjectId);
        showToast(`Added engineer ${memberData.name}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSimulateEvent = async (type: 'push' | 'ci_fix' | 'pr_open') => {
    setIsSimulating(true);
    try {
      const res = await fetch(`/api/projects/${currentProjectId}/github/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type }),
      });
      const data = await res.json();
      if (data.success) {
        await fetchProjectState(currentProjectId);
        if (type === 'ci_fix') {
          showToast('Auth CI Suite passed — downstream tasks unblocked');
        } else if (type === 'push') {
          showToast('Git commit ingested and task evidence reconciled');
        } else {
          showToast('Pull request registered and linked to active task');
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSimulating(false);
    }
  };

  const inconsistencyCount = tasks.filter((t) => (t.evidence?.inconsistencies.length ?? 0) > 0).length;

  return (
    <div className="relative h-screen w-screen overflow-hidden warm-canvas-bg text-[#111111] font-sans flex flex-col">
      {/* Ultra-fine Apple-inspired Scroll Hairline */}
      <ScrollProgressLine progress={scrollProgress} />

      {/* Top Navbar (Strict 1-Row, 3-Zone Contract) */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenCreateTaskModal={() => setIsCreateTaskModalOpen(true)}
      />

      {/* Workspace Body */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          projects={projects}
          currentProject={project}
          onSelectProject={handleSelectProject}
          inconsistencyCount={inconsistencyCount}
          riskCount={risks.length}
          onOpenCutModal={() => setIsCutModalOpen(true)}
          onSimulateEvent={handleSimulateEvent}
          isSimulating={isSimulating}
        />

        {/* Scrollable Primary Viewport */}
        <main
          ref={mainScrollRef}
          onScroll={handleMainScroll}
          className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.34, ease: APPLE_EASE }}
              className="min-h-full"
            >
              {activeTab === 'dashboard' && (
                <DashboardView
                  projects={projects}
                  onSelectProject={handleSelectProject}
                  onOpenCreateProjectModal={() => setIsCreateTaskModalOpen(true)}
                />
              )}

              {activeTab === 'overview' && project && health && trajectory && (
                <OverviewView
                  project={project}
                  health={health}
                  trajectory={trajectory}
                  tasks={tasks}
                  risks={risks}
                  members={members}
                  onOpenHealthModal={() => setIsHealthModalOpen(true)}
                  onOpenCutModal={() => setIsCutModalOpen(true)}
                  onSelectTask={setSelectedTask}
                  onNavigateToTab={setActiveTab}
                  onSimulateEvent={handleSimulateEvent}
                />
              )}

              {activeTab === 'tasks' && (
                <TasksView
                  tasks={tasks}
                  members={members}
                  onSelectTask={setSelectedTask}
                  onOpenCreateTaskModal={() => setIsCreateTaskModalOpen(true)}
                  onUpdateTaskStatus={(id, status) => handleUpdateTask(id, { status })}
                />
              )}

              {activeTab === 'dependencies' && (
                <DependenciesView
                  tasks={tasks}
                  dependencies={dependencies}
                  onSelectTask={setSelectedTask}
                  onAddDependency={handleAddDependency}
                />
              )}

              {activeTab === 'team' && (
                <TeamView
                  members={members}
                  tasks={tasks}
                  onSelectTask={setSelectedTask}
                  onAddMember={handleAddMember}
                />
              )}

              {activeTab === 'activity' && (
                <ActivityView
                  activity={activity}
                  onSelectTaskId={(id) => {
                    const found = tasks.find((t) => t.id === id);
                    if (found) setSelectedTask(found);
                  }}
                />
              )}

              {activeTab === 'risks' && (
                <RisksView
                  risks={risks}
                  tasks={tasks}
                  onSelectTask={setSelectedTask}
                />
              )}

              {activeTab === 'github' && project && (
                <GitHubView
                  project={project}
                  commits={githubCommits}
                  prs={githubPrs}
                  ciRuns={githubCiRuns}
                  onSimulateEvent={handleSimulateEvent}
                  isSimulating={isSimulating}
                />
              )}

              {activeTab === 'ai' && project && <AIView project={project} />}

              {activeTab === 'mcp' && project && <MCPView project={project} />}

              {activeTab === 'settings' && project && (
                <SettingsView
                  project={project}
                  onResetSeedData={() => fetchProjectState(currentProjectId)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Matte Obsidian Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.28, ease: APPLE_EASE }}
            className="fixed bottom-6 right-6 z-50 bg-[#111111] text-[#FAF9F6] text-xs font-medium px-5 py-3 rounded-full shadow-2xl flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals with Smooth Apple Spring Transitions */}
      <AnimatePresence>
        {isHealthModalOpen && health && trajectory && (
          <HealthGaugeModal
            isOpen={isHealthModalOpen}
            onClose={() => setIsHealthModalOpen(false)}
            health={health}
            trajectory={trajectory}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedTask && (
          <TaskDetailModal
            task={selectedTask}
            onClose={() => setSelectedTask(null)}
            members={members}
            allTasks={tasks}
            onUpdateTask={handleUpdateTask}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCutModalOpen && (
          <CutScopeModal
            isOpen={isCutModalOpen}
            onClose={() => setIsCutModalOpen(false)}
            project={project}
            tasks={tasks}
            hoursRemaining={trajectory?.hoursRemaining || 18}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCreateTaskModalOpen && (
          <CreateTaskModal
            isOpen={isCreateTaskModalOpen}
            onClose={() => setIsCreateTaskModalOpen(false)}
            members={members}
            existingTasks={tasks}
            onCreateTask={handleCreateTask}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
