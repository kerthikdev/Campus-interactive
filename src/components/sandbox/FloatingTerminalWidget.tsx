import '../learning/learningWorkspace.css';
import {learningColumns,type LearningPane} from '../../lib/learningChatGPT';
import React, { useState, useEffect } from 'react';
import {
  Terminal, X, Maximize2, Minimize2, ChevronUp, ChevronDown,
  Copy, Check
} from 'lucide-react';
const UbuntuTerminal=React.lazy(()=>import('./UbuntuTerminal').then(module=>({default:module.UbuntuTerminal})));
import { readerTerminalLayout } from '../../lib/learningWorkspace';

export function FloatingTerminalWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeCommand, setActiveCommand] = useState<string>('');
  const [isReaderActive, setIsReaderActive] = useState(false);
  const [isFullPage, setIsFullPage] = useState(false);
  const [assistantOpen,setAssistantOpen]=useState(false),[mobilePane,setMobilePane]=useState<LearningPane>('content');
  const [copied, setCopied] = useState(false);
  const closeTerminal = React.useCallback(() => {
    setIsOpen(false); setIsFullPage(false); setIsMinimized(false);
  }, []);

  const handleCopy = () => {
    const selected = window.getSelection()?.toString();
    if (selected && selected.trim().length > 0) {
      navigator.clipboard.writeText(selected);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return;
    }
    // Copy the terminal content
    const terminalEl = document.querySelector('.select-text');
    if (terminalEl) {
      const text = (terminalEl as HTMLElement).innerText || '';
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Broadcast terminal open/closed status so reader can expand to full page when terminal is closed
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('learnhub:terminal-status', {
        detail: { isOpen: isOpen && !isMinimized }
      })
    );
  }, [isOpen, isMinimized]);

  useEffect(() => {
    // Listen for custom "Run in Terminal" events dispatched from code blocks
    const handleRunTerminalEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ command: string }>;
      if (customEvent.detail?.command) {
        setIsOpen(true);
        setIsMinimized(false);
        setActiveCommand(customEvent.detail.command);
      }
    };

    const handleSplitReaderEvent = (e: Event) => {
      const layout = readerTerminalLayout(Boolean((e as CustomEvent).detail?.active));
      setIsReaderActive(layout.isReaderActive);
        setIsOpen(layout.isOpen); setIsMinimized(layout.isMinimized); setIsFullPage(layout.isFullPage);
    };
    const workspaceLayout=(event:Event)=>{const value=(event as CustomEvent).detail;setAssistantOpen(Boolean(value?.assistantOpen));setMobilePane(['content','terminal','chatgpt'].includes(value?.mobilePane)?value.mobilePane:'content');};
    window.addEventListener('learnhub:workspace-layout',workspaceLayout);
    const openPractice = () => { setIsOpen(true); setIsMinimized(false); setIsFullPage(false); };
    const closePractice = () => { setIsOpen(false); setIsMinimized(false); setIsFullPage(false); };
    window.addEventListener('learnhub:open-practice', openPractice);
    window.addEventListener('learnhub:close-practice', closePractice);
    window.addEventListener('learnhub:run-terminal', handleRunTerminalEvent);
    window.addEventListener('learnhub:split-reader', handleSplitReaderEvent);
    return () => {
      window.removeEventListener('learnhub:workspace-layout',workspaceLayout);
      window.removeEventListener('learnhub:open-practice', openPractice);
      window.removeEventListener('learnhub:close-practice', closePractice);
      window.removeEventListener('learnhub:run-terminal', handleRunTerminalEvent);
      window.removeEventListener('learnhub:split-reader', handleSplitReaderEvent);
    };
  }, []);

  // Determine active view mode
  const isSplit40 = isReaderActive && !isMinimized;
  const isExpandedFull = !isReaderActive && isFullPage && !isMinimized;
  const isTallView = isSplit40 || isExpandedFull;

  return (
    <>
      {!isOpen && !isReaderActive && (
        <div className="fixed bottom-4 right-3 sm:bottom-5 sm:right-5 z-40">
          <button
            type="button"
            onClick={() => {
              setIsOpen(true);
              setIsMinimized(false);
              setIsFullPage(false);
            }}
            className="group flex items-center gap-2 sm:gap-2.5 px-3.5 sm:px-4 min-h-11 py-2 sm:py-2.5 rounded-xl bg-primary-800 text-white text-sm font-medium shadow-md border border-primary-700  transition-all"
            title="Launch Ubuntu 24.04 LTS Cloud Sandbox Terminal"
          >
            <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Terminal className="w-3.5 h-3.5" />
            </div>
            <span>Ubuntu Sandbox</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 " />
          </button>
        </div>
      )}

      <div
        data-learning-terminal="true"
        style={{'--learning-terminal-share':learningColumns(isOpen,assistantOpen)[1],'--learning-content-share':learningColumns(isOpen,assistantOpen)[0]} as React.CSSProperties}
        className={
          !isOpen
            ? 'hidden'
            : `z-[60] transition-all duration-300 shadow-2xl ${
                isMinimized
                  ? 'fixed bottom-3 right-3 w-[calc(100vw-1.5rem)] max-w-xs sm:w-72 h-10'
                  : isSplit40
                  ? `fixed learning-terminal-pane ${assistantOpen?'learning-layout-three':'learning-layout-two'} learning-mobile-${mobilePane}`
                  : isExpandedFull
                  ? 'fixed inset-2 sm:inset-3 w-auto h-auto max-w-none max-h-none'
                  : 'fixed bottom-2 left-2 right-2 sm:left-auto sm:bottom-4 sm:right-4 sm:w-[680px] md:w-[780px] lg:w-[840px] max-w-[850px] h-[60dvh] sm:h-auto max-h-[65dvh] sm:max-h-[380px]'
              }`
        }
      >
      <div
        className={`overflow-hidden border border-gray-700 bg-[#080c14] shadow-2xl flex flex-col ${
          isTallView
            ? 'h-full max-h-none rounded-2xl sm:rounded-3xl'
            : 'h-full sm:h-auto max-h-[65dvh] sm:max-h-[380px] rounded-2xl'
        }`}
      >
        {/* Terminal Window Titlebar */}
        <div data-terminal-toolbar className="flex items-center justify-between gap-2 px-3 sm:px-3.5 py-2 sm:py-2.5 bg-[#101622] border-b border-gray-800 text-gray-300 select-none flex-shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="hidden sm:inline-block w-2.5 h-2.5 rounded-full bg-[#ff5f56] shadow-xs flex-shrink-0" />
            <span className="hidden sm:inline-block w-2.5 h-2.5 rounded-full bg-[#ffbd2e] shadow-xs flex-shrink-0" />
            <span className="hidden sm:inline-block w-2.5 h-2.5 rounded-full bg-[#27c93f] shadow-xs flex-shrink-0" />
            <div className="sm:ml-2 flex items-center gap-1.5 sm:gap-2 font-mono text-[11px] font-bold text-gray-200 min-w-0">
              <Terminal className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span className="truncate">Ubuntu 24.04 LTS Machine</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400  flex-shrink-0" />
              {isSplit40 && (
                <span className="hidden sm:inline-block text-[10px] bg-emerald-950/80 text-emerald-300 border border-emerald-800/50 px-2 py-0.5 rounded-md font-semibold">
                  Practice workspace
                </span>
              )}
              {isExpandedFull && (
                <span className="hidden sm:inline-block text-[10px] bg-cyan-950/80 text-cyan-300 border border-cyan-800/50 px-2 py-0.5 rounded-md font-semibold">
                  Full Page Terminal
                </span>
              )}
            </div>
          </div>

          <div data-terminal-actions className="flex items-center gap-1">
            {isReaderActive && <button type="button" onClick={closeTerminal} className="min-h-10 px-2 text-xs rounded-lg text-gray-200 hover:bg-gray-800" aria-label="Return to reading">Back to lesson</button>}
            {/* Copy Terminal Output / Selection */}
            <button
              onClick={handleCopy}
              className="p-1 rounded text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              title={copied ? "Copied to clipboard!" : "Copy terminal output or selection (Cmd+C)"}
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            {/* Toggle Full Page / Restore */}
            {!isReaderActive && (
              <button
                onClick={() => setIsFullPage(!isFullPage)}
                className={`p-1 rounded transition-colors ${
                  isFullPage
                    ? 'text-cyan-400 bg-cyan-950/70 border border-cyan-700/50 shadow-xs'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
                title={isFullPage ? 'Restore Floating Widget' : 'Expand to Full Page'}
              >
                {isFullPage ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            )}

            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1 rounded text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              title={isMinimized ? 'Expand Terminal' : 'Minimize Terminal'}
            >
              {isMinimized ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => {
                setIsOpen(false);
                setIsFullPage(false);
              }}
              className="p-1 rounded text-gray-400 hover:text-rose-400 hover:bg-gray-800 transition-colors"
              title="Close Terminal"
              aria-label="Close terminal"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Keep terminal mounted while hidden/minimized so SSH only disconnects when closing the website */}
        <div className={isMinimized ? 'hidden' : 'flex-1 flex flex-col min-h-0'}>
          <React.Suspense fallback={<p role="status" className="p-4 text-sm">Loading practice terminal…</p>}><UbuntuTerminal
            initialCommand={activeCommand}
            showHeader={false}
            heightClass={isTallView ? 'flex-1 h-full min-h-0' : 'flex-1 min-h-0 sm:h-[310px] sm:max-h-[310px]'}
            className={
              isTallView
                ? 'border-none rounded-none text-xs flex-1 min-h-0 h-full'
                : 'border-none rounded-none text-xs flex-1 min-h-0 sm:max-h-[335px]'
            }
          /></React.Suspense>
        </div>
      </div>
    </div>
    </>
  );
}
