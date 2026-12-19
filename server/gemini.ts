import { GoogleGenAI } from '@google/genai';

// Initialize the server-side Gemini client
const apiKey = process.env.GEMINI_API_KEY || '';

export const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export async function askGeminiProjectManager(prompt: string, projectContext: string): Promise<string> {
  if (!apiKey) {
    return 'Gemini API Key is not configured on the server. Please attach GEMINI_API_KEY in the environment.';
  }

  const systemInstruction = `
You are the NEXUS AI Engineering Project Intelligence Engine.
You represent the state of an engineering software team by reconciling planned tasks with real GitHub activity (commits, branches, PRs, CI test failures, and dependencies).

CRITICAL OPERATIONAL RULES:
1. Always ground your claims strictly in the provided project context facts.
2. Clearly distinguish between:
   - [FACT]: Observed directly from Git, CI, PRs, or tasks (e.g., "PR #42 is open, 3/8 tests failing").
   - [INFERENCE]: Calculated deterministically (e.g., "Frontend integration is blocked because Auth API PR has not merged").
   - [AI RECOMMENDATION]: Strategic recommendation or risk assessment (e.g., "Cut OAuth integration to preserve 2.5 hours of buffer for demo testing").
3. NEVER fabricate commit SHAs, test counts, or PR numbers. If data is absent, state that it is unobserved.
4. Tone: Technical, calm, precise, senior engineering lead style (Linear / Vercel engineering flavor). No fluff or generic motivational speech.
5. Provide actionable next steps with execution order.
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `PROJECT CONTEXT:\n${projectContext}\n\nUSER QUESTION/DIRECTIVE:\n${prompt}`,
      config: {
        systemInstruction,
        temperature: 0.3,
      },
    });

    return response.text || 'Unable to generate response from Project Intelligence.';
  } catch (error: any) {
    console.error('Error querying Gemini API:', error);
    return `AI Analysis temporary failure: ${error?.message || 'Unknown error'}`;
  }
}

export async function generatePruningAnalysis(projectContext: string): Promise<string> {
  if (!apiKey) {
    return 'Gemini API Key not set.';
  }

  const prompt = `
Given the project deadline, current task progress, and blockers, perform a strict "WHAT SHOULD WE CUT?" analysis for a high-stakes Hackathon or sprint delivery.
Categorize features decisively into:
1. KEEP (Critical core flow, MVP foundation, demo-critical features)
2. CUT (Non-essential polish, tertiary auth providers, dark mode, excessive analytics, administrative tooling)

For each item, specify:
- Task name
- Status
- Verdict (KEEP / CUT)
- Justification based on evidence and dependencies
- Estimated time saved if cut

Format with clear headers and bullet points. Be ruthless about MVP demo readiness.
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `PROJECT CONTEXT:\n${projectContext}\n\nREQUEST:\n${prompt}`,
      config: {
        systemInstruction: 'You are an elite Hackathon technical mentor and principal architect who ruthlessly trims scope to guarantee a functioning, bulletproof live demo.',
        temperature: 0.2,
      },
    });
    return response.text || 'No pruning recommendations generated.';
  } catch (error: any) {
    console.error('Error generating pruning analysis:', error);
    return `Failed to analyze scope cuts: ${error?.message}`;
  }
}
