import { store } from './store.js';
import { MCPResource, MCPTool } from '../src/types.js';

export const MCP_RESOURCES: MCPResource[] = [
  {
    uri: 'project://current',
    name: 'Current Project Overview',
    description: 'Returns the active engineering project identity, repo link, and hackathon mode status.',
    mimeType: 'application/json',
  },
  {
    uri: 'project://health',
    name: 'Project Health Index',
    description: 'Detailed composite health score (0-100) broken down into execution, task progress, CI, and buffer.',
    mimeType: 'application/json',
  },
  {
    uri: 'project://tasks',
    name: 'Tasks with Code Evidence',
    description: 'All tasks reconciled with branches, PRs, CI test status, and detected inconsistencies.',
    mimeType: 'application/json',
  },
  {
    uri: 'project://team',
    name: 'Team Workload & Cognitive Load',
    description: 'Developer task distribution, active vs blocked work, and single-owner risk metrics.',
    mimeType: 'application/json',
  },
  {
    uri: 'project://dependencies',
    name: 'Dependency Graph DAG',
    description: 'Task dependency links, critical path, and active blocker chains.',
    mimeType: 'application/json',
  },
  {
    uri: 'project://risks',
    name: 'Active Project Risks',
    description: 'Classified risk matrix with category, severity, evidence citations, and recommended actions.',
    mimeType: 'application/json',
  },
  {
    uri: 'project://timeline',
    name: 'Engineering Activity Stream',
    description: 'Normalized chronological timeline of commits, PRs, CI pipeline runs, and blocker events.',
    mimeType: 'application/json',
  },
];

export const MCP_TOOLS: MCPTool[] = [
  {
    name: 'get_project_health',
    description: 'Retrieve current project health score and metric explanations.',
    parameters: {
      type: 'object',
      properties: {
        projectId: { type: 'string', description: 'Target project ID' },
      },
      required: ['projectId'],
    },
  },
  {
    name: 'get_blockers',
    description: 'Find all currently blocked tasks, their upstream blockers, and failing CI runs.',
    parameters: {
      type: 'object',
      properties: {
        projectId: { type: 'string', description: 'Target project ID' },
      },
      required: ['projectId'],
    },
  },
  {
    name: 'get_my_tasks',
    description: 'Get tasks assigned to a specific developer with their code status and blockers.',
    parameters: {
      type: 'object',
      properties: {
        projectId: { type: 'string', description: 'Target project ID' },
        memberId: { type: 'string', description: 'Member user ID or handle' },
      },
      required: ['projectId'],
    },
  },
  {
    name: 'get_task_context',
    description: 'Retrieve complete factual context for a task including commits, PR, CI runs, and criteria.',
    parameters: {
      type: 'object',
      properties: {
        projectId: { type: 'string', description: 'Target project ID' },
        taskId: { type: 'string', description: 'Task ID' },
      },
      required: ['projectId', 'taskId'],
    },
  },
  {
    name: 'get_team_status',
    description: 'Inspect cognitive load, active blockers, and assigned tasks across team members.',
    parameters: {
      type: 'object',
      properties: {
        projectId: { type: 'string', description: 'Target project ID' },
      },
      required: ['projectId'],
    },
  },
  {
    name: 'create_task',
    description: 'Create a new task in the project with priority and optional assignee.',
    parameters: {
      type: 'object',
      properties: {
        projectId: { type: 'string', description: 'Target project ID' },
        title: { type: 'string', description: 'Task title' },
        priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
        ownerId: { type: 'string', description: 'Assigned member ID' },
      },
      required: ['projectId', 'title'],
    },
  },
  {
    name: 'update_task',
    description: 'Update status or parameters of an existing task.',
    parameters: {
      type: 'object',
      properties: {
        projectId: { type: 'string', description: 'Target project ID' },
        taskId: { type: 'string', description: 'Task ID' },
        status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'BLOCKED', 'IN_REVIEW', 'DONE'] },
      },
      required: ['projectId', 'taskId'],
    },
  },
  {
    name: 'analyze_deadline',
    description: 'Compute remaining time, development velocity, estimated hours, and trajectory buffer.',
    parameters: {
      type: 'object',
      properties: {
        projectId: { type: 'string', description: 'Target project ID' },
      },
      required: ['projectId'],
    },
  },
  {
    name: 'generate_report',
    description: 'Generate an executive project summary distinguishing FACT, INFERENCE, and RECOMMENDATIONS.',
    parameters: {
      type: 'object',
      properties: {
        projectId: { type: 'string', description: 'Target project ID' },
      },
      required: ['projectId'],
    },
  },
];

export function handleMcpResource(uri: string, projectId: string) {
  const state = store.getProjectState(projectId);
  if (!state) return { error: `Project ${projectId} not found` };

  switch (uri) {
    case 'project://current':
      return { project: state.project };
    case 'project://health':
      return { health: state.health, trajectory: state.trajectory };
    case 'project://tasks':
      return { tasks: state.tasks };
    case 'project://team':
      return { team: state.members };
    case 'project://dependencies':
      return { dependencies: state.dependencies };
    case 'project://risks':
      return { risks: state.risks };
    case 'project://timeline':
      return { timeline: state.activity };
    default:
      return { error: `Unknown MCP resource uri: ${uri}` };
  }
}

export function handleMcpTool(toolName: string, args: Record<string, any>) {
  const projectId = args.projectId || 'proj-nexus-hackathon';
  const state = store.getProjectState(projectId);
  if (!state) return { error: `Project ${projectId} not found` };

  switch (toolName) {
    case 'get_project_health':
      return {
        overallScore: state.health.overallScore,
        status: state.health.status,
        components: {
          execution: state.health.executionScore,
          taskProgress: state.health.taskProgressScore,
          ciStability: state.health.ciStabilityScore,
          dependencies: state.health.dependencyHealthScore,
          deadlineRisk: state.health.deadlineRiskScore,
        },
        explanations: state.health.explanations,
      };

    case 'get_blockers': {
      const blocked = state.tasks.filter(t => t.status === 'BLOCKED' || (t.evidence?.upstreamBlockers.length ?? 0) > 0);
      return {
        totalBlockedTasks: blocked.length,
        blockedTasks: blocked.map(t => ({
          id: t.id,
          title: t.title,
          status: t.status,
          upstreamBlockers: t.evidence?.upstreamBlockers,
          inconsistencies: t.evidence?.inconsistencies,
        })),
      };
    }

    case 'get_my_tasks': {
      const memberId = args.memberId || 'user-siva';
      const myTasks = state.tasks.filter(t => t.ownerId === memberId);
      return {
        memberId,
        count: myTasks.length,
        tasks: myTasks.map(t => ({
          id: t.id,
          title: t.title,
          status: t.status,
          priority: t.priority,
          progress: t.evidence?.deterministicProgress,
          ciStatus: t.evidence?.ciStatus,
        })),
      };
    }

    case 'get_task_context': {
      const task = state.tasks.find(t => t.id === args.taskId);
      if (!task) return { error: `Task ${args.taskId} not found` };
      return { task };
    }

    case 'get_team_status':
      return { members: state.members };

    case 'create_task': {
      const newTask = store.createTask(projectId, {
        title: args.title,
        priority: args.priority || 'MEDIUM',
        ownerId: args.ownerId,
      });
      return { success: true, task: newTask };
    }

    case 'update_task': {
      const updated = store.updateTask(projectId, args.taskId, {
        status: args.status,
      });
      return { success: !!updated, task: updated };
    }

    case 'analyze_deadline':
      return { trajectory: state.trajectory };

    case 'generate_report':
      return {
        report: {
          project: state.project.name,
          health: state.health.overallScore,
          deadlineBufferHours: state.trajectory.bufferHours,
          activeRisksCount: state.risks.length,
          topRisk: state.risks[0]?.title || 'None',
        },
      };

    default:
      return { error: `Unknown MCP tool: ${toolName}` };
  }
}
