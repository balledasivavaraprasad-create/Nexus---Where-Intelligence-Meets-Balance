export type ProjectType = 'hackathon' | 'team' | 'personal';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'BLOCKED' | 'IN_REVIEW' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type EpistemicType = 'FACT' | 'INFERENCE' | 'AI_INSIGHT';

export interface AcceptanceCriterion {
  id: string;
  text: string;
  completed: boolean;
  detectedInCode?: boolean;
}

export interface TaskEvidence {
  branchName?: string;
  prNumber?: number;
  prTitle?: string;
  prStatus?: 'open' | 'merged' | 'closed';
  commitCount: number;
  lastCommitSha?: string;
  lastCommitMessage?: string;
  lastCommitTime?: string;
  ciStatus?: 'passing' | 'failing' | 'running' | 'pending';
  totalTests?: number;
  passingTests?: number;
  upstreamBlockers: string[]; // Task IDs blocking this task
  inconsistencies: TaskInconsistency[];
  deterministicProgress: number; // 0 to 100
  confidence: 'High' | 'Medium' | 'Low';
  signals: string[];
}

export interface TaskInconsistency {
  type: 'FALSE_COMPLETION' | 'HIDDEN_BLOCK' | 'STALE_TASK' | 'UNMERGED_PR_DONE' | 'CI_FAILING_REVIEW';
  severity: 'CRITICAL' | 'WARNING';
  message: string;
  evidence: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  ownerId: string;
  priority: TaskPriority;
  status: TaskStatus;
  deadline?: string;
  dependencies: string[]; // task IDs this task depends on (prerequisites)
  acceptanceCriteria: AcceptanceCriterion[];
  linkedBranch?: string;
  linkedPrNumber?: number;
  evidence?: TaskEvidence;
  tags: string[];
  isMvp: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl: string;
  githubHandle: string;
  assignedTaskIds: string[];
  activeTaskCount: number;
  blockedTaskCount: number;
  completedTaskCount: number;
  workloadPercentage: number;
  workloadStatus: 'Normal' | 'High' | 'Overloaded';
  primaryFocus: string;
}

export interface TaskDependency {
  id: string;
  projectId: string;
  taskId: string;        // Dependent task (needs prerequisite)
  dependsOnId: string;   // Prerequisite task (must be completed first)
  isBlocking: boolean;
}

export interface GitHubCommit {
  sha: string;
  message: string;
  author: string;
  timestamp: string;
  branch: string;
  url?: string;
}

export interface GitHubPR {
  number: number;
  title: string;
  branch: string;
  baseBranch: string;
  author: string;
  status: 'open' | 'merged' | 'closed';
  reviewCount: number;
  reviewStatus: 'approved' | 'changes_requested' | 'pending';
  ciStatus: 'passing' | 'failing' | 'running';
  updatedAt: string;
  linkedTaskIds: string[];
}

export interface CIRun {
  id: string;
  branch: string;
  commitSha: string;
  workflowName: string;
  status: 'success' | 'failure' | 'in_progress';
  totalTests: number;
  passedTests: number;
  failedTests: number;
  durationSeconds: number;
  timestamp: string;
}

export interface RiskItem {
  id: string;
  category: 'Deadline Risk' | 'Dependency Risk' | 'CI Risk' | 'Task Risk' | 'Workload Risk' | 'Technical Debt' | 'Single-Owner Risk';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  evidence: string[];
  impact: string;
  confidence: number; // 0 to 100
  affectedTaskIds: string[];
  recommendedAction: string;
}

export interface HealthBreakdown {
  overallScore: number; // 0 to 100
  status: 'Healthy' | 'At Risk' | 'Critical';
  executionScore: number;
  taskProgressScore: number;
  ciStabilityScore: number;
  dependencyHealthScore: number;
  deadlineRiskScore: number;
  explanations: {
    execution: string;
    taskProgress: string;
    ciStability: string;
    dependencies: string;
    deadlineRisk: string;
  };
}

export interface DeadlineTrajectory {
  deadline: string;
  hoursRemaining: number;
  estimatedHoursRemaining: number;
  expectedCompletionTime: string;
  submissionDeadline: string;
  bufferHours: number;
  isAtRisk: boolean;
  riskMessage?: string;
  velocityTasksPerHour: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  type: ProjectType;
  deadline: string;
  repository: {
    owner: string;
    name: string;
    url: string;
    defaultBranch: string;
    connected: boolean;
    lastSyncedAt: string;
  };
  hackathonMode?: {
    enabled: boolean;
    targetDemoTime: string;
    mvpThresholdPercent: number;
    demoReadinessPercent: number;
    deploymentReadinessPercent: number;
  };
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  projectId: string;
  type: 'commit' | 'ci_passed' | 'ci_failed' | 'pr_opened' | 'pr_merged' | 'pr_approved' | 'task_status_changed' | 'inconsistency_detected' | 'blocker_detected';
  actor: string;
  actorAvatar?: string;
  summary: string;
  details?: string;
  timestamp: string;
  taskId?: string;
  metadata?: Record<string, any>;
}

export interface AIProjectSummary {
  headline: string;
  currentStatus: 'On Track' | 'Moderate Risk' | 'Critical Blocker';
  executiveSummary: string;
  primaryBlockers: Array<{
    taskTitle: string;
    reason: string;
    rootCause: string;
    recommendedOrder: number;
  }>;
  criticalPathRecommendations: string[];
  estimatedBufferAfterActions: string;
  generatedAt: string;
}

export interface PruningRecommendation {
  id: string;
  action: 'CUT' | 'KEEP';
  taskTitle: string;
  taskId: string;
  priority: TaskPriority;
  reason: string;
  impactIfCut: string;
  timeSavedMinutes: number;
}

export interface MCPResource {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
}

export interface MCPTool {
  name: string;
  description: string;
  parameters: Record<string, any>;
}
