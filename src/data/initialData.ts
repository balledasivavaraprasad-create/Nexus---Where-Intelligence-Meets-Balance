import { Project, ProjectMember, Task, TaskDependency, HealthBreakdown, DeadlineTrajectory, RiskItem, ActivityEvent } from '../types';

export const INITIAL_PROJECT: Project = {
  id: 'proj-nexus-hackathon',
  name: 'NEXUS Core AI Engine',
  description: 'AI-native Engineering Project Intelligence mission control platform for high-velocity software engineering.',
  type: 'hackathon',
  deadline: new Date(Date.now() + 18.7 * 3600 * 1000).toISOString(),
  repository: {
    owner: 'nexus-intelligence',
    name: 'nexus-core',
    url: 'https://github.com/nexus-intelligence/nexus-core',
    defaultBranch: 'main',
    connected: true,
    lastSyncedAt: new Date().toISOString(),
  },
  hackathonMode: {
    enabled: true,
    targetDemoTime: new Date(Date.now() + 16 * 3600 * 1000).toISOString(),
    mvpThresholdPercent: 88,
    demoReadinessPercent: 71,
    deploymentReadinessPercent: 32,
  },
  createdAt: new Date().toISOString(),
};

export const INITIAL_HEALTH: HealthBreakdown = {
  overallScore: 82,
  status: 'Healthy',
  executionScore: 91,
  taskProgressScore: 78,
  ciStabilityScore: 93,
  dependencyHealthScore: 81,
  deadlineRiskScore: 68,
  explanations: {
    execution: '25 of 32 tasks actively in flight or delivered with verified commit evidence.',
    taskProgress: 'Weighted progress across critical and MVP tracks is currently 78%.',
    ciStability: '3 of 4 recent pipeline runs succeeded (93% stability).',
    dependencies: '2 tasks currently held by upstream blockers in the dependency graph.',
    deadlineRisk: 'Safe buffer of 2.6h remaining before submission window closes.',
  },
};

export const INITIAL_TRAJECTORY: DeadlineTrajectory = {
  deadline: new Date(Date.now() + 18.7 * 3600 * 1000).toISOString(),
  hoursRemaining: 18.7,
  estimatedHoursRemaining: 16.1,
  expectedCompletionTime: 'Today · 9:20 PM',
  submissionDeadline: 'Tomorrow · 11:59 PM',
  bufferHours: 2.6,
  isAtRisk: false,
  velocityTasksPerHour: 1.4,
};

export const INITIAL_PROJECTS_LIST: Project[] = [
  INITIAL_PROJECT,
  {
    id: 'proj-hyperkv-solo',
    name: 'HyperKV In-Memory Cache',
    description: 'Ultra-low latency distributed key-value store with raft consensus in Rust and TypeScript bindings.',
    type: 'personal',
    deadline: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
    repository: {
      owner: 'sivab-arch',
      name: 'hyper-kv',
      url: 'https://github.com/sivab-arch/hyper-kv',
      defaultBranch: 'main',
      connected: true,
      lastSyncedAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
    },
    createdAt: new Date().toISOString(),
  },
];
