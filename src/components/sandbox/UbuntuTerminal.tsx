import { useAuth } from '../../context/AuthContext';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Terminal as TerminalIcon,
  ShieldCheck,
  KeyRound,
  Server,
  Upload,
  Eye,
  EyeOff,
  Loader2,
  Power,
  RefreshCw,
  Trash2,
  Lock,
  AlertCircle,
  Plus,
  X,
} from 'lucide-react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import { apiSocketUrl, apiFetch } from '../../lib/api';

function decodeBase64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

interface UbuntuTerminalProps {
  initialCommand?: string;
  showHeader?: boolean;
  heightClass?: string;
  className?: string;
}

type TerminalView = 'loading' | 'setup' | 'saved' | 'connected';

interface SshConfigResponse {
  host: string;
  user: string;
  port: number;
  has_key: boolean;
  has_saved_credentials: boolean;
}

interface TerminalTabMeta {
  id: string;
  title: string;
  isConnected: boolean;
  connectedLabel?: string;
}

interface TerminalTabSessionProps {
  tabId: string;
  isActive: boolean;
  initialCommand?: string;
  onStatusChange: (tabId: string, isConnected: boolean, label?: string) => void;
}

function buildSshWebSocketUrl(cols: number, rows: number): string {
  return apiSocketUrl('/api/sandbox/ssh/ws',{cols,rows});
}

function TerminalTabSession({
  tabId,
  isActive,
  initialCommand = '',
  onStatusChange,
}: TerminalTabSessionProps) {
  const [view, setView] = useState<TerminalView>('loading');
  const [savedHost, setSavedHost] = useState<string>('');
  const [savedUser, setSavedUser] = useState<string>('ubuntu');
  const [hasSavedCredentials, setHasSavedCredentials] = useState<boolean>(false);

  const [ipInput, setIpInput] = useState<string>('');
  const [keyInput, setKeyInput] = useState<string>('');
  const [showKeyText, setShowKeyText] = useState<boolean>(false);

  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [statusNotice, setStatusNotice] = useState<string>('');

  const terminalHostRef = useRef<HTMLDivElement | null>(null);
  const xtermRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const httpSessionIdRef = useRef<string | null>(null);
  const httpAbortRef = useRef<AbortController | null>(null);
  const sendInputRef = useRef<((data: string) => void) | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastInjectedCmdRef = useRef<string>('');
  const hasSavedCredentialsRef = useRef<boolean>(false);

  useEffect(() => {
    hasSavedCredentialsRef.current = hasSavedCredentials;
  }, [hasSavedCredentials]);

  useEffect(() => {
    if (view === 'connected' && savedHost) {
      onStatusChange(tabId, true, `${savedUser}@${savedHost}`);
    } else {
      onStatusChange(tabId, false, undefined);
    }
  }, [tabId, view, savedHost, savedUser, onStatusChange]);

  const cleanupLiveSession = useCallback(() => {
    sendInputRef.current = null;
    if (httpAbortRef.current) {
      try {
        httpAbortRef.current.abort();
      } catch {
        // ignore abort errors
      }
      httpAbortRef.current = null;
    }
    if (httpSessionIdRef.current) {
      const sid = httpSessionIdRef.current;
      httpSessionIdRef.current = null;
      apiFetch(`/api/sandbox/ssh/session/${sid}`, {
        method: 'DELETE',
        keepalive: true,
      }).catch(() => {
        // ignore close errors
      });
    }
    if (wsRef.current) {
      try {
        wsRef.current.onopen = null;
        wsRef.current.onmessage = null;
        wsRef.current.onerror = null;
        wsRef.current.onclose = null;
        if (
          wsRef.current.readyState === WebSocket.OPEN ||
          wsRef.current.readyState === WebSocket.CONNECTING
        ) {
          wsRef.current.close(1000, 'Client disconnected');
        }
      } catch {
        // ignore close errors
      }
      wsRef.current = null;
    }
    if (xtermRef.current) {
      try {
        xtermRef.current.dispose();
      } catch {
        // ignore dispose errors
      }
      xtermRef.current = null;
    }
    fitAddonRef.current = null;
  }, []);

  const loadSavedConfig = useCallback(async () => {
    try {
      const resp = await apiFetch('/api/sandbox/ssh/config');
      if (!resp.ok) {
        setView('setup');
        return;
      }
      const data: SshConfigResponse = await resp.json();
      setSavedHost(data.host || '');
      setSavedUser(data.user || 'ubuntu');
      const saved = Boolean(data.has_saved_credentials);
      setHasSavedCredentials(saved);
      setView(saved ? 'saved' : 'setup');
    } catch {
      setView('setup');
    }
  }, []);

  useEffect(() => {
    loadSavedConfig();
    return () => {
      cleanupLiveSession();
    };
  }, [loadSavedConfig, cleanupLiveSession]);

  // Refit & focus when switching back to this tab
  useEffect(() => {
    if (
      isActive &&
      view === 'connected' &&
      terminalHostRef.current &&
      xtermRef.current &&
      fitAddonRef.current
    ) {
      const el = terminalHostRef.current;
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        try {
          fitAddonRef.current.fit();
          xtermRef.current.focus();
        } catch {
          // ignore fit errors
        }
      }
    }
  }, [isActive, view]);

  // Mount xterm.js and open real-time SSH WebSocket PTY when connected
  useEffect(() => {
    if (view !== 'connected' || !terminalHostRef.current) {
      return;
    }

    const container = terminalHostRef.current;
    const term = new Terminal({
      cursorBlink: true,
      fontSize: 13,
      lineHeight: 1.3,
      fontFamily:
        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
      scrollback: 5000,
      theme: {
        background: '#080c14',
        foreground: '#e5e7eb',
        cursor: '#34d399',
        selectionBackground: '#1e3a5f',
        black: '#111827',
        red: '#f87171',
        green: '#34d399',
        yellow: '#fbbf24',
        blue: '#60a5fa',
        magenta: '#c084fc',
        cyan: '#22d3ee',
        white: '#f3f4f6',
        brightBlack: '#6b7280',
        brightRed: '#fca5a5',
        brightGreen: '#6ee7b7',
        brightYellow: '#fde68a',
        brightBlue: '#93c5fd',
        brightMagenta: '#d8b4fe',
        brightCyan: '#67e8f9',
        brightWhite: '#ffffff',
      },
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(container);
    if (container.clientWidth > 0 && container.clientHeight > 0) {
      fitAddon.fit();
    }
    term.focus();

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    const isCatalystHosted =
      typeof window !== 'undefined' &&
      window.location.hostname.endsWith('.catalystappsail.in');

    const wsUrl = buildSshWebSocketUrl(term.cols || 100, term.rows || 30);
    const ws = isCatalystHosted ? null : new WebSocket(wsUrl);
    if (ws) {
      ws.binaryType = 'arraybuffer';
    }
    wsRef.current = ws;

    let sessionClosedByUser = false;
    let wsOpened = false;
    let fallbackStarted = false;
    let activeSid: string | null = null;
    let pendingInput = '';
    let inputInFlight = false;

    const flushHttpInput = async () => {
      if (inputInFlight || !activeSid) return;
      inputInFlight = true;
      try {
        while (pendingInput && activeSid && !sessionClosedByUser) {
          const chunk = pendingInput;
          pendingInput = '';
          await apiFetch(`/api/sandbox/ssh/session/${activeSid}/input`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ data: chunk }),
          });
        }
      } catch {
        // ignore input error during shutdown
      } finally {
        inputInFlight = false;
        if (pendingInput && activeSid && !sessionClosedByUser) {
          void flushHttpInput();
        }
      }
    };

    const startHttpPtyFallback = async () => {
      if (fallbackStarted || sessionClosedByUser) return;
      fallbackStarted = true;
      wsRef.current = null;

      if (container.clientWidth > 0 && container.clientHeight > 0) {
        try {
          fitAddon.fit();
        } catch {
          // ignore fit errors
        }
      }

      const abortCtrl = new AbortController();
      httpAbortRef.current = abortCtrl;

      try {
        const createRes = await apiFetch('/api/sandbox/ssh/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cols: term.cols || 100, rows: term.rows || 30 }),
          signal: abortCtrl.signal,
        });

        if (!createRes.ok) {
          let detail = `SSH session error (HTTP ${createRes.status}).`;
          try {
            const errJson = await createRes.json();
            if (errJson?.detail) detail = errJson.detail;
          } catch {
            // ignore json parse error
          }
          if (!sessionClosedByUser) {
            setErrorMsg(detail);
            cleanupLiveSession();
            setView(hasSavedCredentialsRef.current ? 'saved' : 'setup');
          }
          return;
        }

        const created = await createRes.json();
        const sid: string | undefined = created?.session_id;
        if (!sid || sessionClosedByUser || abortCtrl.signal.aborted) {
          return;
        }

        activeSid = sid;
        httpSessionIdRef.current = sid;
        sendInputRef.current = (data: string) => {
          pendingInput += data;
          void flushHttpInput();
        };
        setErrorMsg('');
        term.focus();

        while (!sessionClosedByUser && !abortCtrl.signal.aborted && httpSessionIdRef.current === sid) {
          const pollRes = await apiFetch(`/api/sandbox/ssh/session/${sid}/poll`, {
            method: 'GET',
            signal: abortCtrl.signal,
          });
          if (!pollRes.ok) {
            if (!sessionClosedByUser) {
              setStatusNotice('SSH connection closed. Saved credentials kept safely.');
              cleanupLiveSession();
              setView(hasSavedCredentialsRef.current ? 'saved' : 'setup');
            }
            return;
          }

          const payload: { data?: string; alive?: boolean } = await pollRes.json();
          if (payload.data) {
            term.write(decodeBase64ToBytes(payload.data));
          }
          if (payload.alive === false) {
            sessionClosedByUser = true;
            setStatusNotice('EC2 SSH session ended. Saved credentials kept safely.');
            setErrorMsg('');
            httpSessionIdRef.current = null;
            cleanupLiveSession();
            setView('saved');
            return;
          }
        }
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError' || sessionClosedByUser) {
          return;
        }
        setErrorMsg('Unable to maintain EC2 SSH HTTP PTY connection.');
        cleanupLiveSession();
        setView(hasSavedCredentialsRef.current ? 'saved' : 'setup');
      }
    };

    if (ws) {
      ws.onopen = () => {
        ws.send(JSON.stringify({ type: 'auth', token: localStorage.getItem('learnhub_token') }));
        wsOpened = true;
        sendInputRef.current = (data: string) => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'input', data }));
          }
        };
        if (container.clientWidth > 0 && container.clientHeight > 0) {
          fitAddon.fit();
        }
        ws.send(
          JSON.stringify({
            type: 'resize',
            cols: term.cols,
            rows: term.rows,
          })
        );
        term.focus();
      };

      ws.onmessage = (event) => {
        if (event.data instanceof ArrayBuffer) {
          term.write(new Uint8Array(event.data));
        } else if (typeof event.data === 'string') {
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === 'exit') {
              sessionClosedByUser = true;
              setStatusNotice('EC2 SSH session ended. Saved credentials kept safely.');
              setErrorMsg('');
              cleanupLiveSession();
              setView('saved');
              return;
            }
            if (msg.type === 'error') {
              setErrorMsg(msg.message || 'SSH session error.');
              cleanupLiveSession();
              setView(hasSavedCredentialsRef.current ? 'saved' : 'setup');
              return;
            }
          } catch {
            term.write(event.data);
          }
        }
      };

      ws.onerror = () => {
        if (wsOpened && !sessionClosedByUser) {
          setErrorMsg('WebSocket SSH connection interrupted.');
        }
      };

      ws.onclose = () => {
        if (sessionClosedByUser || wsRef.current !== ws) {
          return;
        }
        if (!wsOpened) {
          void startHttpPtyFallback();
          return;
        }
        setStatusNotice('SSH connection closed. Saved credentials kept safely.');
        cleanupLiveSession();
        setView(hasSavedCredentialsRef.current ? 'saved' : 'setup');
      };
    } else {
      void startHttpPtyFallback();
    }

    const dataDisposable = term.onData((data) => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'input', data }));
      } else if (activeSid) {
        pendingInput += data;
        void flushHttpInput();
      }
    });

    const resizeDisposable = term.onResize(({ cols, rows }) => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'resize', cols, rows }));
      } else if (activeSid) {
        apiFetch(`/api/sandbox/ssh/session/${activeSid}/input`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cols, rows }),
        }).catch(() => {});
      }
    });

    const resizeObserver = new ResizeObserver(() => {
      if (container.clientWidth > 0 && container.clientHeight > 0) {
        try {
          fitAddon.fit();
        } catch {
          // ignore resize errors during unmount
        }
      }
    });
    resizeObserver.observe(container);

    const handleWindowUnload = () => {
      if (ws) {
        try {
          ws.close(1000, 'Page unloaded');
        } catch {
          // ignore
        }
      }
      if (httpSessionIdRef.current) {
        void apiFetch(`/api/sandbox/ssh/session/${httpSessionIdRef.current}/close`, { method: 'POST', keepalive: true });
      }
    };
    window.addEventListener('beforeunload', handleWindowUnload);

    return () => {
      sessionClosedByUser = true;
      window.removeEventListener('beforeunload', handleWindowUnload);
      resizeObserver.disconnect();
      dataDisposable.dispose();
      resizeDisposable.dispose();
      cleanupLiveSession();
    };
  }, [view, cleanupLiveSession]);

  // Forward optional external "Run in Terminal" lab commands straight into live EC2 PTY
  useEffect(() => {
    if (
      isActive &&
      view === 'connected' &&
      initialCommand &&
      initialCommand !== lastInjectedCmdRef.current &&
      sendInputRef.current
    ) {
      lastInjectedCmdRef.current = initialCommand;
      sendInputRef.current(`${initialCommand}\r`);
      xtermRef.current?.focus();
    }
  }, [initialCommand, view, isActive]);

  const handleConnectWithInputs = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedIp = ipInput.trim();
    const cleanedKey = keyInput.trim();

    if (!cleanedIp) {
      setErrorMsg('Please enter your EC2 Public IP address.');
      return;
    }
    if (!cleanedKey) {
      setErrorMsg('Please paste or upload your SSH Private Key (.pem).');
      return;
    }
    if (!cleanedKey.includes('BEGIN ') || !cleanedKey.includes('PRIVATE KEY')) {
      setErrorMsg(
        'Invalid private key format. Include -----BEGIN ... PRIVATE KEY----- and END lines.'
      );
      return;
    }

    setIsConnecting(true);
    setErrorMsg('');
    setStatusNotice('');

    try {
      const resp = await apiFetch('/api/sandbox/ssh/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          host: cleanedIp,
          private_key: cleanedKey,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.connected) {
        setErrorMsg(
          data.message || data.detail || 'Could not authenticate with EC2 SSH.'
        );
        return;
      }

      setSavedHost(data.host || cleanedIp);
      setSavedUser(data.user || 'ubuntu');
      setHasSavedCredentials(true);
      setIpInput('');
      setKeyInput('');
      setShowKeyText(false);
      setView('connected');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Network error while connecting to SSH.');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleConnectSaved = async () => {
    setIsConnecting(true);
    setErrorMsg('');
    setStatusNotice('');

    try {
      const resp = await apiFetch('/api/sandbox/ssh/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await resp.json();
      if (!resp.ok || !data.connected) {
        setErrorMsg(
          data.message ||
            'Saved EC2 host is unreachable. Click "New Value" if your EC2 IP changed.'
        );
        return;
      }
      setSavedHost(data.host || savedHost);
      setSavedUser(data.user || savedUser);
      setView('connected');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to reconnect with saved SSH credentials.');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    setStatusNotice('Disconnected from EC2. Credentials remain safely stored.');
    setErrorMsg('');
    cleanupLiveSession();
    setView(hasSavedCredentials ? 'saved' : 'setup');
  };

  const handleSwitchToNewValue = () => {
    cleanupLiveSession();
    setIpInput('');
    setKeyInput('');
    setShowKeyText(false);
    setErrorMsg('');
    setStatusNotice('');
    setView('setup');
  };

  const handleForgetSaved = async () => {
    cleanupLiveSession();
    try {
      const result = await apiFetch('/api/sandbox/ssh/config', { method: 'DELETE' });
      if (!result.ok) throw new Error('Could not remove your saved credentials.');
    } catch {
      setErrorMsg('Could not remove your saved credentials. Please try again.');
      return;
    }
    setSavedHost('');
    setSavedUser('ubuntu');
    setHasSavedCredentials(false);
    setIpInput('');
    setKeyInput('');
    setErrorMsg('');
    setStatusNotice('Your saved SSH credentials were removed.');
    setView('setup');
  };

  const handlePemFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setKeyInput(reader.result);
        setErrorMsg('');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {view === 'connected' && (
        <div className="flex items-center justify-between px-3 py-1.5 bg-[#0d1320] border-b border-gray-800 text-[11px] font-mono flex-shrink-0">
          <span className="inline-flex items-center gap-1.5 text-emerald-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {savedUser}@{savedHost} (Live EC2)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleSwitchToNewValue}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700"
            >
              <RefreshCw className="w-3 h-3" />
              <span>New Value</span>
            </button>
            <button
              type="button"
              onClick={handleDisconnect}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-950/70 hover:bg-rose-900 text-rose-200 border border-rose-800/60"
            >
              <Power className="w-3 h-3" />
              <span>Disconnect</span>
            </button>
          </div>
        </div>
      )}

      {view === 'loading' && (
        <div className="flex-1 flex items-center justify-center text-gray-400 text-xs font-mono gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
          <span>Checking your personal SSH credentials...</span>
        </div>
      )}

      {view === 'setup' && (
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
          <form
            onSubmit={handleConnectWithInputs}
            className="w-full max-w-lg space-y-4 bg-[#0d1320] border border-gray-800 rounded-2xl p-5 shadow-xl"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <TerminalIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Connect Your Server via SSH
                  </h3>
                  <p className="text-[11px] text-gray-400">
                    Enter your own server IP (or user@IP) and private key. Saved only for your signed-in account.
                  </p>
                </div>
              </div>
              {hasSavedCredentials && (
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setView('saved');
                  }}
                  className="text-[11px] text-primary-400 hover:underline font-mono"
                >
                  Use Saved
                </button>
              )}
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-rose-950/60 border border-rose-800/70 text-rose-200 text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-300">
                <Server className="w-3.5 h-3.5 text-emerald-400" />
                <span>EC2 IP Address</span>
              </label>
              <input
                type="text"
                value={ipInput}
                onChange={(e) => setIpInput(e.target.value)}
                placeholder="e.g. 54.210.12.89 (or user@54.210.12.89)"
                autoComplete="off"
                className="w-full px-3 py-2 rounded-lg bg-[#080c14] border border-gray-700 focus:border-emerald-500 focus:outline-none text-xs font-mono text-white placeholder-gray-500"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-300">
                  <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Private Key (.pem)</span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowKeyText((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-[11px] text-gray-400 hover:text-gray-200"
                  >
                    {showKeyText ? (
                      <>
                        <EyeOff className="w-3 h-3" />
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3 h-3" />
                        <span>Show</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 text-[11px]"
                  >
                    <Upload className="w-3 h-3" />
                    <span>Upload .pem</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pem,.key,text/plain"
                    onChange={handlePemFileUpload}
                    className="hidden"
                  />
                </div>
              </div>
              <textarea
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                rows={4}
                placeholder={'-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----'}
                spellCheck={false}
                style={
                  showKeyText
                    ? undefined
                    : ({ WebkitTextSecurity: 'disc' } as React.CSSProperties)
                }
                className="w-full px-3 py-2 rounded-lg bg-[#080c14] border border-gray-700 focus:border-emerald-500 focus:outline-none text-xs font-mono text-white placeholder-gray-500 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isConnecting}
              className="w-full py-2.5 px-4 rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-60 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-lg"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Connecting to SSH...</span>
                </>
              ) : (
                <>
                  <TerminalIcon className="w-4 h-4" />
                  <span>Connect to SSH</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {view === 'saved' && (
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
          <div className="w-full max-w-md space-y-4 bg-[#0d1320] border border-gray-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-white">
                  SSH Credentials Saved Safely
                </h3>
                <p className="text-xs font-mono text-emerald-300 mt-1 truncate">
                  {savedUser}@{savedHost}
                </p>
                <div className="flex items-center gap-1.5 text-[11px] text-gray-400 mt-1">
                  <Lock className="w-3 h-3 text-gray-500" />
                  <span>Private key locked safely on server (hidden)</span>
                </div>
              </div>
            </div>

            {statusNotice && (
              <div className="p-2.5 rounded-lg bg-gray-800/70 border border-gray-700 text-gray-300 text-xs font-mono">
                {statusNotice}
              </div>
            )}

            {errorMsg && (
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-rose-950/60 border border-rose-800/70 text-rose-200 text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleConnectSaved}
                disabled={isConnecting}
                className="flex-1 min-w-[140px] py-2.5 px-4 rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-60 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                {isConnecting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <TerminalIcon className="w-4 h-4" />
                    <span>Connect</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSwitchToNewValue}
                disabled={isConnecting}
                className="py-2.5 px-3.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 font-semibold text-xs flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>New Value</span>
              </button>

              <button
                type="button"
                onClick={handleForgetSaved}
                disabled={isConnecting}
                title="Erase saved IP & Private Key"
                className="p-2.5 rounded-lg bg-gray-900 hover:bg-rose-950 text-gray-400 hover:text-rose-300 border border-gray-800 hover:border-rose-800/60 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {view === 'connected' && (
        <div
          ref={terminalHostRef}
          onClick={() => xtermRef.current?.focus()}
          className="flex-1 min-h-0 w-full bg-[#080c14] p-2 overflow-hidden cursor-text"
        />
      )}
    </div>
  );
}

export function UbuntuTerminal({
  initialCommand = '',
  showHeader = true,
  heightClass = 'h-[540px]',
  className = '',
}: UbuntuTerminalProps) {
  const { user: account } = useAuth();
  const [tabs, setTabs] = useState<TerminalTabMeta[]>([
    { id: 'term-1', title: 'Terminal 1', isConnected: false },
  ]);
  const [activeTabId, setActiveTabId] = useState<string>('term-1');
  const nextCounterRef = useRef<number>(2);

  const handleCreateTerminal = () => {
    const num = nextCounterRef.current++;
    const newTab: TerminalTabMeta = {
      id: `term-${num}-${Date.now()}`,
      title: `Terminal ${num}`,
      isConnected: false,
    };
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
  };

  const handleCloseTab = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation();
    setTabs((prev) => {
      if (prev.length <= 1) return prev;
      const idx = prev.findIndex((t) => t.id === tabId);
      const nextTabs = prev.filter((t) => t.id !== tabId);
      if (activeTabId === tabId && nextTabs.length > 0) {
        const fallback = nextTabs[Math.max(0, idx - 1)] || nextTabs[0];
        setActiveTabId(fallback.id);
      }
      return nextTabs;
    });
  };

  const handleTabStatusChange = useCallback(
    (tabId: string, isConnected: boolean, label?: string) => {
      setTabs((prev) =>
        prev.map((tab) => {
          if (tab.id !== tabId) return tab;
          if (tab.isConnected === isConnected && tab.connectedLabel === label) {
            return tab;
          }
          return { ...tab, isConnected, connectedLabel: label };
        })
      );
    },
    []
  );

  return (
    <div
      className={`rounded-2xl overflow-hidden border border-gray-800 bg-[#080c14] shadow-2xl flex flex-col ${heightClass} ${className}`}
    >
      {/* Window Header (when showHeader is enabled, e.g. SandboxPage) */}
      {showHeader && (
        <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2 bg-[#101622] border-b border-gray-800 text-xs flex-shrink-0">
          <div className="flex items-center gap-2 font-mono text-gray-200 font-semibold min-w-0">
            <span className="hidden sm:inline-block w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
            <span className="hidden sm:inline-block w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="hidden sm:inline-block w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
            <TerminalIcon className="w-3.5 h-3.5 text-emerald-400 sm:ml-1 flex-shrink-0" />
            <span className="truncate">EC2 Direct SSH Terminals</span>
          </div>
          <span className="text-[11px] text-gray-400 font-mono flex-shrink-0">
            {tabs.length} {tabs.length === 1 ? 'session' : 'sessions'}
          </span>
        </div>
      )}

      {/* Multi-Terminal Tab Bar + New Terminal Button */}
      <div className="flex items-center justify-between gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-1.5 bg-[#0c111b] border-b border-gray-800 flex-shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar min-w-0">
          {tabs.map((tab) => {
            const active = tab.id === activeTabId;
            return (
              <div
                key={`${account?.id || 'signed-out'}-${tab.id}`}
                role="button"
                tabIndex={0}
                onClick={() => setActiveTabId(tab.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveTabId(tab.id);
                  }
                }}
                className={`group flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-mono cursor-pointer select-none transition-colors flex-shrink-0 border ${
                  active
                    ? 'bg-[#162033] text-white border-emerald-500/40 shadow-xs'
                    : 'bg-transparent text-gray-400 hover:text-gray-200 hover:bg-gray-800/60 border-transparent'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    tab.isConnected
                      ? 'bg-emerald-400 animate-pulse'
                      : 'bg-gray-600'
                  }`}
                />
                <span className="truncate max-w-[110px] sm:max-w-[140px]">
                  {tab.connectedLabel ? `${tab.title} · ${tab.connectedLabel}` : tab.title}
                </span>
                {tabs.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => handleCloseTab(e, tab.id)}
                    title={`Close ${tab.title}`}
                    className="ml-0.5 p-0.5 rounded text-gray-500 hover:text-rose-400 hover:bg-gray-800 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleCreateTerminal}
          className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg bg-primary-600/20 hover:bg-primary-600/35 text-primary-300 border border-primary-500/40 text-[11px] font-mono font-semibold flex-shrink-0 transition-colors"
          title="Open another independent SSH terminal tab"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="sm:hidden">New</span>
          <span className="hidden sm:inline">New Terminal</span>
        </button>
      </div>

      {/* Independent Terminal Tab Panels (kept mounted so background SSH sessions stay alive) */}
      <div className="flex-1 flex flex-col min-h-0 relative">
        {tabs.map((tab) => {
          const isCurrent = tab.id === activeTabId;
          return (
            <div
              key={`${account?.id || 'signed-out'}-${tab.id}`}
              className={
                isCurrent
                  ? 'flex-1 flex flex-col min-h-0'
                  : 'hidden'
              }
            >
              <TerminalTabSession
                tabId={tab.id}
                isActive={isCurrent}
                initialCommand={isCurrent ? initialCommand : ''}
                onStatusChange={handleTabStatusChange}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
