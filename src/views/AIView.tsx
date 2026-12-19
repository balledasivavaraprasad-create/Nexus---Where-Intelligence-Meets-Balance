import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Send, Sparkles, Cpu } from 'lucide-react';
import { Project } from '../types';
import { MaskedHeadlineReveal, APPLE_EASE } from '../components/MotionPrimitives';

interface AIViewProps {
  project: Project;
}

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

const SUGGESTED_QUESTIONS = [
  'Are we on track to hit the deadline?',
  'What is actively blocking execution?',
  'What should the team work on next?',
  'Who is carrying high cognitive load?',
  'What should we cut to guarantee our demo?',
  'What needs to be complete before deployment?',
];

export const AIView: React.FC<AIViewProps> = ({ project }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-initial',
      sender: 'ai',
      text: `NEXUS AI Project Lead initialized for "${project.name}".
I continuously reconcile your project tasks with real GitHub pull requests, CI runs, and commit logs.

Key status observed:
· [FACT]: PR #42 is open with 3 failing integration tests on branch feature/auth-api.
· [INFERENCE]: Frontend Auth Integration is blocked, putting demo rehearsal on the critical path.
· [AI RECOMMENDATION]: Prioritize the JWT expiration assertion fix before starting new feature branches.

Ask anything about team velocity, blockers, scope pruning, or deployment readiness.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          message: textToSend.trim(),
        }),
      });

      const data = await response.json();
      const aiReply: Message = {
        id: `msg-ai-${Date.now()}`,
        sender: 'ai',
        text: data.reply || 'No response generated.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiReply]);
    } catch (err: any) {
      const errorMsg: Message = {
        id: `msg-err-${Date.now()}`,
        sender: 'ai',
        text: `Error connecting to AI Project Lead: ${err.message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleComprehensiveAnalysis = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: project.id }),
      });
      const data = await res.json();
      const aiReply: Message = {
        id: `msg-ai-${Date.now()}`,
        sender: 'ai',
        text: data.analysis,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiReply]);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="px-6 lg:px-10 py-8 max-w-5xl mx-auto flex flex-col h-[calc(100vh-4rem)] gap-5">
      {/* Header */}
      <MaskedHeadlineReveal className="shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#111111]/[0.08]">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 text-xs font-mono text-[#6B6760]">
              <span className="text-[#111111] font-semibold">Gemini 3.8 Flash</span>
              <span aria-hidden="true">·</span>
              <span>Grounded in live DAG & GitHub telemetry</span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#111111]">
              AI Project Lead
            </h1>
          </div>

          <button
            onClick={handleComprehensiveAnalysis}
            disabled={isLoading}
            className="btn-obsidian flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-50 self-start sm:self-end shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Run Full Audit</span>
          </button>
        </div>
      </MaskedHeadlineReveal>

      {/* Suggested Query Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0">
        {SUGGESTED_QUESTIONS.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            disabled={isLoading}
            className="px-3.5 py-1.5 rounded-full bg-white hover:bg-[#111111] text-[#2B2A28] hover:text-[#FAF9F6] border border-[#111111]/[0.1] text-xs font-medium transition whitespace-nowrap cursor-pointer shrink-0 disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages Transcript */}
      <div className="flex-1 overflow-y-auto space-y-5 p-6 editorial-surface rounded-3xl">
        {messages.map((m) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, ease: APPLE_EASE }}
            className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-center gap-2 text-[11px] font-mono text-[#7C7870] mb-1.5 px-1 tabular-nums">
              <span className={m.sender === 'ai' ? 'text-[#111111] font-semibold' : 'text-[#6B6760]'}>
                {m.sender === 'user' ? 'You' : 'NEXUS Lead'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{m.timestamp}</span>
            </div>

            <div
              className={`px-5 py-4 rounded-2xl text-[13px] leading-relaxed max-w-3xl whitespace-pre-wrap ${
                m.sender === 'user'
                  ? 'bg-[#111111] text-[#FAF9F6] font-medium'
                  : 'bg-[#F5F3EE] border border-[#111111]/[0.07] text-[#1D1C1A] font-mono text-xs'
              }`}
            >
              {m.text}
            </div>
          </motion.div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2.5 text-xs font-mono text-[#57544E] px-2 py-1">
            <Cpu className="w-4 h-4 animate-spin text-[#111111]" />
            <span>Reconciling engineering signals and synthesizing recommendation...</span>
          </div>
        )}
        <div ref={scrollEndRef} />
      </div>

      {/* Prompt Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputPrompt);
        }}
        className="flex items-center gap-3 shrink-0"
      >
        <input
          type="text"
          placeholder="Ask AI Project Lead (e.g. 'What is the fastest path to unblock the demo?')..."
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          disabled={isLoading}
          className="flex-1 bg-white border border-[#111111]/[0.12] focus:border-[#111111] rounded-full px-5 py-3 text-sm text-[#111111] placeholder-[#9B968D] focus:outline-none transition shadow-[0_2px_8px_-4px_rgba(17,17,17,0.08)]"
        />
        <button
          type="submit"
          disabled={isLoading || !inputPrompt.trim()}
          className="btn-obsidian px-5 py-3 rounded-full cursor-pointer disabled:opacity-40 flex items-center gap-2 text-xs font-semibold shrink-0"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
};
