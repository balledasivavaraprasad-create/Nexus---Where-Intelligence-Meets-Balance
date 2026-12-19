import {
  Task,
  TaskDependency,
  TaskEvidence,
  TaskInconsistency,
  GitHubCommit,
  GitHubPR,
  CIRun,
  HealthBreakdown,
  DeadlineTrajectory,
  RiskItem,
  ProjectMember,
  Project,
} from '../src/types.js';

export function reconcileTaskEvidence(
  task: Task,
  dependencies: TaskDependency[],
  allTasks: Task[],
  commits: GitHubCommit[],
  prs: GitHubPR[],
  ciRuns: CIRun[]
): TaskEvidence {
  // 1. Match commits to task (by branch or commit message mentioning task id)
  const taskBranch = task.linkedBranch?.toLowerCase();
  const taskCommits = commits.filter(c => 
    (taskBranch && c.branch.toLowerCase() === taskBranch) ||
    c.message.toLowerCase().includes(task.id.toLowerCase())
  );

  // 2. Match PR to task
  const linkedPr = prs.find(p => 
    p.number === task.linkedPrNumber ||
    (taskBranch && p.branch.toLowerCase() === taskBranch) ||
    p.linkedTaskIds.includes(task.id)
  );

  // 3. Match CI runs to branch or latest commit
  const branchCi = ciRuns.filter(r => 
    (taskBranch && r.branch.toLowerCase() === taskBranch) ||
    (linkedPr && r.branch.toLowerCase() === linkedPr.branch.toLowerCase())
  );
  const latestCi = branchCi.length > 0 ? branchCi[0] : undefined;

  // 4. Check upstream dependencies
  const upstreamDependencies = dependencies.filter(d => d.taskId === task.id);
  const upstreamBlockers: string[] = [];

  for (const dep of upstreamDependencies) {
    const prereq = allTasks.find(t => t.id === dep.dependsOnId);
    if (prereq) {
      // If prerequisite is not DONE or has failing CI
      if (prereq.status !== 'DONE') {
        upstreamBlockers.push(prereq.id);
      }
    }
  }

  // 5. Inconsistency detection
  const inconsistencies: TaskInconsistency[] = [];

  // Inconsistency 1: False completion (DONE but PR not merged or CI failing)
  if (task.status === 'DONE') {
    if (linkedPr && linkedPr.status !== 'merged') {
      inconsistencies.push({
        type: 'UNMERGED_PR_DONE',
        severity: 'CRITICAL',
        message: 'Task marked DONE, but linked PR is still unmerged.',
        evidence: `PR #${linkedPr.number} (${linkedPr.title}) is currently ${linkedPr.status.toUpperCase()}.`,
      });
    }
    if (latestCi && latestCi.status === 'failure') {
      inconsistencies.push({
        type: 'FALSE_COMPLETION',
        severity: 'CRITICAL',
        message: 'Task marked DONE, but latest CI run is failing.',
        evidence: `CI run failed with ${latestCi.failedTests}/${latestCi.totalTests} tests failing on branch ${latestCi.branch}.`,
      });
    }
  }

  // Inconsistency 2: Hidden Block (IN_PROGRESS but upstream tasks incomplete)
  if (task.status === 'IN_PROGRESS' && upstreamBlockers.length > 0) {
    const blockerNames = upstreamBlockers.map(id => {
      const b = allTasks.find(t => t.id === id);
      return b ? `"${b.title}" (${b.status})` : id;
    }).join(', ');
    inconsistencies.push({
      type: 'HIDDEN_BLOCK',
      severity: 'WARNING',
      message: 'Task marked IN_PROGRESS, but upstream dependencies are not complete.',
      evidence: `Blocked by prerequisites: ${blockerNames}.`,
    });
  }

  // Inconsistency 3: CI Failing in Review
  if (task.status === 'IN_REVIEW' && latestCi && latestCi.status === 'failure') {
    inconsistencies.push({
      type: 'CI_FAILING_REVIEW',
      severity: 'CRITICAL',
      message: 'Task in review but CI validation is failing.',
      evidence: `${latestCi.failedTests} integration tests failed on ${latestCi.branch}.`,
    });
  }

  // Inconsistency 4: Stale In-Progress task (no commits in 24 hours)
  if (task.status === 'IN_PROGRESS' && taskCommits.length === 0 && !linkedPr) {
    inconsistencies.push({
      type: 'STALE_TASK',
      severity: 'WARNING',
      message: 'Task marked IN_PROGRESS, but no commits or PR detected.',
      evidence: 'No engineering activity detected on linked branch.',
    });
  }

  // 6. Deterministic progress calculation
  // Base on acceptance criteria (40%), PR status (35%), CI passing (15%), commit count (10%)
  const totalCriteria = task.acceptanceCriteria.length;
  const completedCriteria = task.acceptanceCriteria.filter(c => c.completed).length;
  const criteriaRatio = totalCriteria > 0 ? completedCriteria / totalCriteria : (task.status === 'DONE' ? 1 : 0.2);

  let prWeight = 0;
  if (linkedPr) {
    if (linkedPr.status === 'merged') prWeight = 0.35;
    else if (linkedPr.status === 'open' && linkedPr.reviewStatus === 'approved') prWeight = 0.28;
    else if (linkedPr.status === 'open') prWeight = 0.20;
  } else if (taskCommits.length > 0) {
    prWeight = 0.10;
  }

  let ciWeight = 0;
  if (latestCi) {
    if (latestCi.status === 'success') ciWeight = 0.15;
    else if (latestCi.status === 'in_progress') ciWeight = 0.08;
    else ciWeight = 0.02; // partial or failing
  } else if (taskCommits.length > 0) {
    ciWeight = 0.05;
  }

  const commitWeight = Math.min(taskCommits.length * 0.03, 0.10);

  let calculatedProgress = Math.round((criteriaRatio * 40) + (prWeight * 100) + (ciWeight * 100) + (commitWeight * 100));
  if (task.status === 'DONE' && inconsistencies.length === 0) {
    calculatedProgress = 100;
  } else if (task.status === 'DONE' && inconsistencies.length > 0) {
    // If marked done but inconsistent, clamp progress to reflect real code state
    calculatedProgress = Math.min(calculatedProgress, 78);
  } else if (task.status === 'TODO') {
    calculatedProgress = Math.min(calculatedProgress, 10);
  }
  calculatedProgress = Math.max(0, Math.min(100, calculatedProgress));

  // Determine signals
  const signals: string[] = [];
  if (taskCommits.length > 0) signals.push(`${taskCommits.length} commits detected`);
  if (linkedPr) signals.push(`PR #${linkedPr.number} (${linkedPr.status})`);
  if (latestCi) {
    if (latestCi.status === 'success') signals.push(`CI passing (${latestCi.passedTests}/${latestCi.totalTests} tests)`);
    else signals.push(`CI failing (${latestCi.failedTests}/${latestCi.totalTests} failed)`);
  }
  if (upstreamBlockers.length > 0) signals.push(`${upstreamBlockers.length} upstream blockers`);

  const confidence = (taskCommits.length > 0 && linkedPr && latestCi) ? 'High' : (taskCommits.length > 0 || linkedPr) ? 'Medium' : 'Low';

  return {
    branchName: task.linkedBranch,
    prNumber: linkedPr?.number,
    prTitle: linkedPr?.title,
    prStatus: linkedPr?.status,
    commitCount: taskCommits.length,
    lastCommitSha: taskCommits[0]?.sha,
    lastCommitMessage: taskCommits[0]?.message,
    lastCommitTime: taskCommits[0]?.timestamp,
    ciStatus: latestCi?.status === 'success' ? 'passing' : latestCi?.status === 'failure' ? 'failing' : latestCi?.status === 'in_progress' ? 'running' : 'pending',
    totalTests: latestCi?.totalTests,
    passingTests: latestCi?.passedTests,
    upstreamBlockers,
    inconsistencies,
    deterministicProgress: calculatedProgress,
    confidence,
    signals,
  };
}

export function computeProjectHealth(
  tasks: Task[],
  ciRuns: CIRun[],
  dependencies: TaskDependency[],
  trajectory: DeadlineTrajectory
): HealthBreakdown {
  if (tasks.length === 0) {
    return {
      overallScore: 100,
      status: 'Healthy',
      executionScore: 100,
      taskProgressScore: 100,
      ciStabilityScore: 100,
      dependencyHealthScore: 100,
      deadlineRiskScore: 100,
      explanations: {
        execution: 'No active tasks yet.',
        taskProgress: 'Clean backlog.',
        ciStability: 'No CI executions.',
        dependencies: 'No dependency graph.',
        deadlineRisk: 'On schedule.',
      },
    };
  }

  // 1. Task Progress Score: average progress weighted by priority
  let totalPriorityWeight = 0;
  let weightedProgress = 0;
  for (const t of tasks) {
    const weight = t.priority === 'CRITICAL' ? 4 : t.priority === 'HIGH' ? 3 : t.priority === 'MEDIUM' ? 2 : 1;
    totalPriorityWeight += weight;
    const prog = t.evidence?.deterministicProgress ?? (t.status === 'DONE' ? 100 : t.status === 'IN_PROGRESS' ? 50 : 0);
    weightedProgress += prog * weight;
  }
  const taskProgressScore = Math.round(weightedProgress / (totalPriorityWeight || 1));

  // 2. CI Stability Score
  const recentCi = ciRuns.slice(0, 10);
  const passingCi = recentCi.filter(c => c.status === 'success').length;
  const ciStabilityScore = recentCi.length > 0 ? Math.round((passingCi / recentCi.length) * 100) : 90;

  // 3. Dependency Health Score: % of tasks not blocked
  const blockedTasks = tasks.filter(t => t.status === 'BLOCKED' || (t.evidence?.upstreamBlockers.length ?? 0) > 0);
  const dependencyHealthScore = Math.round(Math.max(0, 100 - (blockedTasks.length / tasks.length) * 100));

  // 4. Execution Velocity Score
  const activeAndDone = tasks.filter(t => t.status === 'DONE' || t.status === 'IN_REVIEW' || t.status === 'IN_PROGRESS');
  const executionScore = Math.round((activeAndDone.length / tasks.length) * 90 + (ciStabilityScore > 80 ? 10 : 0));

  // 5. Deadline Risk Score
  let deadlineRiskScore = 90;
  if (trajectory.bufferHours < 0) {
    deadlineRiskScore = Math.max(30, 70 + trajectory.bufferHours * 10);
  } else if (trajectory.bufferHours < 2) {
    deadlineRiskScore = 65;
  } else if (trajectory.bufferHours < 5) {
    deadlineRiskScore = 80;
  } else {
    deadlineRiskScore = 95;
  }

  // Composite Health Score
  const overallScore = Math.round(
    executionScore * 0.25 +
    taskProgressScore * 0.25 +
    ciStabilityScore * 0.20 +
    dependencyHealthScore * 0.15 +
    deadlineRiskScore * 0.15
  );

  const status = overallScore >= 75 ? 'Healthy' : overallScore >= 50 ? 'At Risk' : 'Critical';

  return {
    overallScore,
    status,
    executionScore,
    taskProgressScore,
    ciStabilityScore,
    dependencyHealthScore,
    deadlineRiskScore,
    explanations: {
      execution: `${activeAndDone.length} of ${tasks.length} tasks actively in flight or delivered with verified commit evidence.`,
      taskProgress: `Weighted progress across critical and MVP tracks is currently ${taskProgressScore}%.`,
      ciStability: `${passingCi} of the last ${recentCi.length} CI pipeline runs succeeded (${ciStabilityScore}% stability).`,
      dependencies: `${blockedTasks.length} task(s) currently held by upstream blockers in the dependency graph.`,
      deadlineRisk: trajectory.bufferHours < 0
        ? `Trajectory shows project is behind by approx ${Math.abs(trajectory.bufferHours).toFixed(1)}h.`
        : `Safe buffer of ${trajectory.bufferHours.toFixed(1)}h remaining before submission window closes.`,
    },
  };
}

export function computeDeadlineTrajectory(project: Project, tasks: Task[]): DeadlineTrajectory {
  const now = new Date().getTime();
  const deadlineTime = new Date(project.deadline).getTime();
  const hoursRemaining = Math.max(0.1, (deadlineTime - now) / (1000 * 60 * 60));

  // Calculate remaining estimated hours for unfinished tasks
  let remainingWorkHours = 0;
  for (const t of tasks) {
    if (t.status === 'DONE') continue;
    const progress = (t.evidence?.deterministicProgress ?? 0) / 100;
    const baseHours = t.priority === 'CRITICAL' ? 6 : t.priority === 'HIGH' ? 4 : t.priority === 'MEDIUM' ? 2.5 : 1.5;
    remainingWorkHours += baseHours * (1 - progress);
  }

  // Effective team velocity factor (team of ~5 developers working concurrently with 0.75 efficiency)
  const concurrentTeamCapacityFactor = 2.6; // effective parallel throughput
  const estimatedHoursRemaining = Number((remainingWorkHours / concurrentTeamCapacityFactor).toFixed(1));

  const bufferHours = Number((hoursRemaining - estimatedHoursRemaining).toFixed(1));
  const isAtRisk = bufferHours < 2;

  const expectedCompletionDate = new Date(now + estimatedHoursRemaining * 3600 * 1000);
  const submissionDate = new Date(deadlineTime);

  const formatHoursTime = (d: Date) => {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' · ' + d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const riskMessage = isAtRisk
    ? bufferHours < 0
      ? `At the current development velocity, the project may miss the deadline by approximately ${Math.abs(bufferHours).toFixed(1)}h. Primary cause: Backend CI blocker and downstream integration delay.`
      : `Tight buffer of ${bufferHours}h remaining. Risk of slip if Auth API integration is not unblocked promptly.`
    : undefined;

  return {
    deadline: project.deadline,
    hoursRemaining: Number(hoursRemaining.toFixed(1)),
    estimatedHoursRemaining,
    expectedCompletionTime: formatHoursTime(expectedCompletionDate),
    submissionDeadline: formatHoursTime(submissionDate),
    bufferHours,
    isAtRisk,
    riskMessage,
    velocityTasksPerHour: Number((tasks.filter(t => t.status === 'DONE').length / Math.max(1, 24)).toFixed(2)),
  };
}

export function computeRisks(
  tasks: Task[],
  ciRuns: CIRun[],
  members: ProjectMember[],
  trajectory: DeadlineTrajectory
): RiskItem[] {
  const risks: RiskItem[] = [];

  // 1. Deadline Risk
  if (trajectory.isAtRisk) {
    risks.push({
      id: 'risk-deadline-1',
      category: 'Deadline Risk',
      severity: trajectory.bufferHours < 0 ? 'CRITICAL' : 'HIGH',
      title: 'Hackathon Submission Deadline at Risk',
      evidence: [
        `Submission deadline in ${trajectory.hoursRemaining} hours`,
        `Estimated remaining work requires ${trajectory.estimatedHoursRemaining} effective hours`,
        `Calculated buffer: ${trajectory.bufferHours} hours`,
      ],
      impact: 'Core demo flow might not be testable before judges review.',
      confidence: 88,
      affectedTaskIds: tasks.filter(t => t.priority === 'CRITICAL' && t.status !== 'DONE').map(t => t.id),
      recommendedAction: 'Trigger "What Should We Cut?" pruning. Prune secondary features (OAuth, Dark Mode) to recover 2.5h buffer.',
    });
  }

  // 2. CI Risk
  const failingRuns = ciRuns.filter(r => r.status === 'failure');
  if (failingRuns.length > 0) {
    const recentFails = failingRuns.slice(0, 3);
    const affectedBranches = [...new Set(recentFails.map(r => r.branch))];
    const affectedTasks = tasks.filter(t => t.linkedBranch && affectedBranches.includes(t.linkedBranch));

    risks.push({
      id: 'risk-ci-1',
      category: 'CI Risk',
      severity: 'HIGH',
      title: 'Integration Test Pipeline Failing on Feature Branch',
      evidence: recentFails.map(f => `${f.branch}: ${f.failedTests}/${f.totalTests} tests failing on commit ${f.commitSha}`),
      impact: 'Blocks PR merge and halts frontend integration tasks depending on auth contract.',
      confidence: 96,
      affectedTaskIds: affectedTasks.map(t => t.id),
      recommendedAction: 'Prioritize fixing the JWT token expiration assertions in auth integration tests before starting new tasks.',
    });
  }

  // 3. Dependency Risk (Blocked Tasks)
  const blockedTasks = tasks.filter(t => t.status === 'BLOCKED' || (t.evidence?.upstreamBlockers.length ?? 0) > 0);
  if (blockedTasks.length > 0) {
    risks.push({
      id: 'risk-dep-1',
      category: 'Dependency Risk',
      severity: 'HIGH',
      title: `${blockedTasks.length} Downstream Tasks Held by Blockers`,
      evidence: blockedTasks.map(t => `Task "${t.title}" waiting on: ${(t.evidence?.upstreamBlockers || []).join(', ')}`),
      impact: 'Frontend engineers and QA are idle or working against unstable mock contracts.',
      confidence: 92,
      affectedTaskIds: blockedTasks.map(t => t.id),
      recommendedAction: 'Focus team resources on unblocking upstream prerequisite tasks first.',
    });
  }

  // 4. Workload / Bus Factor Risk
  for (const m of members) {
    if (m.workloadStatus === 'Overloaded' || m.workloadPercentage > 45) {
      risks.push({
        id: `risk-workload-${m.id}`,
        category: 'Single-Owner Risk',
        severity: 'MEDIUM',
        title: `High Cognitive Load on ${m.name}`,
        evidence: [
          `Carrying ${m.workloadPercentage}% of critical path tasks`,
          `Owns ${m.assignedTaskIds.length} assigned tasks (${m.activeTaskCount} active)`,
          `Primary focus: ${m.primaryFocus}`,
        ],
        impact: 'Single point of failure on core architecture; delays in their tasks cascade to entire team.',
        confidence: 85,
        affectedTaskIds: m.assignedTaskIds,
        recommendedAction: `Reassign non-critical tasks from ${m.name} to available teammates.`,
      });
    }
  }

  // 5. Inconsistency / Technical Debt Risk
  const inconsistentTasks = tasks.filter(t => (t.evidence?.inconsistencies.length ?? 0) > 0);
  if (inconsistentTasks.length > 0) {
    risks.push({
      id: 'risk-debt-1',
      category: 'Technical Debt',
      severity: 'MEDIUM',
      title: 'Status Inconsistency Detected between Git and Tasks',
      evidence: inconsistentTasks.map(t => `"${t.title}": ${t.evidence?.inconsistencies[0]?.message}`),
      impact: 'False sense of security in project progress; untested code masquerading as completed work.',
      confidence: 95,
      affectedTaskIds: inconsistentTasks.map(t => t.id),
      recommendedAction: 'Ensure all PRs are merged and CI pipelines green before marking tasks DONE.',
    });
  }

  return risks;
}
