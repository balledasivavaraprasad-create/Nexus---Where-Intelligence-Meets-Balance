import React, { useState, useMemo } from 'react';
import { Plus, Info } from 'lucide-react';
import { Task, TaskDependency } from '../types';
import { MaskedHeadlineReveal } from '../components/MotionPrimitives';

interface DependenciesViewProps {
  tasks: Task[];
  dependencies: TaskDependency[];
  onSelectTask: (task: Task) => void;
  onAddDependency: (taskId: string, dependsOnId: string) => void;
}

export const DependenciesView: React.FC<DependenciesViewProps> = ({
  tasks,
  dependencies,
  onSelectTask,
  onAddDependency,
}) => {
  const [sourceTaskId, setSourceTaskId] = useState(tasks[0]?.id || '');
  const [targetPrereqId, setTargetPrereqId] = useState(tasks[1]?.id || '');
  const [showAddForm, setShowAddForm] = useState(false);

  const getNodeTone = (task: Task) => {
    if (task.status === 'DONE') {
      const hasInconsistency = (task.evidence?.inconsistencies.length ?? 0) > 0;
      return hasInconsistency
        ? {
            border: 'border-[#B91C1C]/40',
            bg: 'bg-[#FFF7F7]',
            text: 'text-[#B91C1C]',
            title: 'text-[#111111]',
            meta: 'text-[#6B6760]',
            label: 'Mismatch',
          }
        : {
            border: 'border-[#15803D]/30',
            bg: 'bg-[#F7FCF9]',
            text: 'text-[#15803D]',
            title: 'text-[#111111]',
            meta: 'text-[#6B6760]',
            label: 'Healthy',
          };
    }
    if (task.status === 'BLOCKED' || (task.evidence?.upstreamBlockers.length ?? 0) > 0) {
      return {
        border: 'border-[#111111]',
        bg: 'bg-[#111111]',
        text: 'text-rose-400',
        title: 'text-[#FAF9F6]',
        meta: 'text-[#A39F97]',
        label: 'Blocked',
      };
    }
    if (task.status === 'IN_PROGRESS' || task.status === 'IN_REVIEW') {
      return {
        border: 'border-[#B45309]/35',
        bg: 'bg-[#FFFDF7]',
        text: 'text-[#B45309]',
        title: 'text-[#111111]',
        meta: 'text-[#6B6760]',
        label: 'In Flight',
      };
    }
    return {
      border: 'border-[#111111]/[0.12]',
      bg: 'bg-white',
      text: 'text-[#6B6760]',
      title: 'text-[#111111]',
      meta: 'text-[#7C7870]',
      label: 'Queued',
    };
  };

  const graphTasks = useMemo(() => {
    const connectedIds = new Set<string>();
    dependencies.forEach((d) => {
      connectedIds.add(d.taskId);
      connectedIds.add(d.dependsOnId);
    });
    const connected = tasks.filter((t) => connectedIds.has(t.id));
    return connected.length > 0 ? connected : tasks.slice(0, 12);
  }, [tasks, dependencies]);

  const { nodePositions } = useMemo(() => {
    const inDegree: Record<string, number> = {};
    const adj: Record<string, string[]> = {};
    graphTasks.forEach((t) => {
      inDegree[t.id] = 0;
      adj[t.id] = [];
    });

    dependencies.forEach((d) => {
      if (inDegree[d.taskId] !== undefined && adj[d.dependsOnId]) {
        inDegree[d.taskId] += 1;
        adj[d.dependsOnId].push(d.taskId);
      }
    });

    const level: Record<string, number> = {};
    const queue: string[] = [];
    graphTasks.forEach((t) => {
      if ((inDegree[t.id] || 0) === 0) {
        level[t.id] = 0;
        queue.push(t.id);
      }
    });

    while (queue.length > 0) {
      const u = queue.shift()!;
      const cur = level[u] || 0;
      (adj[u] || []).forEach((v) => {
        level[v] = Math.max(level[v] || 0, cur + 1);
        inDegree[v]--;
        if (inDegree[v] <= 0) queue.push(v);
      });
    }

    graphTasks.forEach((t) => {
      if (level[t.id] === undefined) level[t.id] = 0;
    });

    const stageGroups: Record<number, Task[]> = {};
    graphTasks.forEach((t) => {
      const l = level[t.id] || 0;
      if (!stageGroups[l]) stageGroups[l] = [];
      stageGroups[l].push(t);
    });

    const positions: Record<string, { x: number; y: number; width: number; height: number }> = {};
    const maxStage = Math.max(...Object.keys(stageGroups).map(Number), 0);

    const STAGE_X = 290;
    const NODE_W = 236;
    const NODE_H = 92;
    const GAP_Y = 26;

    for (let s = 0; s <= maxStage; s++) {
      const group = stageGroups[s] || [];
      group.forEach((t, idx) => {
        positions[t.id] = {
          x: 36 + s * STAGE_X,
          y: 36 + idx * (NODE_H + GAP_Y),
          width: NODE_W,
          height: NODE_H,
        };
      });
    }

    return { nodePositions: positions };
  }, [graphTasks, dependencies]);

  const svgDimensions = useMemo(() => {
    let maxX = 960;
    let maxY = 540;
    Object.values(nodePositions).forEach((p) => {
      if (p.x + p.width + 64 > maxX) maxX = p.x + p.width + 64;
      if (p.y + p.height + 64 > maxY) maxY = p.y + p.height + 64;
    });
    return { width: maxX, height: maxY };
  }, [nodePositions]);

  const handleCreateEdge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceTaskId || !targetPrereqId || sourceTaskId === targetPrereqId) return;
    onAddDependency(sourceTaskId, targetPrereqId);
    setShowAddForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 space-y-7">
      {/* Header */}
      <MaskedHeadlineReveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#111111]/[0.08]">
          <div className="space-y-1.5">
            <div className="text-xs text-[#6B6760]">
              Topological Execution Graph ·{' '}
              <span className="font-mono tabular-nums font-semibold text-[#111111]">
                {dependencies.length}
              </span>{' '}
              dependency links
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
              What is blocking what
            </h1>
          </div>
          <button
            onClick={() => setShowAddForm((s) => !s)}
            className="btn-obsidian flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Link Dependency</span>
          </button>
        </div>
      </MaskedHeadlineReveal>

      {/* Quiet Legend Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#6B6760]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-[#15803D] font-semibold">Healthy</span>
          <span aria-hidden="true" className="text-[#C7C2B8]">·</span>
          <span className="text-[#B45309] font-semibold">In Flight</span>
          <span aria-hidden="true" className="text-[#C7C2B8]">·</span>
          <span className="text-[#111111] font-semibold">Blocked (Obsidian)</span>
          <span aria-hidden="true" className="text-[#C7C2B8]">·</span>
          <span className="text-[#6B6760] font-medium">Queued</span>
        </div>
        <span className="flex items-center gap-1.5 text-[#7C7870]">
          <Info className="w-3.5 h-3.5" />
          <span>Select any node to inspect branch & CI evidence</span>
        </span>
      </div>

      {showAddForm && (
        <form onSubmit={handleCreateEdge} className="editorial-surface rounded-2xl p-5 space-y-4">
          <div className="font-display text-base font-semibold text-[#111111]">
            Connect Prerequisite Edge
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-[#57544E] block">Downstream task (waiting)</label>
              <select
                value={sourceTaskId}
                onChange={(e) => setSourceTaskId(e.target.value)}
                className="w-full bg-[#FAF9F6] border border-[#111111]/[0.12] rounded-xl p-2.5 text-[#111111]"
              >
                {tasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[#57544E] block">Upstream prerequisite (must finish first)</label>
              <select
                value={targetPrereqId}
                onChange={(e) => setTargetPrereqId(e.target.value)}
                className="w-full bg-[#FAF9F6] border border-[#111111]/[0.12] rounded-xl p-2.5 text-[#111111]"
              >
                {tasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-full text-xs text-[#6B6760] hover:text-[#111111] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-obsidian px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
            >
              Save Link
            </button>
          </div>
        </form>
      )}

      {/* Editorial SVG DAG Stage */}
      <div className="editorial-surface rounded-3xl overflow-auto p-5 min-h-[520px] bg-white">
        <svg width={svgDimensions.width} height={svgDimensions.height} className="overflow-visible">
          <defs>
            <marker
              id="dag-arrow-normal"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#9B968D" />
            </marker>
            <marker
              id="dag-arrow-blocked"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#B91C1C" />
            </marker>
          </defs>

          {dependencies.map((dep) => {
            const start = nodePositions[dep.dependsOnId];
            const end = nodePositions[dep.taskId];
            if (!start || !end) return null;

            const x1 = start.x + start.width;
            const y1 = start.y + start.height / 2;
            const x2 = end.x;
            const y2 = end.y + end.height / 2;
            const dx = Math.max(40, Math.abs(x2 - x1) * 0.45);

            const dependentTask = graphTasks.find((t) => t.id === dep.taskId);
            const isBlocked =
              dependentTask?.status === 'BLOCKED' ||
              (dependentTask?.evidence?.upstreamBlockers.length ?? 0) > 0;

            return (
              <path
                key={dep.id}
                d={`M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`}
                fill="none"
                stroke={isBlocked ? '#B91C1C' : 'rgba(17,17,17,0.22)'}
                strokeWidth={isBlocked ? 2 : 1.5}
                strokeDasharray={isBlocked ? '5 4' : undefined}
                markerEnd={isBlocked ? 'url(#dag-arrow-blocked)' : 'url(#dag-arrow-normal)'}
              />
            );
          })}

          {graphTasks.map((task) => {
            const pos = nodePositions[task.id];
            if (!pos) return null;
            const tone = getNodeTone(task);

            return (
              <foreignObject
                key={task.id}
                x={pos.x}
                y={pos.y}
                width={pos.width}
                height={pos.height}
                className="overflow-visible"
              >
                <div
                  onClick={() => onSelectTask(task)}
                  className={`w-full h-full p-3.5 rounded-2xl border shadow-[0_6px_18px_-10px_rgba(17,17,17,0.14)] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between ${tone.border} ${tone.bg}`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className={`${tone.meta} truncate max-w-[115px]`}>{task.id}</span>
                    <span className={`font-semibold ${tone.text}`}>{tone.label}</span>
                  </div>
                  <div className={`text-[13px] font-semibold truncate ${tone.title}`}>
                    {task.title}
                  </div>
                  <div className={`flex items-center justify-between text-[11px] font-mono tabular-nums ${tone.meta}`}>
                    <span>{task.evidence?.deterministicProgress || 0}% verified</span>
                    <span>{task.priority}</span>
                  </div>
                </div>
              </foreignObject>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
