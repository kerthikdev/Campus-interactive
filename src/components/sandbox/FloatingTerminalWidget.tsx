import React, { useState, useEffect } from 'react';
import {
  Terminal, X, Maximize2, Minimize2, ChevronUp, ChevronDown,
  Sparkles, RotateCcw, Columns, Copy, Check
} from 'lucide-react';
import { UbuntuTerminal } from './UbuntuTerminal';
import { ubuntuSandbox } from '../../lib/ubuntuSandbox';

export function FloatingTerminalWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeCommand, setActiveCommand] = useState<string>('');
  const [isReaderActive, setIsReaderActive] = useState(false);
  const [isFullPage, setIsFullPage] = useState(false);
  const [copied, setCopied] = useState(false);
  const isOpenRef = React.useRef(isOpen);
  const isReaderActiveRef = React.useRef(isReaderActive);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    isReaderActiveRef.current = isReaderActive;
  }, [isReaderActive]);

  const closeBoth = React.useCallback(() => {
    isOpenRef.current = false;
    setIsOpen(false);
    setIsFullPage(false);
    setIsMinimized(false);
    window.dispatchEvent(new CustomEvent('learnhub:close-workspace'));
  }, []);

  // Pressing Esc closes both the terminal and any open learning content (capture phase works inside xterm too)
  useEffect(() => {
    const handleEscKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (!isOpenRef.current && !isReaderActiveRef.current) return;
      e.preventDefault();
      e.stopPropagation();
      closeBoth();
    };
    window.addEventListener('keydown', handleEscKeyDown, true);
    return () => window.removeEventListener('keydown', handleEscKeyDown, true);
  }, [closeBoth]);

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

    // Automatically adapt to 60/40 Split Screen when reader is open on the left
    const handleSplitReaderEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ active: boolean }>;
      const active = Boolean(customEvent.detail?.active);
      setIsReaderActive((prevActive) => {
        // Only expand terminal to full page on reader close if terminal is currently open
        if (prevActive && !active && isOpenRef.current) {
          setIsFullPage(true);
        }
        return active;
      });
      if (active) {
        setIsOpen(true);
        setIsMinimized(false);
        setIsFullPage(false);
      }
    };

    window.addEventListener('learnhub:run-terminal', handleRunTerminalEvent);
    window.addEventListener('learnhub:split-reader', handleSplitReaderEvent);
    return () => {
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
      {isOpen && isReaderActive && (
        <div className="fixed top-1.5 sm:top-2 left-1/2 -translate-x-1/2 z-[80]">
          <button
            type="button"
            onClick={closeBoth}
            className="group flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-900/95 hover:bg-rose-600 text-white text-[11px] font-bold shadow-xl border border-gray-700/90 hover:border-rose-400 backdrop-blur-md transition-all hover:scale-105 active:scale-95"
            title="Close both terminal and learning content (Esc)"
          >
            <X className="w-3.5 h-3.5 text-rose-400 group-hover:text-white" />
            <span>Close Both</span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/15 text-[10px] font-mono text-gray-200 border border-white/20 leading-none">
              Esc
            </kbd>
          </button>
        </div>
      )}

      {!isOpen && (
        <div className="fixed bottom-4 right-3 sm:bottom-5 sm:right-5 z-40">
          <button
            type="button"
            onClick={() => {
              setIsOpen(true);
              setIsMinimized(false);
              setIsFullPage(false);
            }}
            className="group flex items-center gap-2 sm:gap-2.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-gray-900 to-primary-950 text-white font-mono text-xs font-bold shadow-2xl border border-primary-500/40 hover:scale-105 active:scale-95 transition-all"
            title="Launch Ubuntu 24.04 LTS Cloud Sandbox Terminal"
          >
            <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Terminal className="w-3.5 h-3.5" />
            </div>
            <span>Ubuntu Sandbox</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </button>
        </div>
      )}

      <div
        className={
          !isOpen
            ? 'hidden'
            : `z-[60] transition-all duration-300 shadow-2xl ${
                isMinimized
                  ? 'fixed bottom-3 right-3 w-[calc(100vw-1.5rem)] max-w-xs sm:w-72 h-10'
                  : isSplit40
                  ? 'fixed bottom-2 left-2 right-2 h-[43dvh] lg:top-11 lg:bottom-3 lg:left-auto lg:right-3 lg:w-[calc(40vw-1.25rem)] lg:h-[calc(100dvh-3.5rem)] max-w-none max-h-none'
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
        <div className="flex items-center justify-between gap-2 px-3 sm:px-3.5 py-2 sm:py-2.5 bg-[#101622] border-b border-gray-800 text-gray-300 select-none flex-shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="hidden sm:inline-block w-2.5 h-2.5 rounded-full bg-[#ff5f56] shadow-xs flex-shrink-0" />
            <span className="hidden sm:inline-block w-2.5 h-2.5 rounded-full bg-[#ffbd2e] shadow-xs flex-shrink-0" />
            <span className="hidden sm:inline-block w-2.5 h-2.5 rounded-full bg-[#27c93f] shadow-xs flex-shrink-0" />
            <div className="sm:ml-2 flex items-center gap-1.5 sm:gap-2 font-mono text-[11px] font-bold text-gray-200 min-w-0">
              <Terminal className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span className="truncate">Ubuntu 24.04 LTS Machine</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
              {isSplit40 && (
                <span className="hidden sm:inline-block text-[10px] bg-emerald-950/80 text-emerald-300 border border-emerald-800/50 px-2 py-0.5 rounded-md font-semibold">
                  60/40 Split (40% Terminal)
                </span>
              )}
              {isExpandedFull && (
                <span className="hidden sm:inline-block text-[10px] bg-cyan-950/80 text-cyan-300 border border-cyan-800/50 px-2 py-0.5 rounded-md font-semibold">
                  Full Page Terminal
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1">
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
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Keep terminal mounted while hidden/minimized so SSH only disconnects when closing the website */}
        <div className={isMinimized ? 'hidden' : 'flex-1 flex flex-col min-h-0'}>
          <UbuntuTerminal
            initialCommand={activeCommand}
            showHeader={false}
            heightClass={isTallView ? 'flex-1 h-full min-h-0' : 'flex-1 min-h-0 sm:h-[310px] sm:max-h-[310px]'}
            className={
              isTallView
                ? 'border-none rounded-none text-xs flex-1 min-h-0 h-full'
                : 'border-none rounded-none text-xs flex-1 min-h-0 sm:max-h-[335px]'
            }
          />
        </div>
      </div>
    </div>
    </>
  );
}
