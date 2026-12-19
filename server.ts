import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { store } from './server/store.js';
import { askGeminiProjectManager, generatePruningAnalysis } from './server/gemini.js';
import { MCP_RESOURCES, MCP_TOOLS, handleMcpResource, handleMcpTool } from './server/mcp.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000; // AI Studio requires dev server on port 3000; ignore Cloud Run's outer PORT 8080 (handled by nginx)

app.use(express.json());

// API Routes

// 1. Projects
app.get('/api/projects', (req, res) => {
  const projects = store.getProjects().map(p => {
    const state = store.getProjectState(p.id);
    return {
      ...p,
      health: state?.health,
      trajectory: state?.trajectory,
      tasksCount: state?.tasks.length || 0,
      blockedCount: state?.tasks.filter(t => t.status === 'BLOCKED' || (t.evidence?.upstreamBlockers.length ?? 0) > 0).length || 0,
      teamSize: state?.members.length || 0,
      lastActivity: state?.activity[0]?.timestamp || p.createdAt,
    };
  });
  res.json({ projects });
});

app.post('/api/projects', (req, res) => {
  const newProject = store.createProject(req.body);
  res.status(201).json({ project: newProject });
});

app.get('/api/projects/:id', (req, res) => {
  const project = store.getProject(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  res.json({ project });
});

app.get('/api/projects/:id/state', (req, res) => {
  const state = store.getProjectState(req.params.id);
  if (!state) return res.status(404).json({ error: 'Project not found' });
  res.json({ state });
});

// 2. Tasks
app.get('/api/projects/:id/tasks', (req, res) => {
  const tasks = store.getTasks(req.params.id);
  res.json({ tasks });
});

app.post('/api/projects/:id/tasks', (req, res) => {
  const task = store.createTask(req.params.id, req.body);
  res.status(201).json({ task });
});

app.patch('/api/projects/:id/tasks/:taskId', (req, res) => {
  const task = store.updateTask(req.params.id, req.params.taskId, req.body);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json({ task });
});

// 3. Team
app.get('/api/projects/:id/team', (req, res) => {
  const members = store.getMembers(req.params.id);
  res.json({ members });
});

app.post('/api/projects/:id/team', (req, res) => {
  const member = store.addMember(req.params.id, req.body);
  res.status(201).json({ member });
});

// 4. Dependencies
app.get('/api/projects/:id/dependencies', (req, res) => {
  const dependencies = store.getDependencies(req.params.id);
  const tasks = store.getTasks(req.params.id);
  res.json({ dependencies, tasks });
});

app.post('/api/projects/:id/dependencies', (req, res) => {
  const { taskId, dependsOnId } = req.body;
  if (!taskId || !dependsOnId) return res.status(400).json({ error: 'Missing taskId or dependsOnId' });
  const dep = store.addDependency(req.params.id, taskId, dependsOnId);
  res.status(201).json({ dependency: dep });
});

app.delete('/api/projects/:id/dependencies/:depId', (req, res) => {
  const ok = store.removeDependency(req.params.id, req.params.depId);
  res.json({ success: ok });
});

// 5. Activity
app.get('/api/projects/:id/activity', (req, res) => {
  const activity = store.getActivity(req.params.id);
  res.json({ activity });
});

// 6. GitHub Pulse & Simulation
app.get('/api/projects/:id/github', (req, res) => {
  const pulse = store.getGitHubPulse(req.params.id);
  res.json({ pulse });
});

app.post('/api/projects/:id/github/simulate', (req, res) => {
  const { type } = req.body; // 'push' | 'ci_fix' | 'pr_open'
  const result = store.simulateGitHubEvent(req.params.id, type || 'push');
  if (!result) return res.status(400).json({ error: 'Simulation failed' });
  res.json({ success: true, result });
});

app.post('/api/webhooks/github', (req, res) => {
  // Idempotent webhook receiver
  const event = req.headers['x-github-event'] || 'push';
  const delivery = req.headers['x-github-delivery'] || `delivery-${Date.now()}`;
  console.log(`Received GitHub webhook: ${event} (${delivery})`);

  // Default to primary project for testing
  const projectId = 'proj-nexus-hackathon';
  store.recordActivity(projectId, {
    type: 'commit',
    actor: req.body?.sender?.login || 'github-actor',
    summary: `Processed webhook event: ${event}`,
    metadata: { delivery, action: req.body?.action },
  });

  res.json({ status: 'ok', delivery });
});

// 7. AI Project Manager Endpoints
app.post('/api/ai/analyze', async (req, res) => {
  const { projectId } = req.body;
  const state = store.getProjectState(projectId || 'proj-nexus-hackathon');
  if (!state) return res.status(404).json({ error: 'Project not found' });

  const contextStr = JSON.stringify({
    projectName: state.project.name,
    projectType: state.project.type,
    deadline: state.trajectory.deadline,
    hoursRemaining: state.trajectory.hoursRemaining,
    estimatedWorkHours: state.trajectory.estimatedHoursRemaining,
    bufferHours: state.trajectory.bufferHours,
    healthScore: state.health.overallScore,
    healthStatus: state.health.status,
    activeBlockers: state.tasks.filter(t => t.status === 'BLOCKED' || (t.evidence?.upstreamBlockers.length ?? 0) > 0).map(t => ({
      title: t.title,
      owner: t.ownerId,
      upstreamPrereqs: t.evidence?.upstreamBlockers,
      ciStatus: t.evidence?.ciStatus,
    })),
    failingCiRuns: state.github.ciRuns.filter(r => r.status === 'failure').map(r => ({
      branch: r.branch,
      failedTests: r.failedTests,
    })),
    inconsistencies: state.tasks.filter(t => (t.evidence?.inconsistencies.length ?? 0) > 0).map(t => ({
      task: t.title,
      inconsistencies: t.evidence?.inconsistencies,
    })),
    teamWorkloads: state.members.map(m => ({
      name: m.name,
      activeTasks: m.activeTaskCount,
      workloadPct: m.workloadPercentage,
      status: m.workloadStatus,
    })),
  }, null, 2);

  const prompt = req.body.prompt || 'Provide a comprehensive mission-control project analysis: are we on track, what is blocking execution, and what should the team do next?';
  const response = await askGeminiProjectManager(prompt, contextStr);
  res.json({ analysis: response });
});

app.post('/api/ai/chat', async (req, res) => {
  const { projectId, message } = req.body;
  const state = store.getProjectState(projectId || 'proj-nexus-hackathon');
  if (!state) return res.status(404).json({ error: 'Project not found' });

  const contextStr = JSON.stringify({
    project: state.project.name,
    deadlineTrajectory: state.trajectory,
    healthBreakdown: state.health,
    risks: state.risks.slice(0, 5),
    topBlockedTasks: state.tasks.filter(t => t.status === 'BLOCKED').map(t => ({ title: t.title, blockers: t.evidence?.upstreamBlockers })),
    openPrs: state.github.prs.map(p => ({ number: p.number, title: p.title, ci: p.ciStatus, status: p.status })),
  });

  const reply = await askGeminiProjectManager(message, contextStr);
  res.json({ reply });
});

app.post('/api/ai/cut-recommendations', async (req, res) => {
  const { projectId } = req.body;
  const state = store.getProjectState(projectId || 'proj-nexus-hackathon');
  if (!state) return res.status(404).json({ error: 'Project not found' });

  const contextStr = JSON.stringify({
    project: state.project.name,
    deadlineRemainingHours: state.trajectory.hoursRemaining,
    bufferHours: state.trajectory.bufferHours,
    isAtRisk: state.trajectory.isAtRisk,
    tasks: state.tasks.map(t => ({
      id: t.id,
      title: t.title,
      priority: t.priority,
      status: t.status,
      isMvp: t.isMvp,
      progress: t.evidence?.deterministicProgress,
      tags: t.tags,
    })),
  });

  const cuts = await generatePruningAnalysis(contextStr);
  res.json({ recommendations: cuts });
});

// 8. Model Context Protocol (MCP) Endpoints
app.get('/api/mcp/resources', (req, res) => {
  const uri = req.query.uri as string;
  const projectId = (req.query.projectId as string) || 'proj-nexus-hackathon';

  if (uri) {
    const data = handleMcpResource(uri, projectId);
    return res.json(data);
  }

  res.json({
    resources: MCP_RESOURCES,
    supportedTools: MCP_TOOLS,
  });
});

app.post('/api/mcp/tools', (req, res) => {
  const { toolName, arguments: toolArgs } = req.body;
  if (!toolName) return res.status(400).json({ error: 'Missing toolName' });
  const result = handleMcpTool(toolName, toolArgs || {});
  res.json({ result });
});

// 9. Reset / Seed Demo State
app.post('/api/seed', (req, res) => {
  store.seed();
  res.json({ success: true, message: 'Database state reset to realistic demo baseline' });
});

// Mount Vite or serve static files
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    // Fallback HTML handler for SPA routes in dev
    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith('/api')) {
        return next();
      }
      try {
        const fs = await import('fs');
        let template = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NEXUS Mission Control Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
