
import React, { useState } from 'react';
import { 
  Code2, 
  Play, 
  CheckCircle2, 
  AlertCircle, 
  Zap, 
  Terminal, 
  Download,
  Copy,
  Layout,
  Loader2,
  Trash2,
  Check,
  Globe
} from 'lucide-react';
import { SupportedLanguage, CodeReviewResult } from './types';
import { reviewCode } from './services/geminiService';

const App: React.FC = () => {
  const [code, setCode] = useState<string>('');
  const [language, setLanguage] = useState<SupportedLanguage>('python');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<CodeReviewResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleReview = async () => {
    if (!code.trim()) {
      setError("Please paste some code first.");
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      const reviewResult = await reviewCode(language, code);
      setResult(reviewResult);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during review.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result) return;
    const content = `
*****************************************
    CODEREFINE AI: INTEGRATED REPORT
*****************************************
Timestamp: ${new Date().toLocaleString()}
Language: ${language.toUpperCase()}
Quality Index: ${result.quality_score}/10

-----------------------------------------
1. CODE ANALYSIS
-----------------------------------------
Issues Detected:
${result.issues.length > 0 ? result.issues.map(i => ` • ${i}`).join('\n') : " No major issues detected."}

Refinement Strategies:
${result.optimizations.map(o => ` • ${o}`).join('\n')}

-----------------------------------------
2. PREDICTED EXECUTION OUTPUT
-----------------------------------------
${result.output_prediction}

-----------------------------------------
3. FINAL OPTIMIZED CODE
-----------------------------------------
${result.optimized_code}

*****************************************
    END OF AUTOMATED REFINEMENT
*****************************************
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `coderefine_${language}_result.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearAll = () => {
    setCode('');
    setResult(null);
    setError(null);
  };

  const languageOptions: { value: SupportedLanguage; label: string }[] = [
    { value: 'python', label: 'Python' },
    { value: 'javascript', label: 'JavaScript' },
    { value: 'typescript', label: 'TypeScript' },
    { value: 'java', label: 'Java' },
    { value: 'cpp', label: 'C++' },
    { value: 'csharp', label: 'C#' },
    { value: 'go', label: 'Go' },
    { value: 'rust', label: 'Rust' },
    { value: 'ruby', label: 'Ruby' },
    { value: 'php', label: 'PHP' },
    { value: 'swift', label: 'Swift' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f19] text-slate-200">
      <header className="bg-[#0f172a]/80 backdrop-blur-md border-b border-slate-800 py-4 px-6 sticky top-0 z-20 shadow-2xl">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20 rotate-3">
              <Layout className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white leading-tight tracking-tight">CodeRefine</h1>
              <p className="text-[9px] text-indigo-400 font-black uppercase tracking-[0.3em]">AI Intelligence Unit</p>
            </div>
          </div>
          <div className="flex gap-3">
             <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                  className="bg-slate-900 text-slate-300 text-xs font-bold rounded-lg border border-slate-800 pl-9 pr-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer hover:border-slate-700 appearance-none"
                >
                  {languageOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
             </div>
            <button 
              onClick={handleReview}
              disabled={isLoading || !code.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-black py-2 px-6 rounded-lg flex items-center gap-2 transition-all shadow-xl shadow-indigo-900/40 active:scale-95 uppercase tracking-widest"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
              Refine Logic
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Input Pane */}
        <section className="flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-2">
              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.6)]"></span>
              Input Workspace
            </h2>
            <button 
              onClick={clearAll}
              className="text-slate-600 hover:text-red-400 transition-colors flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset Buffer
            </button>
          </div>
          <div className="relative flex-1 min-h-[500px] shadow-2xl">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={`// Source code buffer for ${languageOptions.find(l => l.value === language)?.label}...`}
              className="w-full h-full bg-[#0d1117] border border-slate-800/60 rounded-3xl p-8 text-slate-300 code-font text-[13px] leading-relaxed resize-none focus:border-indigo-500/40 focus:ring-4 focus:ring-indigo-500/5 outline-none transition-all placeholder:text-slate-800"
            />
          </div>
          {error && (
            <div className="bg-red-500/5 border border-red-500/20 p-5 rounded-2xl flex items-center gap-3 text-red-400 text-xs font-bold animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}
        </section>

        {/* Intelligence / Output Pane */}
        <section className="flex flex-col gap-5 overflow-hidden">
          <div className="flex justify-between items-center">
            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.6)]"></span>
              Refinement Matrix
            </h2>
            {result && (
              <button 
                onClick={handleDownload}
                className="flex items-center gap-2 text-[9px] font-black text-white hover:bg-indigo-500 transition-all bg-indigo-600/20 border border-indigo-500/40 px-4 py-2 rounded-xl uppercase tracking-widest shadow-xl active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                Download Full Report
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-8 custom-scrollbar pb-10">
            {!result && !isLoading && (
              <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-slate-800/40 rounded-[32px] p-16 text-center bg-slate-900/10 transition-all hover:bg-slate-900/20">
                <div className="bg-slate-800/20 p-10 rounded-full mb-8 border border-slate-800/30">
                   <Terminal className="w-16 h-16 opacity-10 text-indigo-400" />
                </div>
                <h3 className="text-xl font-black text-slate-400 uppercase tracking-tighter">Ready for Intelligence</h3>
                <p className="text-xs max-w-xs mt-4 text-slate-600 leading-relaxed font-bold uppercase tracking-widest opacity-60">Input valid logic to generate a production-ready refactor.</p>
              </div>
            )}

            {isLoading && (
              <div className="h-full flex flex-col items-center justify-center bg-slate-900/20 border border-slate-800/40 rounded-[32px] p-16 text-center">
                <div className="relative mb-10">
                   <div className="absolute inset-0 blur-3xl bg-indigo-600 opacity-30 animate-pulse"></div>
                   <Loader2 className="w-16 h-16 animate-spin text-indigo-500 relative z-10" />
                </div>
                <p className="text-sm font-black text-indigo-400 uppercase tracking-[0.4em] animate-pulse">Synthesizing Fixes...</p>
                <p className="text-[10px] max-w-xs mt-6 text-slate-700 font-mono tracking-tighter uppercase opacity-80">
                  Parsing logic branches • Reallocating structures • Simulating output
                </p>
              </div>
            )}

            {result && (
              <div className="space-y-8 animate-in slide-in-from-bottom-6 duration-700">
                {/* Visual Output Display (Terminal) */}
                <div className="bg-black border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
                  <div className="bg-[#1c1c1c] px-6 py-3 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500/40"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500/40"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/40"></div>
                    </div>
                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Code Execution Prediction</span>
                    <Terminal className="w-3.5 h-3.5 text-slate-700" />
                  </div>
                  <div className="p-8 font-mono text-sm min-h-[140px] bg-black/40">
                    <div className="flex gap-3 mb-4 opacity-40">
                      <span className="text-indigo-500 font-bold">refine@system:~$</span>
                      <span className="text-slate-400">./execute_source --verbose</span>
                    </div>
                    <div className="text-emerald-400 leading-relaxed whitespace-pre-wrap selection:bg-emerald-500/20">
                      {result.output_prediction || "> Process exited with no output."}
                    </div>
                    <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-slate-700 uppercase">
                       <CheckCircle2 className="w-3 h-3" />
                       Prediction Complete
                    </div>
                  </div>
                </div>

                {/* Score & Verdict Card */}
                <div className="grid grid-cols-2 gap-5">
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-[28px] p-6 shadow-inner">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Quality score</span>
                      <span className={`text-[10px] font-black px-2.5 py-1 rounded-lg ${result.quality_score >= 8 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                        {result.quality_score.toFixed(1)}
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden shadow-inner">
                      <div 
                        className={`h-full transition-all duration-1000 ease-out rounded-full ${result.quality_score >= 8 ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]'}`} 
                        style={{ width: `${result.quality_score * 10}%` }}
                      />
                    </div>
                  </div>
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-[28px] p-6 flex flex-col justify-center items-center">
                     <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Refine Status</span>
                     <div className="flex items-center gap-2 text-indigo-400 text-xs font-black uppercase tracking-widest">
                        <CheckCircle2 className="w-4 h-4" />
                        Refactored
                     </div>
                  </div>
                </div>

                {/* Insights (Consolidated) */}
                <div className="bg-slate-900/40 border border-slate-800/50 rounded-3xl overflow-hidden backdrop-blur-sm">
                  <div className="bg-slate-800/10 px-6 py-4 border-b border-slate-800/50 flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Analysis Insights</span>
                    <Zap className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="p-6 grid gap-6">
                    {result.issues.length > 0 && (
                      <div>
                        <p className="text-[9px] font-black text-red-500/70 uppercase mb-3 tracking-[0.2em]">Logic Vulnerabilities</p>
                        <ul className="space-y-3">
                          {result.issues.map((i, idx) => (
                            <li key={idx} className="text-[12px] text-slate-400 flex gap-3 leading-snug">
                              <span className="text-red-500/40 font-black">!</span> {i}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div>
                      <p className="text-[9px] font-black text-indigo-500/70 uppercase mb-3 tracking-[0.2em]">Refinement Path</p>
                      <ul className="space-y-3">
                        {result.optimizations.map((o, idx) => (
                          <li key={idx} className="text-[12px] text-slate-400 flex gap-3 leading-snug">
                            <span className="text-indigo-500/40 font-black">+</span> {o}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Final Optimized Code Display */}
                <div className="bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative">
                  <div className="bg-[#111827] border-b border-slate-800/50 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.8)]"></div>
                      <span className="text-[10px] font-black text-slate-200 uppercase tracking-widest">Optimized Process Flow</span>
                    </div>
                    <button 
                      onClick={() => handleCopyCode(result.optimized_code)}
                      className="p-2 hover:bg-slate-800 rounded-xl transition-all flex items-center gap-2 border border-transparent hover:border-slate-700"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-500" />}
                      <span className="text-[9px] font-black text-slate-500 uppercase">{copied ? 'Copied' : 'Copy Block'}</span>
                    </button>
                  </div>
                  <div className="overflow-x-auto max-h-[600px] custom-scrollbar">
                    <pre className="p-8 code-font text-[13px] text-emerald-300/80 leading-relaxed whitespace-pre selection:bg-indigo-500/20">
                      <code>{result.optimized_code}</code>
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="bg-slate-950/50 border-t border-slate-900 py-8 px-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 opacity-30">
           <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.5em]">System Core v3.5.0-Release</p>
           <div className="flex items-center gap-4">
             <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Encrypted Session</span>
             <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Multi-Language Core Enabled</span>
           </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
