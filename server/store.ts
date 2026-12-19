import {
  Project,
  ProjectMember,
  Task,
  TaskDependency,
  GitHubCommit,
  GitHubPR,
  CIRun,
  ActivityEvent,
} from '../src/types.js';
import {
  reconcileTaskEvidence,
  computeDeadlineTrajectory,
  computeProjectHealth,
  computeRisks,
} from './intelligence.js';

class DataStore {
  projects: Map<string, Project> = new Map();
  members: Map<string, ProjectMember[]> = new Map(); // projectId -> members
  tasks: Map<string, Task[]> = new Map(); // projectId -> tasks
  dependencies: Map<string, TaskDependency[]> = new Map(); // projectId -> dependencies
  commits: Map<string, GitHubCommit[]> = new Map(); // projectId -> commits
  prs: Map<string, GitHubPR[]> = new Map(); // projectId -> PRs
  ciRuns: Map<string, CIRun[]> = new Map(); // projectId -> CI runs
  activity: Map<string, ActivityEvent[]> = new Map(); // projectId -> events

  constructor() {
    this.seed();
  }

  seed() {
    this.projects.clear();
    this.members.clear();
    this.tasks.clear();
    this.dependencies.clear();
    this.commits.clear();
    this.prs.clear();
    this.ciRuns.clear();
    this.activity.clear();

    const hackathonProjectId = 'proj-nexus-hackathon';
    const hackathonDeadline = new Date(Date.now() + 18.7 * 3600 * 1000).toISOString(); // 18h 42m remaining

    // 1. Project
    const hackathonProject: Project = {
      id: hackathonProjectId,
      name: 'NEXUS Core AI Engine',
      description: 'AI-native Engineering Project Intelligence mission control platform for high-velocity software engineering.',
      type: 'hackathon',
      deadline: hackathonDeadline,
      repository: {
        owner: 'nexus-intelligence',
        name: 'nexus-core',
        url: 'https://github.com/nexus-intelligence/nexus-core',
        defaultBranch: 'main',
        connected: true,
        lastSyncedAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
      },
      hackathonMode: {
        enabled: true,
        targetDemoTime: new Date(Date.now() + 16 * 3600 * 1000).toISOString(),
        mvpThresholdPercent: 88,
        demoReadinessPercent: 71,
        deploymentReadinessPercent: 32,
      },
      createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
    };

    // 2. Members (5 developers with realistic roles & workloads)
    const membersList: ProjectMember[] = [
      {
        id: 'user-siva',
        name: 'Siva B.',
        email: 'siva@nexus.dev',
        role: 'Lead Architect & Backend',
        avatarUrl: '/src/assets/images/avatar_siva_architect_1795413543447.jpg',
        githubHandle: 'sivab-arch',
        assignedTaskIds: ['task-auth-api', 'task-jwt-security', 'task-token-refresh', 'task-db-migrations', 'task-event-bus', 'task-redis-cache'],
        activeTaskCount: 3,
        blockedTaskCount: 1,
        completedTaskCount: 2,
        workloadPercentage: 42,
        workloadStatus: 'High',
        primaryFocus: 'Auth Engine & Data Pipeline',
      },
      {
        id: 'user-arjun',
        name: 'Arjun Mehta',
        email: 'arjun@nexus.dev',
        role: 'Frontend Lead',
        avatarUrl: '/src/assets/images/avatar_arjun_frontend_1795413554895.jpg',
        githubHandle: 'arjun-dev',
        assignedTaskIds: ['task-ui-shell', 'task-dependency-graph', 'task-mission-control', 'task-kanban-board', 'task-risk-center', 'task-mobile-polish'],
        activeTaskCount: 2,
        blockedTaskCount: 2,
        completedTaskCount: 2,
        workloadPercentage: 24,
        workloadStatus: 'Normal',
        primaryFocus: 'Mission Control UI & Graph Visualizer',
      },
      {
        id: 'user-priya',
        name: 'Priya Sharma',
        email: 'priya@nexus.dev',
        role: 'AI / ML Engineer',
        avatarUrl: '/src/assets/images/avatar_priya_ai_1795413548023.jpg',
        githubHandle: 'priya-ai',
        assignedTaskIds: ['task-gemini-integration', 'task-pruning-algo', 'task-prompt-evals', 'task-mcp-server', 'task-code-grounding', 'task-agent-tools'],
        activeTaskCount: 2,
        blockedTaskCount: 0,
        completedTaskCount: 4,
        workloadPercentage: 20,
        workloadStatus: 'Normal',
        primaryFocus: 'Gemini 3.8 Flash Client & MCP Tools',
      },
      {
        id: 'user-elena',
        name: 'Elena Rostova',
        email: 'elena@nexus.dev',
        role: 'DevOps & Infrastructure',
        avatarUrl: '/src/assets/images/avatar_elena_devops_1795413541816.jpg',
        githubHandle: 'elena-ops',
        assignedTaskIds: ['task-docker-compose', 'task-ci-github-actions', 'task-cloud-deploy', 'task-monitoring', 'task-ingress-ssl', 'task-db-backup'],
        activeTaskCount: 2,
        blockedTaskCount: 1,
        completedTaskCount: 3,
        workloadPercentage: 18,
        workloadStatus: 'Normal',
        primaryFocus: 'CI Matrix & Production Cloud Run',
      },
      {
        id: 'user-marcus',
        name: 'Marcus Vance',
        email: 'marcus@nexus.dev',
        role: 'Full-Stack & QA',
        avatarUrl: '/src/assets/images/avatar_marcus_qa_1795413543121.jpg',
        githubHandle: 'marcus-v',
        assignedTaskIds: ['task-e2e-playwright', 'task-webhook-receiver', 'task-api-benchmarks', 'task-demo-script', 'task-readme-docs', 'task-smoke-tests'],
        activeTaskCount: 2,
        blockedTaskCount: 1,
        completedTaskCount: 3,
        workloadPercentage: 16,
        workloadStatus: 'Normal',
        primaryFocus: 'Webhook Reliability & Demo Runbook',
      },
    ];

    // 3. GitHub Commits
    const commitsList: GitHubCommit[] = [
      {
        sha: 'a482fb1',
        message: 'fix(auth): update refresh token rotation and expiry validation',
        author: 'Siva B.',
        branch: 'feature/auth-api',
        timestamp: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
      },
      {
        sha: 'b91c0e3',
        message: 'feat(graph): implement topological sort and DAG layout',
        author: 'Arjun Mehta',
        branch: 'feature/dependency-graph',
        timestamp: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
      },
      {
        sha: 'c8812f9',
        message: 'feat(ai): integrate Gemini 3.8 Flash model with reasoning telemetry',
        author: 'Priya Sharma',
        branch: 'feature/gemini-client',
        timestamp: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
      },
      {
        sha: 'e519aa2',
        message: 'test(auth): add integration suite for OAuth2 callback handler [failing]',
        author: 'Siva B.',
        branch: 'feature/auth-api',
        timestamp: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
      },
      {
        sha: 'd3410bb',
        message: 'ci: add github actions workflow for fast pull request checks',
        author: 'Elena Rostova',
        branch: 'main',
        timestamp: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
      },
      {
        sha: 'f7721cc',
        message: 'feat(webhook): idempotent delivery verification with sha256 HMAC',
        author: 'Marcus Vance',
        branch: 'feature/webhooks',
        timestamp: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
      },
      {
        sha: '109ba22',
        message: 'feat(ui): dark mission control dashboard theme tokens',
        author: 'Arjun Mehta',
        branch: 'feature/ui-shell',
        timestamp: new Date(Date.now() - 240 * 60 * 1000).toISOString(),
      },
    ];

    // 4. Pull Requests
    const prsList: GitHubPR[] = [
      {
        number: 42,
        title: 'feat: robust authentication service and session lifecycle',
        branch: 'feature/auth-api',
        baseBranch: 'main',
        author: 'sivab-arch',
        status: 'open',
        reviewCount: 3,
        reviewStatus: 'changes_requested',
        ciStatus: 'failing',
        updatedAt: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
        linkedTaskIds: ['task-auth-api', 'task-jwt-security'],
      },
      {
        number: 41,
        title: 'feat: interactive dependency DAG visualizer with SVG layout',
        branch: 'feature/dependency-graph',
        baseBranch: 'main',
        author: 'arjun-dev',
        status: 'open',
        reviewCount: 2,
        reviewStatus: 'approved',
        ciStatus: 'passing',
        updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        linkedTaskIds: ['task-dependency-graph'],
      },
      {
        number: 40,
        title: 'feat: Gemini 3.8 Flash orchestration engine and MCP tools',
        branch: 'feature/gemini-client',
        baseBranch: 'main',
        author: 'priya-ai',
        status: 'merged',
        reviewCount: 4,
        reviewStatus: 'approved',
        ciStatus: 'passing',
        updatedAt: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
        linkedTaskIds: ['task-gemini-integration', 'task-mcp-server'],
      },
      {
        number: 39,
        title: 'infra: docker container setup and test runner automation',
        branch: 'infra/ci-setup',
        baseBranch: 'main',
        author: 'elena-ops',
        status: 'merged',
        reviewCount: 2,
        reviewStatus: 'approved',
        ciStatus: 'passing',
        updatedAt: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
        linkedTaskIds: ['task-ci-github-actions', 'task-docker-compose'],
      },
    ];

    // 5. CI Runs
    const ciRunsList: CIRun[] = [
      {
        id: 'ci-run-892',
        branch: 'feature/auth-api',
        commitSha: 'a482fb1',
        workflowName: 'Test & Lint Suite',
        status: 'failure',
        totalTests: 8,
        passedTests: 5,
        failedTests: 3,
        durationSeconds: 142,
        timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
      },
      {
        id: 'ci-run-891',
        branch: 'feature/dependency-graph',
        commitSha: 'b91c0e3',
        workflowName: 'Frontend Build & Test',
        status: 'success',
        totalTests: 16,
        passedTests: 16,
        failedTests: 0,
        durationSeconds: 88,
        timestamp: new Date(Date.now() - 28 * 60 * 1000).toISOString(),
      },
      {
        id: 'ci-run-890',
        branch: 'feature/gemini-client',
        commitSha: 'c8812f9',
        workflowName: 'AI Integration Tests',
        status: 'success',
        totalTests: 12,
        passedTests: 12,
        failedTests: 0,
        durationSeconds: 95,
        timestamp: new Date(Date.now() - 48 * 60 * 1000).toISOString(),
      },
      {
        id: 'ci-run-889',
        branch: 'main',
        commitSha: 'd3410bb',
        workflowName: 'Mainline Verification',
        status: 'success',
        totalTests: 34,
        passedTests: 34,
        failedTests: 0,
        durationSeconds: 210,
        timestamp: new Date(Date.now() - 115 * 60 * 1000).toISOString(),
      },
    ];

    // 6. 30+ Realistic Tasks
    const rawTasks: Array<Omit<Task, 'evidence'>> = [
      // Core Track
      {
        id: 'task-auth-api',
        projectId: hackathonProjectId,
        title: 'Authentication API & Endpoints',
        description: 'Provide secure signup, login, session tokens, and refresh token rotation endpoints.',
        ownerId: 'user-siva',
        priority: 'CRITICAL',
        status: 'IN_PROGRESS',
        deadline: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
        dependencies: ['task-db-migrations'],
        acceptanceCriteria: [
          { id: 'ac-1', text: 'POST /api/auth/login returns JWT and cookie', completed: true },
          { id: 'ac-2', text: 'Refresh token rotation invalidates old tokens', completed: true },
          { id: 'ac-3', text: 'Integration tests pass against Postgres test container', completed: false },
          { id: 'ac-4', text: 'Rate limiting on brute-force attempts', completed: false },
        ],
        linkedBranch: 'feature/auth-api',
        linkedPrNumber: 42,
        tags: ['backend', 'security', 'critical-path'],
        isMvp: true,
        createdAt: new Date(Date.now() - 30 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
      },
      {
        id: 'task-jwt-security',
        projectId: hackathonProjectId,
        title: 'JWT Token Security & Middleware',
        description: 'Verify bearer tokens on protected API routes and inject user context into request headers.',
        ownerId: 'user-siva',
        priority: 'HIGH',
        status: 'IN_REVIEW',
        deadline: new Date(Date.now() + 5 * 3600 * 1000).toISOString(),
        dependencies: ['task-auth-api'],
        acceptanceCriteria: [
          { id: 'ac-20', text: 'Strict header inspection with signature validation', completed: true },
          { id: 'ac-21', text: 'Clock skew tolerance of max 5 seconds', completed: true },
          { id: 'ac-22', text: 'Revocation list lookup in cache', completed: false },
        ],
        linkedBranch: 'feature/auth-api',
        linkedPrNumber: 42,
        tags: ['backend', 'security'],
        isMvp: true,
        createdAt: new Date(Date.now() - 28 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      },
      {
        id: 'task-frontend-auth',
        projectId: hackathonProjectId,
        title: 'Frontend Auth Integration & Session Sync',
        description: 'Connect login form and authenticated Axios/fetch interceptors to the live Auth API.',
        ownerId: 'user-arjun',
        priority: 'CRITICAL',
        status: 'BLOCKED',
        deadline: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
        dependencies: ['task-auth-api'],
        acceptanceCriteria: [
          { id: 'ac-5', text: 'Store session state in secure memory/cookie', completed: true },
          { id: 'ac-6', text: 'Auto-refresh token before expiry', completed: false },
          { id: 'ac-7', text: 'Redirect unauthenticated users to login with return path', completed: false },
        ],
        linkedBranch: 'feature/ui-auth-sync',
        tags: ['frontend', 'auth', 'blocked'],
        isMvp: true,
        createdAt: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      },
      {
        id: 'task-db-migrations',
        projectId: hackathonProjectId,
        title: 'Database Schema Migrations & Indexing',
        description: 'Establish initial relational schemas for projects, tasks, members, and git events.',
        ownerId: 'user-siva',
        priority: 'HIGH',
        status: 'DONE',
        dependencies: [],
        acceptanceCriteria: [
          { id: 'ac-8', text: 'Foreign keys on tasks -> projects', completed: true },
          { id: 'ac-9', text: 'Composite indexes on project_id and status', completed: true },
        ],
        linkedBranch: 'main',
        tags: ['database', 'core'],
        isMvp: true,
        createdAt: new Date(Date.now() - 35 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 30 * 3600 * 1000).toISOString(),
      },
      {
        id: 'task-ui-shell',
        projectId: hackathonProjectId,
        title: 'App Shell & Navigation Framework',
        description: 'Responsive desktop layout, sidebar navigation, dark theme typography, and header breadcrumbs.',
        ownerId: 'user-arjun',
        priority: 'HIGH',
        status: 'DONE',
        dependencies: [],
        acceptanceCriteria: [
          { id: 'ac-10', text: 'Subtle borders and dark theme colors', completed: true },
          { id: 'ac-11', text: 'Collapsible sidebar with icon indicators', completed: true },
        ],
        linkedBranch: 'feature/ui-shell',
        tags: ['frontend', 'design'],
        isMvp: true,
        createdAt: new Date(Date.now() - 34 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      },
      {
        id: 'task-mission-control',
        projectId: hackathonProjectId,
        title: 'Mission Control Health Gauge & Trajectory',
        description: 'High-density project overview displaying composite health score (0-100), deadline countdown, and buffer.',
        ownerId: 'user-arjun',
        priority: 'CRITICAL',
        status: 'IN_PROGRESS',
        deadline: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
        dependencies: ['task-ui-shell'],
        acceptanceCriteria: [
          { id: 'ac-12', text: 'Interactive breakdown drawer on health click', completed: true },
          { id: 'ac-13', text: 'Live deadline countdown with danger states', completed: true },
          { id: 'ac-14', text: 'Velocity burnup chart visualization', completed: false },
        ],
        linkedBranch: 'feature/mission-control',
        tags: ['frontend', 'mission-control', 'critical-path'],
        isMvp: true,
        createdAt: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
      },
      {
        id: 'task-dependency-graph',
        projectId: hackathonProjectId,
        title: 'Interactive Dependency Graph (DAG)',
        description: 'Visual graph showing tasks as nodes, color-coded health states, and critical path highlighting.',
        ownerId: 'user-arjun',
        priority: 'CRITICAL',
        status: 'IN_REVIEW',
        deadline: new Date(Date.now() + 7 * 3600 * 1000).toISOString(),
        dependencies: ['task-ui-shell'],
        acceptanceCriteria: [
          { id: 'ac-15', text: 'SVG node layout with auto-hierarchical ranks', completed: true },
          { id: 'ac-16', text: 'Clicking node opens task evidence drawer', completed: true },
          { id: 'ac-17', text: 'Red pulse on blocked downstream paths', completed: true },
        ],
        linkedBranch: 'feature/dependency-graph',
        linkedPrNumber: 41,
        tags: ['frontend', 'graph', 'critical-path'],
        isMvp: true,
        createdAt: new Date(Date.now() - 22 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
      },
      {
        id: 'task-gemini-integration',
        projectId: hackathonProjectId,
        title: 'Gemini 3.8 Flash Server Integration',
        description: 'Server-side AI orchestration client using @google/genai with telemetry headers and prompt constraints.',
        ownerId: 'user-priya',
        priority: 'CRITICAL',
        status: 'DONE',
        dependencies: [],
        acceptanceCriteria: [
          { id: 'ac-18', text: 'Telemetry User-Agent: aistudio-build header', completed: true },
          { id: 'ac-19', text: 'Strict system instructions for fact grounding', completed: true },
          { id: 'ac-23', text: 'Error boundary and fallback handling', completed: true },
        ],
        linkedBranch: 'feature/gemini-client',
        linkedPrNumber: 40,
        tags: ['ai', 'gemini', 'core'],
        isMvp: true,
        createdAt: new Date(Date.now() - 32 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
      },
      {
        id: 'task-mcp-server',
        projectId: hackathonProjectId,
        title: 'Model Context Protocol (MCP) Server Layer',
        description: 'Expose project:// resources and get_project_health / get_blockers tools for external AI clients.',
        ownerId: 'user-priya',
        priority: 'HIGH',
        status: 'DONE',
        dependencies: ['task-gemini-integration'],
        acceptanceCriteria: [
          { id: 'ac-24', text: 'Implement project://resources catalog', completed: true },
          { id: 'ac-25', text: 'Tool handler for get_project_health()', completed: true },
          { id: 'ac-26', text: 'Tool handler for analyze_deadline()', completed: true },
        ],
        linkedBranch: 'feature/gemini-client',
        linkedPrNumber: 40,
        tags: ['ai', 'mcp'],
        isMvp: true,
        createdAt: new Date(Date.now() - 25 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
      },
      {
        id: 'task-pruning-algo',
        projectId: hackathonProjectId,
        title: '"What Should We Cut?" Pruning Engine',
        description: 'Algorithm analyzing time remaining, MVP flag, and dependency tree to recommend features to discard.',
        ownerId: 'user-priya',
        priority: 'CRITICAL',
        status: 'DONE',
        dependencies: ['task-gemini-integration'],
        acceptanceCriteria: [
          { id: 'ac-27', text: 'Evaluate hours to submission vs backlog weight', completed: true },
          { id: 'ac-28', text: 'Generate explicit KEEP / CUT categorizations with rationales', completed: true },
        ],
        linkedBranch: 'main',
        tags: ['ai', 'hackathon-mode'],
        isMvp: true,
        createdAt: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'task-ci-github-actions',
        projectId: hackathonProjectId,
        title: 'GitHub Actions Matrix & Test Pipelines',
        description: 'Automated runner on pull_request to trigger linter, unit tests, and integration containers.',
        ownerId: 'user-elena',
        priority: 'HIGH',
        status: 'DONE',
        dependencies: [],
        acceptanceCriteria: [
          { id: 'ac-29', text: 'Fast caching for node_modules', completed: true },
          { id: 'ac-30', text: 'Report test summary to GitHub Checks API', completed: true },
        ],
        linkedBranch: 'infra/ci-setup',
        linkedPrNumber: 39,
        tags: ['devops', 'ci'],
        isMvp: true,
        createdAt: new Date(Date.now() - 32 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
      },
      {
        id: 'task-docker-compose',
        projectId: hackathonProjectId,
        title: 'Containerization & Local Dev Stack',
        description: 'Multi-stage Dockerfile and docker-compose configuration for full-stack parity.',
        ownerId: 'user-elena',
        priority: 'MEDIUM',
        status: 'DONE',
        dependencies: [],
        acceptanceCriteria: [
          { id: 'ac-31', text: 'Postgres service with seed volume', completed: true },
          { id: 'ac-32', text: 'Live reload support in dev container', completed: true },
        ],
        linkedBranch: 'infra/ci-setup',
        linkedPrNumber: 39,
        tags: ['devops', 'docker'],
        isMvp: false,
        createdAt: new Date(Date.now() - 30 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
      },
      {
        id: 'task-cloud-deploy',
        projectId: hackathonProjectId,
        title: 'Cloud Run Production Deployment Pipeline',
        description: 'Continuous deployment upon merging to main with zero-downtime healthcheck verification.',
        ownerId: 'user-elena',
        priority: 'CRITICAL',
        status: 'IN_PROGRESS',
        deadline: new Date(Date.now() + 10 * 3600 * 1000).toISOString(),
        dependencies: ['task-ci-github-actions'],
        acceptanceCriteria: [
          { id: 'ac-33', text: 'Build artifact pushed to Google Artifact Registry', completed: true },
          { id: 'ac-34', text: 'Secrets mapped from Google Secret Manager', completed: false },
          { id: 'ac-35', text: 'Production domain SSL routing verified', completed: false },
        ],
        linkedBranch: 'infra/cloud-run',
        tags: ['devops', 'deployment', 'critical-path'],
        isMvp: true,
        createdAt: new Date(Date.now() - 16 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      },
      {
        id: 'task-webhook-receiver',
        projectId: hackathonProjectId,
        title: 'GitHub Webhook Receiver & Idempotency',
        description: 'Handle push, pull_request, check_run events with HMAC signature validation and deduplication.',
        ownerId: 'user-marcus',
        priority: 'CRITICAL',
        status: 'DONE',
        dependencies: [],
        acceptanceCriteria: [
          { id: 'ac-36', text: 'Validate X-Hub-Signature-256 header', completed: true },
          { id: 'ac-37', text: 'Extract commit messages and task identifiers', completed: true },
          { id: 'ac-38', text: 'Idempotency key check prevents double processing', completed: true },
        ],
        linkedBranch: 'feature/webhooks',
        tags: ['backend', 'github', 'critical-path'],
        isMvp: true,
        createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
      },
      {
        id: 'task-e2e-playwright',
        projectId: hackathonProjectId,
        title: 'Automated E2E Smoke & Demo Test Suite',
        description: 'Playwright test verifying project creation, task assignment, and AI query response.',
        ownerId: 'user-marcus',
        priority: 'HIGH',
        status: 'BLOCKED',
        deadline: new Date(Date.now() + 12 * 3600 * 1000).toISOString(),
        dependencies: ['task-frontend-auth', 'task-mission-control'],
        acceptanceCriteria: [
          { id: 'ac-39', text: 'Headless browser runs through full demo flow', completed: false },
          { id: 'ac-40', text: 'Assertion on health score calculation', completed: false },
        ],
        linkedBranch: 'qa/e2e-suite',
        tags: ['qa', 'testing', 'blocked'],
        isMvp: true,
        createdAt: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'task-kanban-board',
        projectId: hackathonProjectId,
        title: 'Kanban & Interactive Tasks Matrix',
        description: 'Drag-and-drop task columns with status consistency badges (FACT vs INCONSISTENCY).',
        ownerId: 'user-arjun',
        priority: 'HIGH',
        status: 'DONE',
        dependencies: ['task-ui-shell'],
        acceptanceCriteria: [
          { id: 'ac-41', text: 'Columns for TODO, IN_PROGRESS, BLOCKED, IN_REVIEW, DONE', completed: true },
          { id: 'ac-42', text: 'Warning badge when task claims DONE but PR unmerged', completed: true },
        ],
        linkedBranch: 'main',
        tags: ['frontend', 'tasks'],
        isMvp: true,
        createdAt: new Date(Date.now() - 28 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 150 * 60 * 1000).toISOString(),
      },
      {
        id: 'task-risk-center',
        projectId: hackathonProjectId,
        title: 'Dedicated Risk Center & Matrix',
        description: 'Categorized risks: Deadline, Dependency, CI, Bus Factor, and Technical Debt with actions.',
        ownerId: 'user-arjun',
        priority: 'HIGH',
        status: 'DONE',
        dependencies: ['task-ui-shell'],
        acceptanceCriteria: [
          { id: 'ac-43', text: 'Severity badges (CRITICAL, HIGH, MEDIUM)', completed: true },
          { id: 'ac-44', text: 'Direct link to affected tasks and recommended actions', completed: true },
        ],
        linkedBranch: 'main',
        tags: ['frontend', 'risks'],
        isMvp: true,
        createdAt: new Date(Date.now() - 22 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
      },
      // Non-MVP / Prunable Tasks (Candidates for "What should we cut?")
      {
        id: 'task-oauth-providers',
        projectId: hackathonProjectId,
        title: 'Secondary OAuth Providers (Google, GitLab, Bitbucket)',
        description: 'Third-party social authentication buttons and multi-provider token reconciliation.',
        ownerId: 'user-siva',
        priority: 'LOW',
        status: 'TODO',
        dependencies: ['task-auth-api'],
        acceptanceCriteria: [
          { id: 'ac-45', text: 'Google OAuth callback handler', completed: false },
          { id: 'ac-46', text: 'GitLab OAuth callback handler', completed: false },
        ],
        tags: ['backend', 'auth', 'cut-candidate'],
        isMvp: false,
        createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      },
      {
        id: 'task-dark-mode-toggle',
        projectId: hackathonProjectId,
        title: 'Theme Customizer & Light Mode Theme Switcher',
        description: 'Client-side theme toggle with custom accent colors and contrast testing.',
        ownerId: 'user-arjun',
        priority: 'LOW',
        status: 'TODO',
        dependencies: ['task-ui-shell'],
        acceptanceCriteria: [
          { id: 'ac-47', text: 'Light theme CSS overrides', completed: false },
          { id: 'ac-48', text: 'Persistent theme preference in local storage', completed: false },
        ],
        tags: ['frontend', 'cut-candidate'],
        isMvp: false,
        createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      },
      {
        id: 'task-admin-analytics',
        projectId: hackathonProjectId,
        title: 'Admin Analytics & Billing Dashboard',
        description: 'Stripe subscription metrics, retention cohorts, and user account export.',
        ownerId: 'user-siva',
        priority: 'LOW',
        status: 'TODO',
        dependencies: ['task-db-migrations'],
        acceptanceCriteria: [
          { id: 'ac-49', text: 'Monthly recurring revenue chart', completed: false },
          { id: 'ac-50', text: 'CSV export endpoint', completed: false },
        ],
        tags: ['admin', 'cut-candidate'],
        isMvp: false,
        createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      },
      {
        id: 'task-mobile-polish',
        projectId: hackathonProjectId,
        title: 'Mobile Gesture Navigation & Swipe Controls',
        description: 'Touch gesture listeners for swiping between Kanban columns on phone viewports.',
        ownerId: 'user-arjun',
        priority: 'LOW',
        status: 'TODO',
        dependencies: ['task-kanban-board'],
        acceptanceCriteria: [
          { id: 'ac-51', text: 'Swipe left/right to change column', completed: false },
        ],
        tags: ['mobile', 'polish', 'cut-candidate'],
        isMvp: false,
        createdAt: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
      },
      {
        id: 'task-code-grounding',
        projectId: hackathonProjectId,
        title: 'AST Semantic Code Indexing for AI Context',
        description: 'Parse tree-sitter ASTs of repo to ground AI suggestions in specific method declarations.',
        ownerId: 'user-priya',
        priority: 'MEDIUM',
        status: 'IN_PROGRESS',
        dependencies: ['task-gemini-integration'],
        acceptanceCriteria: [
          { id: 'ac-52', text: 'Index TypeScript AST signatures', completed: true },
          { id: 'ac-53', text: 'Vector similarity cache', completed: false },
        ],
        linkedBranch: 'feature/ast-indexer',
        tags: ['ai', 'code-intelligence'],
        isMvp: false,
        createdAt: new Date(Date.now() - 16 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
      },
      {
        id: 'task-demo-script',
        projectId: hackathonProjectId,
        title: 'Hackathon Pitch Slide Deck & Demo Runbook',
        description: 'Chronological 3-minute pitch script demonstrating the live blocker detection and pruning feature.',
        ownerId: 'user-marcus',
        priority: 'CRITICAL',
        status: 'IN_PROGRESS',
        deadline: new Date(Date.now() + 14 * 3600 * 1000).toISOString(),
        dependencies: ['task-mission-control'],
        acceptanceCriteria: [
          { id: 'ac-54', text: 'Hook: Jira fails developers', completed: true },
          { id: 'ac-55', text: 'Live demonstration of simulated CI failure triggering blocker alert', completed: true },
          { id: 'ac-56', text: 'One-click "What Should We Cut?" AI pruning demo', completed: true },
        ],
        tags: ['hackathon', 'pitch', 'critical-path'],
        isMvp: true,
        createdAt: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      },
      {
        id: 'task-smoke-tests',
        projectId: hackathonProjectId,
        title: 'Production Healthcheck & Readiness Probe',
        description: 'Ping /api/health and verify Redis connection and database query latency under 50ms.',
        ownerId: 'user-marcus',
        priority: 'HIGH',
        status: 'DONE',
        dependencies: ['task-db-migrations'],
        acceptanceCriteria: [
          { id: 'ac-57', text: 'Return HTTP 200 with JSON payload', completed: true },
          { id: 'ac-58', text: 'Measure latency histogram', completed: true },
        ],
        linkedBranch: 'main',
        tags: ['qa', 'infrastructure'],
        isMvp: true,
        createdAt: new Date(Date.now() - 22 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
      },
      {
        id: 'task-token-refresh',
        projectId: hackathonProjectId,
        title: 'Redis Refresh Token Revocation Store',
        description: 'Fast ephemeral key-value storage with TTL for active session blacklists.',
        ownerId: 'user-siva',
        priority: 'MEDIUM',
        status: 'DONE',
        dependencies: ['task-db-migrations'],
        acceptanceCriteria: [
          { id: 'ac-59', text: 'Store revoked token hashes with 7-day TTL', completed: true },
        ],
        linkedBranch: 'main',
        tags: ['backend', 'cache'],
        isMvp: true,
        createdAt: new Date(Date.now() - 32 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 16 * 3600 * 1000).toISOString(),
      },
      {
        id: 'task-event-bus',
        projectId: hackathonProjectId,
        title: 'In-Memory Event Dispatcher & Subscriptions',
        description: 'Lightweight pub-sub channel notifying frontend clients of newly arrived GitHub webhooks.',
        ownerId: 'user-siva',
        priority: 'HIGH',
        status: 'DONE',
        dependencies: [],
        acceptanceCriteria: [
          { id: 'ac-60', text: 'Publish webhook events within 5ms of receipt', completed: true },
          { id: 'ac-61', text: 'Fan out to SSE streams', completed: true },
        ],
        linkedBranch: 'main',
        tags: ['backend', 'architecture'],
        isMvp: true,
        createdAt: new Date(Date.now() - 33 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
      },
      {
        id: 'task-readme-docs',
        projectId: hackathonProjectId,
        title: 'Repository Architecture & API Documentation',
        description: 'Comprehensive README covering architecture, setup instructions, and MCP tool registry.',
        ownerId: 'user-marcus',
        priority: 'MEDIUM',
        status: 'DONE',
        dependencies: [],
        acceptanceCriteria: [
          { id: 'ac-62', text: 'Include system diagram', completed: true },
          { id: 'ac-63', text: 'Document MCP endpoint contracts', completed: true },
        ],
        linkedBranch: 'main',
        tags: ['docs'],
        isMvp: true,
        createdAt: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
      },
      {
        id: 'task-ingress-ssl',
        projectId: hackathonProjectId,
        title: 'Custom Domain & Managed SSL Certificate',
        description: 'Configure Cloudflare or Google Cloud managed TLS certificates for live demo URL.',
        ownerId: 'user-elena',
        priority: 'MEDIUM',
        status: 'IN_PROGRESS',
        dependencies: ['task-cloud-deploy'],
        acceptanceCriteria: [
          { id: 'ac-64', text: 'Automatic HTTPS redirect', completed: true },
          { id: 'ac-65', text: 'HSTS preload header', completed: false },
        ],
        linkedBranch: 'infra/ssl-routing',
        tags: ['devops', 'infra'],
        isMvp: false,
        createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      },
      {
        id: 'task-api-benchmarks',
        projectId: hackathonProjectId,
        title: 'Load Testing & Autoscale Benchmarks',
        description: 'Simulate 500 concurrent connections hitting webhook and health calculation endpoints.',
        ownerId: 'user-marcus',
        priority: 'LOW',
        status: 'TODO',
        dependencies: ['task-webhook-receiver'],
        acceptanceCriteria: [
          { id: 'ac-66', text: 'P99 latency remains under 200ms', completed: false },
        ],
        tags: ['qa', 'perf', 'cut-candidate'],
        isMvp: false,
        createdAt: new Date(Date.now() - 15 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 15 * 3600 * 1000).toISOString(),
      },
      {
        id: 'task-prompt-evals',
        projectId: hackathonProjectId,
        title: 'Gemini Prompt Grounding & Output Validation Tests',
        description: 'Automated test suite checking that AI responses never hallucinate missing tasks or commit IDs.',
        ownerId: 'user-priya',
        priority: 'HIGH',
        status: 'DONE',
        dependencies: ['task-gemini-integration'],
        acceptanceCriteria: [
          { id: 'ac-67', text: '10/10 test prompts cite verified factual evidence', completed: true },
          { id: 'ac-68', text: 'Verify output separates [FACT], [INFERENCE], [AI]', completed: true },
        ],
        linkedBranch: 'feature/gemini-client',
        tags: ['ai', 'evals'],
        isMvp: true,
        createdAt: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
      },
      {
        id: 'task-agent-tools',
        projectId: hackathonProjectId,
        title: 'Deterministic Function Calling Tools for Project Agent',
        description: 'Tool definitions for get_project_health, get_blockers, and reassign_task with schema validation.',
        ownerId: 'user-priya',
        priority: 'HIGH',
        status: 'DONE',
        dependencies: ['task-mcp-server'],
        acceptanceCriteria: [
          { id: 'ac-69', text: 'Type-safe Pydantic/TypeScript schemas', completed: true },
          { id: 'ac-70', text: 'Strict parameter validation', completed: true },
        ],
        linkedBranch: 'main',
        tags: ['ai', 'tools'],
        isMvp: true,
        createdAt: new Date(Date.now() - 21 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
      },
      // Inconsistency Demo Task: Task marked DONE but unmerged PR and failing CI!
      {
        id: 'task-inconsistency-demo',
        projectId: hackathonProjectId,
        title: 'Payment Gateway Integration',
        description: 'Stripe webhook receiver and checkout session validation.',
        ownerId: 'user-siva',
        priority: 'HIGH',
        status: 'DONE', // Claimed DONE by dev!
        dependencies: [],
        acceptanceCriteria: [
          { id: 'ac-71', text: 'Stripe webhook verified', completed: true },
          { id: 'ac-72', text: 'Test customer created', completed: false },
        ],
        linkedBranch: 'feature/auth-api', // points to branch with failing CI and unmerged PR #42
        linkedPrNumber: 42,
        tags: ['inconsistent', 'backend'],
        isMvp: false,
        createdAt: new Date(Date.now() - 15 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      }
    ];

    // 7. Dependencies (DAG links)
    const dependenciesList: TaskDependency[] = [
      { id: 'dep-1', projectId: hackathonProjectId, taskId: 'task-auth-api', dependsOnId: 'task-db-migrations', isBlocking: false },
      { id: 'dep-2', projectId: hackathonProjectId, taskId: 'task-jwt-security', dependsOnId: 'task-auth-api', isBlocking: true },
      { id: 'dep-3', projectId: hackathonProjectId, taskId: 'task-frontend-auth', dependsOnId: 'task-auth-api', isBlocking: true },
      { id: 'dep-4', projectId: hackathonProjectId, taskId: 'task-mission-control', dependsOnId: 'task-ui-shell', isBlocking: false },
      { id: 'dep-5', projectId: hackathonProjectId, taskId: 'task-dependency-graph', dependsOnId: 'task-ui-shell', isBlocking: false },
      { id: 'dep-6', projectId: hackathonProjectId, taskId: 'task-cloud-deploy', dependsOnId: 'task-ci-github-actions', isBlocking: false },
      { id: 'dep-7', projectId: hackathonProjectId, taskId: 'task-e2e-playwright', dependsOnId: 'task-frontend-auth', isBlocking: true },
      { id: 'dep-8', projectId: hackathonProjectId, taskId: 'task-e2e-playwright', dependsOnId: 'task-mission-control', isBlocking: false },
      { id: 'dep-9', projectId: hackathonProjectId, taskId: 'task-mcp-server', dependsOnId: 'task-gemini-integration', isBlocking: false },
      { id: 'dep-10', projectId: hackathonProjectId, taskId: 'task-pruning-algo', dependsOnId: 'task-gemini-integration', isBlocking: false },
      { id: 'dep-11', projectId: hackathonProjectId, taskId: 'task-demo-script', dependsOnId: 'task-mission-control', isBlocking: false },
    ];

    // Reconcile tasks with evidence
    const reconciledTasks: Task[] = rawTasks.map(t => {
      const taskWithStubEvidence: Task = { ...t, evidence: undefined };
      const evidence = reconcileTaskEvidence(
        taskWithStubEvidence,
        dependenciesList,
        rawTasks as Task[],
        commitsList,
        prsList,
        ciRunsList
      );
      return {
        ...t,
        evidence,
      };
    });

    // 8. Activity Timeline Events (Live engineering timeline)
    const activityList: ActivityEvent[] = [
      {
        id: 'act-1',
        projectId: hackathonProjectId,
        type: 'commit',
        actor: 'Siva B.',
        summary: 'pushed commit a482fb1 "fix(auth): update refresh token rotation and expiry validation"',
        details: '2 files changed (+48, -12) on branch feature/auth-api',
        timestamp: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
        taskId: 'task-auth-api',
      },
      {
        id: 'act-2',
        projectId: hackathonProjectId,
        type: 'ci_failed',
        actor: 'GitHub Actions',
        summary: 'CI Test & Lint Suite failed on feature/auth-api (3 of 8 tests failing)',
        details: 'Failing tests: JWT expiry skew, refresh token blacklisting, auth callback 401',
        timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
        taskId: 'task-auth-api',
      },
      {
        id: 'act-3',
        projectId: hackathonProjectId,
        type: 'inconsistency_detected',
        actor: 'NEXUS Engine',
        summary: 'Detected false completion: Task "Payment Gateway Integration" marked DONE but PR #42 is unmerged with failing CI',
        timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        taskId: 'task-inconsistency-demo',
      },
      {
        id: 'act-4',
        projectId: hackathonProjectId,
        type: 'blocker_detected',
        actor: 'NEXUS Engine',
        summary: 'Critical Blocker: Frontend Auth Integration held by failing Auth API pipeline',
        timestamp: new Date(Date.now() - 9 * 60 * 1000).toISOString(),
        taskId: 'task-frontend-auth',
      },
      {
        id: 'act-5',
        projectId: hackathonProjectId,
        type: 'pr_approved',
        actor: 'Priya Sharma',
        summary: 'approved PR #41 "feat: interactive dependency DAG visualizer with SVG layout"',
        timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
        taskId: 'task-dependency-graph',
      },
      {
        id: 'act-6',
        projectId: hackathonProjectId,
        type: 'ci_passed',
        actor: 'GitHub Actions',
        summary: 'CI Frontend Build & Test passed on feature/dependency-graph (16 tests passed)',
        timestamp: new Date(Date.now() - 28 * 60 * 1000).toISOString(),
        taskId: 'task-dependency-graph',
      },
      {
        id: 'act-7',
        projectId: hackathonProjectId,
        type: 'pr_opened',
        actor: 'Arjun Mehta',
        summary: 'opened PR #41 "feat: interactive dependency DAG visualizer with SVG layout"',
        timestamp: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
        taskId: 'task-dependency-graph',
      },
      {
        id: 'act-8',
        projectId: hackathonProjectId,
        type: 'pr_merged',
        actor: 'Priya Sharma',
        summary: 'merged PR #40 "feat: Gemini 3.8 Flash orchestration engine and MCP tools" into main',
        timestamp: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
        taskId: 'task-gemini-integration',
      },
    ];

    // Store hackathon project data
    this.projects.set(hackathonProjectId, hackathonProject);
    this.members.set(hackathonProjectId, membersList);
    this.tasks.set(hackathonProjectId, reconciledTasks);
    this.dependencies.set(hackathonProjectId, dependenciesList);
    this.commits.set(hackathonProjectId, commitsList);
    this.prs.set(hackathonProjectId, prsList);
    this.ciRuns.set(hackathonProjectId, ciRunsList);
    this.activity.set(hackathonProjectId, activityList);

    // Also add a realistic Personal Project (Solo Developer Mode)
    const soloProjectId = 'proj-hyperkv-solo';
    const soloProject: Project = {
      id: soloProjectId,
      name: 'HyperKV In-Memory Cache',
      description: 'Ultra-low latency distributed key-value store with raft consensus in Rust and TypeScript bindings.',
      type: 'personal',
      deadline: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(), // 14 days
      repository: {
        owner: 'sivab-arch',
        name: 'hyper-kv',
        url: 'https://github.com/sivab-arch/hyper-kv',
        defaultBranch: 'main',
        connected: true,
        lastSyncedAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(), // inactive 4 days
      },
      createdAt: new Date(Date.now() - 28 * 24 * 3600 * 1000).toISOString(),
    };

    const soloMember: ProjectMember = {
      id: 'user-siva',
      name: 'Siva B.',
      email: 'siva@nexus.dev',
      role: 'Solo Maintainer',
      avatarUrl: '/src/assets/images/avatar_siva_architect_1795413543447.jpg',
      githubHandle: 'sivab-arch',
      assignedTaskIds: ['solo-task-raft', 'solo-task-bench', 'solo-task-ts-bindings'],
      activeTaskCount: 2,
      blockedTaskCount: 0,
      completedTaskCount: 3,
      workloadPercentage: 100,
      workloadStatus: 'Normal',
      primaryFocus: 'Consensus & Memory layout',
    };

    const soloTasks: Task[] = [
      {
        id: 'solo-task-raft',
        projectId: soloProjectId,
        title: 'Implement Raft Consensus Heartbeat & Leader Election',
        description: 'Handle term timeouts, vote requests, and append entries RPC serialization.',
        ownerId: 'user-siva',
        priority: 'CRITICAL',
        status: 'IN_PROGRESS',
        deadline: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString(),
        dependencies: [],
        acceptanceCriteria: [
          { id: 'sac-1', text: 'Election timeout randomized between 150ms-300ms', completed: true },
          { id: 'sac-2', text: 'Leader heartbeat broadcasts every 50ms', completed: true },
          { id: 'sac-3', text: 'Split brain network partition tests', completed: false },
        ],
        linkedBranch: 'feature/raft-core',
        tags: ['rust', 'consensus', 'core'],
        isMvp: true,
        createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
      },
      {
        id: 'solo-task-bench',
        projectId: soloProjectId,
        title: 'Criterion Benchmark Suite & Memory Profiling',
        description: 'Measure throughput and zero-allocation memory footprints under 100k writes/sec.',
        ownerId: 'user-siva',
        priority: 'HIGH',
        status: 'TODO',
        dependencies: ['solo-task-raft'],
        acceptanceCriteria: [
          { id: 'sac-4', text: 'Criterion regression report in CI', completed: false },
        ],
        tags: ['benchmarks', 'perf'],
        isMvp: true,
        createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
      },
    ];

    const reconciledSoloTasks = soloTasks.map(t => ({
      ...t,
      evidence: reconcileTaskEvidence(t, [], soloTasks, [], [], []),
    }));

    this.projects.set(soloProjectId, soloProject);
    this.members.set(soloProjectId, [soloMember]);
    this.tasks.set(soloProjectId, reconciledSoloTasks);
    this.dependencies.set(soloProjectId, []);
    this.commits.set(soloProjectId, []);
    this.prs.set(soloProjectId, []);
    this.ciRuns.set(soloProjectId, []);
    this.activity.set(soloProjectId, [
      {
        id: 'solo-act-1',
        projectId: soloProjectId,
        type: 'inconsistency_detected',
        actor: 'NEXUS Solo Engine',
        summary: 'Inactivity Alert: 4 days since last commit on feature/raft-core. Highest-value action: complete split-brain network partition integration tests.',
        timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
        taskId: 'solo-task-raft',
      },
    ]);
  }

  // --- CRUD Operations ---

  getProjects(): Project[] {
    return Array.from(this.projects.values());
  }

  getProject(id: string): Project | undefined {
    return this.projects.get(id);
  }

  createProject(projectData: Partial<Project>): Project {
    const id = `proj-${Date.now().toString(36)}`;
    const newProject: Project = {
      id,
      name: projectData.name || 'Untitled Project',
      description: projectData.description || '',
      type: projectData.type || 'hackathon',
      deadline: projectData.deadline || new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
      repository: projectData.repository || {
        owner: 'dev',
        name: projectData.name?.toLowerCase().replace(/\s+/g, '-') || 'repo',
        url: `https://github.com/dev/${projectData.name?.toLowerCase().replace(/\s+/g, '-') || 'repo'}`,
        defaultBranch: 'main',
        connected: true,
        lastSyncedAt: new Date().toISOString(),
      },
      hackathonMode: projectData.type === 'hackathon' ? {
        enabled: true,
        targetDemoTime: new Date(Date.now() + 20 * 3600 * 1000).toISOString(),
        mvpThresholdPercent: 85,
        demoReadinessPercent: 40,
        deploymentReadinessPercent: 20,
      } : undefined,
      createdAt: new Date().toISOString(),
    };

    this.projects.set(id, newProject);
    this.members.set(id, []);
    this.tasks.set(id, []);
    this.dependencies.set(id, []);
    this.commits.set(id, []);
    this.prs.set(id, []);
    this.ciRuns.set(id, []);
    this.activity.set(id, [{
      id: `act-${Date.now()}`,
      projectId: id,
      type: 'task_status_changed',
      actor: 'System',
      summary: `Project "${newProject.name}" initialized in ${newProject.type} mode`,
      timestamp: new Date().toISOString(),
    }]);

    return newProject;
  }

  getMembers(projectId: string): ProjectMember[] {
    return this.members.get(projectId) || [];
  }

  addMember(projectId: string, memberData: Partial<ProjectMember>): ProjectMember {
    const list = this.getMembers(projectId);
    const newMember: ProjectMember = {
      id: `user-${Date.now().toString(36)}`,
      name: memberData.name || 'New Developer',
      email: memberData.email || 'dev@nexus.dev',
      role: memberData.role || 'Software Engineer',
      avatarUrl: memberData.avatarUrl || '',
      githubHandle: memberData.githubHandle || 'developer',
      assignedTaskIds: [],
      activeTaskCount: 0,
      blockedTaskCount: 0,
      completedTaskCount: 0,
      workloadPercentage: 0,
      workloadStatus: 'Normal',
      primaryFocus: memberData.primaryFocus || 'Full Stack',
    };
    list.push(newMember);
    this.members.set(projectId, list);
    return newMember;
  }

  getTasks(projectId: string): Task[] {
    const tasks = this.tasks.get(projectId) || [];
    const deps = this.getDependencies(projectId);
    const commits = this.commits.get(projectId) || [];
    const prs = this.prs.get(projectId) || [];
    const ciRuns = this.ciRuns.get(projectId) || [];

    // Dynamically reconcile evidence on read
    return tasks.map(t => ({
      ...t,
      evidence: reconcileTaskEvidence(t, deps, tasks, commits, prs, ciRuns),
    }));
  }

  createTask(projectId: string, taskData: Partial<Task>): Task {
    const tasks = this.tasks.get(projectId) || [];
    const newTask: Task = {
      id: `task-${Date.now().toString(36)}`,
      projectId,
      title: taskData.title || 'Untitled Task',
      description: taskData.description || '',
      ownerId: taskData.ownerId || (this.getMembers(projectId)[0]?.id || 'unassigned'),
      priority: taskData.priority || 'MEDIUM',
      status: taskData.status || 'TODO',
      deadline: taskData.deadline,
      dependencies: taskData.dependencies || [],
      acceptanceCriteria: taskData.acceptanceCriteria || [],
      linkedBranch: taskData.linkedBranch,
      linkedPrNumber: taskData.linkedPrNumber,
      tags: taskData.tags || [],
      isMvp: taskData.isMvp ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    tasks.push(newTask);
    this.tasks.set(projectId, tasks);

    // Add activity
    this.recordActivity(projectId, {
      type: 'task_status_changed',
      actor: 'User',
      summary: `Created task "${newTask.title}" [${newTask.priority}]`,
      taskId: newTask.id,
    });

    return newTask;
  }

  updateTask(projectId: string, taskId: string, updates: Partial<Task>): Task | undefined {
    const tasks = this.tasks.get(projectId) || [];
    const index = tasks.findIndex(t => t.id === taskId);
    if (index === -1) return undefined;

    const oldTask = tasks[index];
    const updatedTask: Task = {
      ...oldTask,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    tasks[index] = updatedTask;
    this.tasks.set(projectId, tasks);

    if (updates.status && updates.status !== oldTask.status) {
      this.recordActivity(projectId, {
        type: 'task_status_changed',
        actor: 'Developer',
        summary: `Changed "${updatedTask.title}" status from ${oldTask.status} to ${updates.status}`,
        taskId: updatedTask.id,
      });
    }

    return updatedTask;
  }

  getDependencies(projectId: string): TaskDependency[] {
    return this.dependencies.get(projectId) || [];
  }

  addDependency(projectId: string, taskId: string, dependsOnId: string): TaskDependency {
    const deps = this.getDependencies(projectId);
    const newDep: TaskDependency = {
      id: `dep-${Date.now().toString(36)}`,
      projectId,
      taskId,
      dependsOnId,
      isBlocking: true,
    };
    deps.push(newDep);
    this.dependencies.set(projectId, deps);
    return newDep;
  }

  removeDependency(projectId: string, depId: string): boolean {
    const deps = this.getDependencies(projectId);
    const filtered = deps.filter(d => d.id !== depId);
    this.dependencies.set(projectId, filtered);
    return filtered.length !== deps.length;
  }

  getActivity(projectId: string): ActivityEvent[] {
    return this.activity.get(projectId) || [];
  }

  recordActivity(projectId: string, event: Omit<ActivityEvent, 'id' | 'projectId' | 'timestamp'>): ActivityEvent {
    const events = this.activity.get(projectId) || [];
    const newEvent: ActivityEvent = {
      ...event,
      id: `act-${Date.now()}`,
      projectId,
      timestamp: new Date().toISOString(),
    };
    events.unshift(newEvent); // newer first
    this.activity.set(projectId, events);
    return newEvent;
  }

  getGitHubPulse(projectId: string) {
    const project = this.getProject(projectId);
    const commits = this.commits.get(projectId) || [];
    const prs = this.prs.get(projectId) || [];
    const ciRuns = this.ciRuns.get(projectId) || [];
    return {
      repository: project?.repository,
      commits,
      prs,
      ciRuns,
    };
  }

  // Simulate incoming GitHub events (push, CI run, PR update)
  simulateGitHubEvent(projectId: string, type: 'push' | 'ci_run' | 'pr_open' | 'ci_fix') {
    const project = this.getProject(projectId);
    if (!project) return null;

    if (type === 'push') {
      const sha = Math.random().toString(16).substring(2, 9);
      const commit: GitHubCommit = {
        sha,
        message: 'fix(auth): refine cookie samesite attributes and token handling',
        author: 'Siva B.',
        branch: 'feature/auth-api',
        timestamp: new Date().toISOString(),
      };
      const commits = this.commits.get(projectId) || [];
      commits.unshift(commit);
      this.commits.set(projectId, commits);

      this.recordActivity(projectId, {
        type: 'commit',
        actor: 'Siva B.',
        summary: `pushed commit ${sha} "${commit.message}" to feature/auth-api`,
        taskId: 'task-auth-api',
      });
      return commit;
    }

    if (type === 'ci_fix') {
      // Simulate CI passing on auth API!
      const ciRun: CIRun = {
        id: `ci-run-${Date.now()}`,
        branch: 'feature/auth-api',
        commitSha: 'a482fb1',
        workflowName: 'Test & Lint Suite',
        status: 'success',
        totalTests: 8,
        passedTests: 8,
        failedTests: 0,
        durationSeconds: 110,
        timestamp: new Date().toISOString(),
      };
      const ciRuns = this.ciRuns.get(projectId) || [];
      ciRuns.unshift(ciRun);
      this.ciRuns.set(projectId, ciRuns);

      // Update PR #42 status
      const prs = this.prs.get(projectId) || [];
      const pr42 = prs.find(p => p.number === 42);
      if (pr42) {
        pr42.ciStatus = 'passing';
        pr42.reviewStatus = 'approved';
      }

      this.recordActivity(projectId, {
        type: 'ci_passed',
        actor: 'GitHub Actions',
        summary: 'CI Test & Lint Suite passed on feature/auth-api (8/8 tests passed). Unblocking downstream integration!',
        taskId: 'task-auth-api',
      });
      return ciRun;
    }

    if (type === 'pr_open') {
      const prNumber = Math.floor(Math.random() * 50) + 45;
      const pr: GitHubPR = {
        number: prNumber,
        title: 'feat: add real-time streaming notifications for project blockers',
        branch: 'feature/live-notifications',
        baseBranch: 'main',
        author: 'marcus-v',
        status: 'open',
        reviewCount: 1,
        reviewStatus: 'pending',
        ciStatus: 'passing',
        updatedAt: new Date().toISOString(),
        linkedTaskIds: ['task-event-bus'],
      };
      const prs = this.prs.get(projectId) || [];
      prs.unshift(pr);
      this.prs.set(projectId, prs);

      this.recordActivity(projectId, {
        type: 'pr_opened',
        actor: 'Marcus Vance',
        summary: `opened PR #${prNumber} "${pr.title}"`,
      });
      return pr;
    }

    return null;
  }

  // Get full consolidated Project State for Intelligence / AI / MCP
  getProjectState(projectId: string) {
    const project = this.getProject(projectId);
    if (!project) return null;

    const tasks = this.getTasks(projectId);
    const members = this.getMembers(projectId);
    const dependencies = this.getDependencies(projectId);
    const commits = this.commits.get(projectId) || [];
    const prs = this.prs.get(projectId) || [];
    const ciRuns = this.ciRuns.get(projectId) || [];
    const activity = this.getActivity(projectId);

    const trajectory = computeDeadlineTrajectory(project, tasks);
    const health = computeProjectHealth(tasks, ciRuns, dependencies, trajectory);
    const risks = computeRisks(tasks, ciRuns, members, trajectory);

    return {
      project,
      members,
      tasks,
      dependencies,
      github: {
        commits: commits.slice(0, 15),
        prs,
        ciRuns: ciRuns.slice(0, 10),
      },
      activity: activity.slice(0, 20),
      trajectory,
      health,
      risks,
    };
  }
}

export const store = new DataStore();
