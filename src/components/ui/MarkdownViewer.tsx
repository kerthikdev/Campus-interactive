import React, { useState } from 'react';
import { canRunShellBlock } from '../../lib/lessonShellBlocks';
import {
  Copy, Check, Terminal, Info, AlertTriangle, ChevronRight,
  Hash, ExternalLink, ShieldAlert, AlertOctagon, Lightbulb, Play
} from 'lucide-react';

interface MarkdownViewerProps {
  content: string;
  compactTitle?: boolean;
  className?: string;
}

// Common Linux commands for terminal syntax highlighting
const LINUX_COMMANDS = new Set([
  'sudo', 'su', 'useradd', 'usermod', 'userdel', 'groupadd', 'groupmod', 'groupdel',
  'passwd', 'chage', 'id', 'whoami', 'w', 'last', 'chmod', 'chown', 'chgrp', 'umask',
  'getfacl', 'setfacl', 'ls', 'cd', 'pwd', 'mkdir', 'rm', 'rmdir', 'cp', 'mv', 'touch',
  'cat', 'less', 'more', 'head', 'tail', 'grep', 'egrep', 'fgrep', 'awk', 'sed', 'find',
  'locate', 'which', 'whereis', 'ps', 'top', 'htop', 'kill', 'killall', 'pkill', 'pgrep',
  'bg', 'fg', 'jobs', 'nohup', 'nice', 'renice', 'systemctl', 'journalctl', 'service',
  'systemd-analyze', 'curl', 'wget', 'ssh', 'scp', 'rsync', 'tar', 'gzip', 'gunzip',
  'zip', 'unzip', 'apt', 'apt-get', 'dnf', 'yum', 'dpkg', 'rpm', 'free', 'df', 'du',
  'uname', 'uptime', 'dmesg', 'ss', 'netstat', 'ip', 'ifconfig', 'ping', 'traceroute',
  'date', 'echo', 'printf', 'export', 'source', 'alias', 'history', 'clear', 'nano',
  'vim', 'vi', 'exit', 'python', 'python3', 'node', 'npm', 'git', 'docker', 'docker-compose',
  'crontab', 'command', 'exec', 'killall'
]);

export function MarkdownViewer({ content, className = '', compactTitle = false }: MarkdownViewerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (code: string, id: string) => {
    // Clean commands before copying: strip leading prompts like "$ " or "root@ubuntu:~# "
    const cleanedCode = code
      .split('\n')
      .map(line => line.replace(/^(\$|#|root@[^:]+:[~/\w#-]+[\$#])\s+/, ''))
      .join('\n');

    navigator.clipboard.writeText(cleanedCode);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRunInSandbox = (code: string) => {
    const cleaned = code
      .split('\n')
      .map(line => line.replace(/^(\$|#|root@[^:]+:[~/\w#-]+[\$#])\s+/, '').trim())
      .filter(line => line && !line.startsWith('#'))
      .join(' && ');

    window.dispatchEvent(new CustomEvent('learnhub:run-terminal', {
      detail: { command: cleaned }
    }));
  };

  if (!content) {
    return <p className="text-gray-400 italic">No content available.</p>;
  }

  const blocks: React.ReactNode[] = [];
  const lines = content.split('\n');
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // 1. Fenced Code Block: ```lang ... ```
    if (trimmed.startsWith('```')) {
      const lang = trimmed.replace(/^```/, '').trim() || 'bash';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // Skip closing ```
      const codeText = codeLines.join('\n');
      const codeId = `code_${blocks.length}_${i}`;
      const isBash = ['bash', 'sh', 'shell', 'zsh'].includes(lang.toLowerCase());
      const isTextOrDiagram = ['text', 'ascii', 'mermaid'].includes(lang.toLowerCase());

      blocks.push(
        <div
          key={codeId}
          className="my-5 rounded-xl overflow-hidden border border-gray-700 bg-[#17241e] shadow-none text-xs sm:text-sm font-mono group"
        >
          {/* macOS Terminal Window Titlebar */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#213229] border-b border-gray-800/80 text-gray-400 select-none">
            <div className="flex items-center gap-2">
              <div className="ml-2 font-mono text-[11px] text-gray-300 flex items-center gap-1.5 font-semibold">
                <Terminal className="w-3.5 h-3.5 text-primary-400" />
                <span className="text-gray-400">{isBash ? 'bash — terminal shell' : isTextOrDiagram ? 'diagram / output preview' : `${lang} source`}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isBash && !canRunShellBlock(codeText) && <span className="hidden sm:inline text-xs text-gray-300">Copy the complete block</span>}
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-gray-800/80 text-gray-400 border border-gray-700/50">
                {lang || 'bash'}
              </span>
              {isBash && canRunShellBlock(codeText) && (
                <button
                  type="button"
                  onClick={() => handleRunInSandbox(codeText)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-[11px] font-sans font-bold transition-all shadow-xs"
                  title="Run commands directly in Ubuntu 24.04 Cloud Sandbox"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Run in Sandbox</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleCopy(codeText, codeId)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-800/80 hover:bg-gray-700 text-gray-200 text-[11px] font-sans font-medium transition-all border border-gray-700/60 shadow-xs"
                title="Copy code without shell prompt"
              >
                {copiedId === codeId ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-bold">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-gray-300" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Code Text Content with Linux Bash Highlighting */}
          <div className="p-4 sm:p-5 overflow-x-auto text-gray-200 leading-relaxed font-mono">
            {codeLines.map((line, idx) => (
              <div key={idx} className="flex gap-3 hover:bg-white/[0.02] -mx-2 px-2 rounded py-0.5 transition-colors">
                <span className="text-gray-600 select-none w-6 text-right flex-shrink-0 text-[11px] font-mono opacity-70">
                  {idx + 1}
                </span>
                <span className="flex-1 whitespace-pre">
                  {isBash ? formatBashLine(line) : formatGenericCodeLine(line, isTextOrDiagram)}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
      continue;
    }

    // 2. GitHub-Flavored Alert Callout or Standard Blockquote: starts with >
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i].trim().startsWith('>') || (lines[i].trim() && quoteLines.length > 0 && !lines[i].trim().startsWith('#')))) {
        if (!lines[i].trim().startsWith('>')) break;
        // Strip leading > and optional space
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }

      const firstLine = quoteLines[0] || '';

      // Check for GitHub Alert: > [!NOTE], > [!TIP], > [!IMPORTANT], > [!WARNING], > [!CAUTION]
      const alertMatch = firstLine.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION|INFO)\]/i);

      if (alertMatch) {
        const alertType = alertMatch[1].toUpperCase();
        const alertBodyLines = quoteLines.slice(1);

        let borderClass = 'border-blue-500/40 bg-blue-500/5 dark:bg-blue-950/30 text-blue-950 dark:text-blue-100';
        let badgeClass = 'bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300 border-blue-200 dark:border-blue-800';
        let IconComponent = Info;
        let alertLabel = 'Note';

        if (alertType === 'TIP') {
          borderClass = 'border-emerald-500/40 bg-emerald-500/5 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-100';
          badgeClass = 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
          IconComponent = Lightbulb;
          alertLabel = 'DevOps Tip';
        } else if (alertType === 'IMPORTANT') {
          borderClass = 'border-indigo-500/40 bg-indigo-500/5 dark:bg-indigo-950/30 text-indigo-950 dark:text-indigo-100';
          badgeClass = 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800';
          IconComponent = AlertOctagon;
          alertLabel = 'Important Requirement';
        } else if (alertType === 'WARNING') {
          borderClass = 'border-amber-500/40 bg-amber-500/5 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100';
          badgeClass = 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300 border-amber-200 dark:border-amber-800';
          IconComponent = AlertTriangle;
          alertLabel = 'Warning';
        } else if (alertType === 'CAUTION') {
          borderClass = 'border-rose-500/40 bg-rose-500/5 dark:bg-rose-950/30 text-rose-950 dark:text-rose-100';
          badgeClass = 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300 border-rose-200 dark:border-rose-800';
          IconComponent = ShieldAlert;
          alertLabel = 'Production Caution';
        }

        blocks.push(
          <div
            key={`alert_${blocks.length}`}
            className={`my-4 p-4 sm:p-5 rounded-2xl border shadow-xs transition-all ${borderClass}`}
          >
            <div className="flex items-center gap-2 mb-2 font-bold text-xs uppercase tracking-wider">
              <span className={`px-2 py-0.5 rounded-md border flex items-center gap-1.5 font-bold ${badgeClass}`}>
                <IconComponent className="w-3.5 h-3.5" />
                {alertLabel}
              </span>
            </div>
            <div className="text-xs sm:text-sm font-medium leading-relaxed pl-1 space-y-1.5">
              {alertBodyLines.map((alLine, alIdx) => (
                <p key={alIdx} className="leading-relaxed">
                  {renderInline(alLine)}
                </p>
              ))}
            </div>
          </div>
        );
      } else {
        // Standard Blockquote
        blocks.push(
          <div
            key={`quote_${blocks.length}`}
            className="my-4 pl-4 sm:pl-5 py-2.5 border-l-4 border-primary-500 bg-gray-50/70 dark:bg-gray-800/40 rounded-r-2xl text-xs sm:text-sm text-gray-700 dark:text-gray-300 italic font-medium leading-relaxed"
          >
            {quoteLines.map((qLine, qIdx) => (
              <p key={qIdx} className="my-0.5">{renderInline(qLine)}</p>
            ))}
          </div>
        );
      }
      continue;
    }

    // 3. LaTeX Math Block: \[ ... \] or $$ ... $$
    if (trimmed.startsWith('\\[') || trimmed.startsWith('$$')) {
      const mathLines: string[] = [];
      const isBracket = trimmed.startsWith('\\[');
      const closeMarker = isBracket ? '\\]' : '$$';
      i++;
      while (i < lines.length && !lines[i].trim().includes(closeMarker)) {
        mathLines.push(lines[i].trim());
        i++;
      }
      if (i < lines.length) i++; // skip close marker
      const mathFormula = mathLines.join(' ').replace(/\\text\{([^}]+)\}/g, '$1');

      blocks.push(
        <div
          key={`math_${blocks.length}`}
          className="my-5 p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/40 flex items-center justify-center gap-3 shadow-xs"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/60 px-2 py-0.5 rounded font-mono">
            Value Range
          </span>
          <span className="font-mono text-base sm:text-lg font-extrabold text-indigo-900 dark:text-indigo-200">
            {mathFormula || '-20 to +19'}
          </span>
        </div>
      );
      continue;
    }

    // 4. Markdown Table: handles pipe-separated (| col |) OR tab-separated tables
    const isPipeTable = trimmed.includes('|') && (i + 1 < lines.length && (lines[i + 1].trim().includes('---') || lines[i + 1].trim().includes('|')));
    const isTabTable = rawLine.includes('\t');

    if (isPipeTable || isTabTable) {
      const tableLines: string[] = [];
      const currentIsTab = isTabTable;
      while (i < lines.length && (currentIsTab ? lines[i].includes('\t') : lines[i].trim().includes('|'))) {
        tableLines.push(lines[i].trim());
        i++;
      }

      if (tableLines.length >= 1) {
        const parseRow = (rowStr: string): string[] => {
          if (currentIsTab) {
            return rowStr.split('\t').map(c => c.trim()).filter(Boolean);
          }
          let cleaned = rowStr;
          if (cleaned.startsWith('|')) cleaned = cleaned.slice(1);
          if (cleaned.endsWith('|')) cleaned = cleaned.slice(0, -1);
          return cleaned.split('|').map(c => c.trim());
        };

        const isSeparator = (r: string) => !r.replace(/[\s|:-]/g, '').length;
        const allParsed = tableLines.filter(r => !isSeparator(r)).map(parseRow);

        if (allParsed.length > 0) {
          let headerRow: string[] = [];
          let dataRows: string[][] = [];

          // Determine if first row is a header or data
          const firstRow = allParsed[0] || [];
          const firstCell = (firstRow[0] || '').toLowerCase();
          const hasExplicitSeparator = tableLines.length > 1 && isSeparator(tableLines[1]);

          const isHeaderLike = hasExplicitSeparator ||
            firstCell.includes('permission') ||
            firstCell.includes('header') ||
            firstCell.includes('name') ||
            firstCell.includes('command') ||
            firstCell.includes('octal') ||
            firstCell.includes('topic') ||
            firstCell.includes('attribute') ||
            firstCell.includes('field') ||
            firstCell.includes('signal') ||
            firstCell.includes('user') ||
            firstCell.includes('binary') ||
            firstCell.includes('type');

          if (isHeaderLike && allParsed.length > 1) {
            headerRow = allParsed[0];
            dataRows = allParsed.slice(1);
          } else {
            // Supply clean default column headers so data rows (like Read (r)) don't get swallowed
            if (firstRow.length === 3) {
              headerRow = ['Permission / Item', 'File Meaning', 'Directory Meaning'];
            } else if (firstRow.length === 2) {
              headerRow = ['Permission / Command', 'Description & Action'];
            } else {
              headerRow = firstRow.map((_, idx) => `Field ${idx + 1}`);
            }
            dataRows = allParsed;
          }

          blocks.push(
            <div
              key={`table_${blocks.length}`}
              className="my-6 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-sm bg-white dark:bg-gray-900 overflow-x-auto"
            >
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-gradient-to-r from-gray-100 via-gray-50 to-indigo-50/60 dark:from-gray-800 dark:via-gray-800/90 dark:to-indigo-950/40 border-b border-gray-200 dark:border-gray-800">
                    {headerRow.map((h, hIdx) => (
                      <th key={hIdx} className="px-4 py-3 font-bold text-gray-900 dark:text-white uppercase tracking-wider text-[11px] font-sans">
                        {renderInline(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 font-sans">
                  {dataRows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="hover:bg-primary-50/30 dark:hover:bg-primary-950/20 transition-colors odd:bg-white even:bg-gray-50/40 dark:odd:bg-gray-900 dark:even:bg-gray-800/40"
                    >
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-4 py-2.5 text-gray-800 dark:text-gray-200 align-middle">
                          {renderInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
      }
      continue;
    }

    // 5. Header 1: # Title
    if (trimmed.startsWith('# ')) {
      const title = trimmed.replace(/^# /, '').trim();
      blocks.push(
        <div
          key={`h1_${blocks.length}`}
          className={compactTitle ? "my-6 pb-5 border-b border-gray-200 dark:border-gray-700" : "my-6 p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-gray-900 via-primary-950 to-indigo-950 text-white shadow-xl border border-primary-800/40 relative overflow-hidden"}
        >
          {!compactTitle && <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-48 h-48 rounded-full bg-primary-500/10 blur-2xl pointer-events-none" />}
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary-300 mb-2">
            <Hash className="w-4 h-4 text-primary-400" />
            OrivianCampus · DevOps curriculum
          </div>
          <h1 className={compactTitle ? "text-2xl sm:text-3xl font-semibold tracking-tight leading-tight text-gray-900 dark:text-gray-100" : "text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-tight"}>
            {renderInline(title)}
          </h1>
        </div>
      );
      i++;
      continue;
    }

    // 6. Header 2: ## Section / Day
    if (trimmed.startsWith('## ')) {
      const title = trimmed.replace(/^## /, '').trim();
      const isDay = title.toLowerCase().includes('day ');
      const isTopic = title.toLowerCase().includes('topic ');

      blocks.push(
        <div key={`h2_${blocks.length}`} className="mt-8 mb-4 pt-4 border-t border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3 flex-wrap">
            <div className={`px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wider shadow-xs ${
              isDay
                ? 'bg-primary-600 text-white'
                : isTopic
                ? 'bg-indigo-600 text-white'
                : 'bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300'
            }`}>
              {isDay ? 'Teaching Schedule' : isTopic ? 'Core Topic' : 'Section'}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              {renderInline(title)}
            </h2>
          </div>
        </div>
      );
      i++;
      continue;
    }

    // 7. Header 3: ### Sub-topic
    if (trimmed.startsWith('### ')) {
      const title = trimmed.replace(/^### /, '').trim();
      blocks.push(
        <div key={`h3_${blocks.length}`} className="mt-6 mb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary-500 inline-block flex-shrink-0" />
          <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100 tracking-tight">
            {renderInline(title)}
          </h3>
        </div>
      );
      i++;
      continue;
    }

    // 8. Header 4: #### Category / Sub-point
    if (trimmed.startsWith('#### ')) {
      const title = trimmed.replace(/^#### /, '').trim();
      blocks.push(
        <h4 key={`h4_${blocks.length}`} className="mt-4 mb-2 text-sm font-bold text-primary-700 dark:text-primary-400 flex items-center gap-1.5 uppercase tracking-wide">
          <ChevronRight className="w-4 h-4 text-primary-500" />
          {renderInline(title)}
        </h4>
      );
      i++;
      continue;
    }

    // 9. Horizontal Rule: ---
    if (trimmed === '---') {
      blocks.push(
        <div key={`hr_${blocks.length}`} className="my-6 border-b border-gray-200 dark:border-gray-800" />
      );
      i++;
      continue;
    }

    // 10. Unordered List Item: - item or * item
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const indent = rawLine.search(/\S/);
      const bulletText = trimmed.replace(/^[-*]\s+/, '');
      blocks.push(
        <div
          key={`bullet_${blocks.length}`}
          className={`my-1.5 flex items-start gap-2.5 text-xs sm:text-sm text-gray-800 dark:text-gray-200 ${
            indent > 2 ? 'pl-6' : 'pl-2'
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-primary-500 flex-shrink-0 mt-2" />
          <div className="flex-1 leading-relaxed">{renderInline(bulletText)}</div>
        </div>
      );
      i++;
      continue;
    }

    // 11. Numbered List Item: 1. item
    if (/^\d+\.\s+/.test(trimmed)) {
      const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
      if (numMatch) {
        const num = numMatch[1];
        const itemText = numMatch[2];
        blocks.push(
          <div key={`num_${blocks.length}`} className="my-2 flex items-start gap-3 text-xs sm:text-sm text-gray-800 dark:text-gray-200 pl-1">
            <span className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5 shadow-xs">
              {num}
            </span>
            <div className="flex-1 leading-relaxed pt-0.5">{renderInline(itemText)}</div>
          </div>
        );
        i++;
        continue;
      }
    }

    // 12. Empty line
    if (!trimmed) {
      i++;
      continue;
    }

    // 13. Regular Paragraph
    blocks.push(
      <p key={`p_${blocks.length}`} className="my-2.5 text-sm sm:text-base text-gray-700 dark:text-gray-300 leading-relaxed font-sans">
        {renderInline(rawLine)}
      </p>
    );
    i++;
  }

  return (
    <div className={`space-y-2 font-sans w-full leading-relaxed ${className}`}>
      {blocks}
    </div>
  );
}

// Format each line in a bash terminal with high-contrast realistic syntax highlighting
function formatBashLine(line: string): React.ReactNode {
  const trimmed = line.trim();

  // Empty line
  if (!trimmed) {
    return <span>&nbsp;</span>;
  }

  // Shell comments (# ...)
  if (trimmed.startsWith('#')) {
    return <span className="text-gray-400/80 italic font-mono">{line}</span>;
  }

  // Detect shell prompts ($ or root@host:~#)
  const promptMatch = line.match(/^(\s*)((\$|#|root@[^:]+:[~/\w#-]+[\$#])\s+)(.*)$/);
  if (promptMatch) {
    const [, leadingSpace, prompt, , rest] = promptMatch;
    const isRoot = prompt.includes('#');
    return (
      <>
        <span>{leadingSpace}</span>
        <span className={`select-none font-bold mr-1 ${isRoot ? 'text-purple-400' : 'text-emerald-400'}`}>
          {prompt}
        </span>
        {colorizeBashTokens(rest)}
      </>
    );
  }

  return colorizeBashTokens(line);
}

// Colorize individual tokens inside a bash command
function colorizeBashTokens(commandStr: string): React.ReactNode {
  // Tokenize by spaces, keeping quotes and operators together
  const parts = commandStr.split(/(\s+|\||&&|\|\||>|>>|<|2>&1|;)/g);

  let isFirstWord = true;

  return (
    <>
      {parts.map((token, idx) => {
        // Whitespace
        if (/^\s+$/.test(token)) {
          return <span key={idx}>{token}</span>;
        }

        // Operators: |, &&, ||, >, >>, ;, 2>&1
        if (['|', '&&', '||', '>', '>>', '<', '2>&1', ';'].includes(token)) {
          isFirstWord = true; // next word is a new command!
          return <span key={idx} className="text-sky-400 font-bold mx-0.5">{token}</span>;
        }

        // Command arguments/flags (-n, -p, --sort=-%cpu, -ef, -9, -15)
        if (token.startsWith('-')) {
          return <span key={idx} className="text-amber-300 font-medium">{token}</span>;
        }

        // Environment variables: $PID, $?, ${VAR}
        if (token.startsWith('$')) {
          return <span key={idx} className="text-fuchsia-400 font-semibold">{token}</span>;
        }

        // Strings with quotes: "...", '...'
        if ((token.startsWith('"') && token.endsWith('"')) || (token.startsWith("'") && token.endsWith("'"))) {
          return <span key={idx} className="text-lime-300">{token}</span>;
        }

        // Linux commands (when in command position)
        const cleanWord = token.toLowerCase();
        if (isFirstWord && LINUX_COMMANDS.has(cleanWord)) {
          isFirstWord = false;
          return <span key={idx} className="text-emerald-400 font-bold">{token}</span>;
        }

        // Numbers / PIDs
        if (/^\d+$/.test(token)) {
          return <span key={idx} className="text-indigo-300 font-mono">{token}</span>;
        }

        isFirstWord = false;
        return <span key={idx} className="text-gray-100">{token}</span>;
      })}
    </>
  );
}

// Format non-bash code or output/diagrams
function formatGenericCodeLine(line: string, isTextOrDiagram: boolean): React.ReactNode {
  if (isTextOrDiagram) {
    // Highlight arrows or box markers in ASCII diagrams
    if (line.includes('↓') || line.includes('├──') || line.includes('└──') || line.includes('+---')) {
      return <span className="text-primary-400 font-bold">{line}</span>;
    }
    return <span className="text-gray-300">{line || ' '}</span>;
  }
  return <span className="text-emerald-300">{line || ' '}</span>;
}

// ---------------------------------------------------------------------
// Unified Recursive Inline Parser: Bold, Italics, Code, Links, Keys
// ---------------------------------------------------------------------
interface InlineToken {
  type: 'text' | 'code' | 'bold' | 'italic' | 'bold_italic' | 'link' | 'kbd';
  value?: string;
  url?: string;
  children?: InlineToken[];
}

function parseInlineTokens(text: string): InlineToken[] {
  if (!text) return [];

  const tokens: InlineToken[] = [];
  // Unescape backtick literals and stray escaped parentheses or asterisks
  let remaining = text.replace(/\\`/g, '`').replace(/\\\*/g, '*');

  // Regex matches markdown tokens in order:
  // 1. Bold Italic: ***...*** or ___...___
  // 2. Bold: **...** or __...__ (allows inner `code`, parenthesis, punctuation)
  // 3. Italic: *...* or _..._
  // 4. Inline code: `...`
  // 5. Link: [text](url)
  // 6. Keyboard: (Ctrl|Alt|Shift|Cmd) + Key or F1-F12
  const tokenRegex = /(\*\*\*[\s\S]+?\*\*\*|___[\s\S]+?___|\*\*[\s\S]+?\*\*|__[\s\S]+?__|(?<!\*)\*[^*\n]+?\*(?!\*)|(?<!_)_[^_\n]+?_(?!_)|`[^`\n]+`|\[[^\]]+\]\([^)]+\)|(?:Ctrl|Alt|Shift|Cmd)\s*\+\s*[A-Za-z0-9]|F[1-9]|F1[0-2])/;

  while (remaining.length > 0) {
    const match = remaining.match(tokenRegex);
    if (!match || match.index === undefined) {
      // Clean up any stray unpaired asterisks so literal asterisks never display to users
      const cleaned = remaining.replace(/\*\*/g, '').replace(/(^|[^\w])\*([^\w]|$)/g, '$1$2');
      if (cleaned) tokens.push({ type: 'text', value: cleaned });
      break;
    }

    const matchIndex = match.index;
    const matchStr = match[0];

    // Push text before match, stripping any lone double asterisks
    if (matchIndex > 0) {
      const before = remaining.slice(0, matchIndex).replace(/\*\*/g, '');
      if (before) tokens.push({ type: 'text', value: before });
    }

    // Process matched token
    if ((matchStr.startsWith('***') && matchStr.endsWith('***')) || (matchStr.startsWith('___') && matchStr.endsWith('___'))) {
      const inner = matchStr.slice(3, -3);
      tokens.push({ type: 'bold_italic', children: parseInlineTokens(inner) });
    } else if ((matchStr.startsWith('**') && matchStr.endsWith('**')) || (matchStr.startsWith('__') && matchStr.endsWith('__'))) {
      const inner = matchStr.slice(2, -2);
      tokens.push({ type: 'bold', children: parseInlineTokens(inner) });
    } else if ((matchStr.startsWith('*') && matchStr.endsWith('*')) || (matchStr.startsWith('_') && matchStr.endsWith('_'))) {
      const inner = matchStr.slice(1, -1);
      tokens.push({ type: 'italic', children: parseInlineTokens(inner) });
    } else if (matchStr.startsWith('`') && matchStr.endsWith('`')) {
      const inner = matchStr.slice(1, -1);
      tokens.push({ type: 'code', value: inner });
    } else if (matchStr.startsWith('[') && matchStr.includes('](')) {
      const linkMatch = matchStr.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        tokens.push({ type: 'link', value: linkMatch[1], url: linkMatch[2] });
      } else {
        tokens.push({ type: 'text', value: matchStr });
      }
    } else {
      tokens.push({ type: 'kbd', value: matchStr });
    }

    remaining = remaining.slice(matchIndex + matchStr.length);
  }

  return tokens;
}

function renderTokens(tokens: InlineToken[], keyPrefix = 'tok'): React.ReactNode {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}_${idx}`;
    switch (token.type) {
      case 'code':
        return (
          <code
            key={key}
            className="px-1.5 py-0.5 mx-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-primary-600 dark:text-primary-400 font-mono text-xs border border-gray-200 dark:border-gray-700 font-bold inline-block"
          >
            {token.value}
          </code>
        );
      case 'bold':
        return (
          <strong key={key} className="font-extrabold text-gray-900 dark:text-white">
            {token.children ? renderTokens(token.children, `${key}_b`) : token.value}
          </strong>
        );
      case 'italic':
        return (
          <em key={key} className="italic text-gray-800 dark:text-gray-200">
            {token.children ? renderTokens(token.children, `${key}_i`) : token.value}
          </em>
        );
      case 'bold_italic':
        return (
          <strong key={key} className="font-extrabold italic text-gray-900 dark:text-white">
            {token.children ? renderTokens(token.children, `${key}_bi`) : token.value}
          </strong>
        );
      case 'link':
        return (
          <a
            key={key}
            href={token.url}
            target="_blank"
            rel="noreferrer"
            className="text-primary-600 dark:text-primary-400 hover:underline font-semibold inline-flex items-center gap-0.5"
          >
            <span>{token.value}</span>
            <ExternalLink className="w-3 h-3 inline" />
          </a>
        );
      case 'kbd':
        return (
          <kbd
            key={key}
            className="px-2 py-0.5 mx-1 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-100 font-mono text-[11px] font-bold shadow-xs border-b-2 border-gray-300 dark:border-gray-600 inline-block"
          >
            {token.value}
          </kbd>
        );
      case 'text':
      default:
        return <React.Fragment key={key}>{token.value}</React.Fragment>;
    }
  });
}

function renderInline(text: string): React.ReactNode {
  if (!text) return null;
  const tokens = parseInlineTokens(text);
  return <>{renderTokens(tokens)}</>;
}
