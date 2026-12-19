import React, { useState, useEffect } from 'react';
import { Terminal, Play, ArrowRight, Database } from 'lucide-react';
import { Project, MCPResource, MCPTool } from '../types';
import { EditorialReveal, MaskedHeadlineReveal } from '../components/MotionPrimitives';

interface MCPViewProps {
  project: Project;
}

export const MCPView: React.FC<MCPViewProps> = ({ project }) => {
  const [resources, setResources] = useState<MCPResource[]>([]);
  const [tools, setTools] = useState<MCPTool[]>([]);
  const [selectedUri, setSelectedUri] = useState<string>('project://current');
  const [resourceOutput, setResourceOutput] = useState<string | null>(null);
  const [selectedTool, setSelectedTool] = useState<string>('get_project_health');
  const [toolArgs, setToolArgs] = useState<string>('{}');
  const [toolOutput, setToolOutput] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/mcp/resources')
      .then((res) => res.json())
      .then((data) => {
        setResources(data.resources || []);
        setTools(data.supportedTools || []);
      })
      .catch((err) => console.error(err));
  }, []);

  const handleReadResource = async (uri: string) => {
    setSelectedUri(uri);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/mcp/resources?uri=${encodeURIComponent(uri)}&projectId=${project.id}`
      );
      const data = await res.json();
      setResourceOutput(JSON.stringify(data, null, 2));
    } catch (err: any) {
      setResourceOutput(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteTool = async () => {
    setLoading(true);
    try {
      let parsed = {};
      try {
        parsed = JSON.parse(toolArgs);
      } catch {
        parsed = {};
      }

      const res = await fetch('/api/mcp/tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolName: selectedTool,
          arguments: { ...parsed, projectId: project.id },
        }),
      });
      const data = await res.json();
      setToolOutput(JSON.stringify(data, null, 2));
    } catch (err: any) {
      setToolOutput(`Execution failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-6 lg:px-10 py-10 max-w-7xl mx-auto space-y-10">
      {/* Header */}
      <MaskedHeadlineReveal>
        <div className="pb-8 border-b border-[#111111]/[0.08] space-y-2.5 max-w-3xl">
          <div className="flex items-center gap-2.5 text-xs font-mono text-[#6B6760]">
            <span className="text-[#111111] font-semibold">Model Context Protocol</span>
            <span aria-hidden="true">·</span>
            <span>
              {resources.length} resources · {tools.length} tools
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
            MCP Intelligence Server
          </h1>
          <p className="text-sm text-[#57544E] leading-relaxed">
            Exposing normalized project intelligence URIs and deterministic mutation tools to external coding agents and IDE workflows.
          </p>
        </div>
      </MaskedHeadlineReveal>

      {/* Dual Pane: Resources vs Tool Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Resources */}
        <EditorialReveal delay={0.04} y={16}>
          <div className="editorial-surface rounded-3xl p-6 space-y-5 h-full flex flex-col">
            <div className="flex items-center gap-2.5">
              <Database className="w-4 h-4 text-[#111111]" />
              <h2 className="font-display text-lg font-semibold text-[#111111]">
                Exposed Resources
              </h2>
            </div>

            <div className="space-y-1.5">
              {resources.map((r) => {
                const isSelected = selectedUri === r.uri;
                return (
                  <button
                    key={r.uri}
                    onClick={() => handleReadResource(r.uri)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-[#111111] border-[#111111] text-[#FAF9F6]'
                        : 'bg-[#FAF9F6] border-[#111111]/[0.08] text-[#111111] hover:border-[#111111]/[0.24]'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-semibold block truncate">{r.uri}</span>
                      <span
                        className={`text-[11px] block truncate ${
                          isSelected ? 'text-[#A39F97]' : 'text-[#6B6760]'
                        }`}
                      >
                        {r.name}
                      </span>
                    </div>
                    <ArrowRight
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? 'text-[#FAF9F6]' : 'text-[#9B968D]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 pt-2 flex-1 flex flex-col">
              <span className="text-[11px] font-mono text-[#6B6760]">
                Payload · {selectedUri}
              </span>
              <pre className="p-4 bg-[#111111] rounded-2xl text-[11px] text-[#E7E4DC] font-mono h-60 overflow-auto leading-relaxed">
                {resourceOutput || 'Select a resource URI above to inspect its live JSON payload.'}
              </pre>
            </div>
          </div>
        </EditorialReveal>

        {/* Right: Tool Execution Sandbox */}
        <EditorialReveal delay={0.08} y={16}>
          <div className="editorial-surface rounded-3xl p-6 space-y-5 h-full flex flex-col">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Terminal className="w-4 h-4 text-[#111111]" />
                <h2 className="font-display text-lg font-semibold text-[#111111]">
                  Tool Execution Sandbox
                </h2>
              </div>
              <button
                onClick={handleExecuteTool}
                disabled={loading}
                className="btn-obsidian flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Execute</span>
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-mono text-[#6B6760] mb-1.5">
                  Select Tool
                </label>
                <select
                  value={selectedTool}
                  onChange={(e) => setSelectedTool(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#111111]/[0.12] focus:border-[#111111] rounded-xl px-3.5 py-2.5 text-[#111111] font-mono focus:outline-none transition"
                >
                  {tools.map((t) => (
                    <option key={t.name} value={t.name} className="bg-white">
                      {t.name}() — {t.description}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-[#6B6760] mb-1.5">
                  JSON Arguments (Optional)
                </label>
                <textarea
                  rows={3}
                  value={toolArgs}
                  onChange={(e) => setToolArgs(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#111111]/[0.12] focus:border-[#111111] rounded-xl px-3.5 py-2.5 text-[#111111] font-mono text-xs focus:outline-none transition"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2 flex-1 flex flex-col">
              <span className="text-[11px] font-mono text-[#6B6760]">Invocation Output</span>
              <pre className="p-4 bg-[#111111] rounded-2xl text-[11px] text-emerald-300 font-mono h-60 overflow-auto leading-relaxed">
                {toolOutput || 'Click "Execute" to invoke the selected tool through the MCP dispatcher.'}
              </pre>
            </div>
          </div>
        </EditorialReveal>
      </div>
    </div>
  );
};
