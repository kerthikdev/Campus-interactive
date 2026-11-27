import React, { useState, useEffect } from 'react';
import {
  Terminal, Server, Cpu, HardDrive, Shield, Play, RotateCcw,
  CheckCircle2, AlertCircle, BookOpen, Layers, Users, Zap,
  ExternalLink, Sparkles, Activity, FileText
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { UbuntuTerminal } from '../components/sandbox/UbuntuTerminal';
import { ubuntuSandbox, ProcessItem, ServiceItem } from '../lib/ubuntuSandbox';

interface LabScenario {
  id: string;
  module: string;
  title: string;
  description: string;
  commands: string[];
}

const LAB_SCENARIOS: LabScenario[] = [
  {
    id: 'sc-1',
    module: 'Module 1: Users & Groups',
    title: 'Enterprise User Onboarding & Group Security',
    description: 'Create a developer account, assign secondary sudo group, and inspect credential databases.',
    commands: [
      'whoami',
      'sudo useradd -m -s /bin/bash developer1',
      'sudo usermod -aG sudo developer1',
      'id developer1',
      'cat /etc/passwd | grep developer1'
    ]
  },
  {
    id: 'sc-2',
    module: 'Module 3: Permissions & ACLs',
    title: 'POSIX ACL Delegation & Octal Permissions',
    description: 'Configure least-privilege discretionary access control and POSIX ACLs on enterprise shares.',
    commands: [
      'ls -ld /var/projects/finances',
      'sudo chmod 750 /var/projects/finances',
      'sudo setfacl -m u:developer:rwx /var/projects/finances',
      'getfacl /var/projects/finances'
    ]
  },
  {
    id: 'sc-3',
    module: 'Module 4: Process Management',
    title: 'Live Process Triage, Nice Priority & Signals',
    description: 'Isolate CPU-intensive background jobs, inspect process table, adjust nice values and terminate safely.',
    commands: [
      'ps aux --sort=-%cpu | head -n 5',
      'nice -n 10 sleep 500 &',
      'jobs',
      'renice 15 -p 2456',
      'kill -TERM 2456'
    ]
  },
  {
    id: 'sc-4',
    module: 'Module 4: Systemd Services',
    title: 'Deploying & Managing a Python Systemd Service',
    description: 'Inspect custom daemon unit files, start background application, and verify journalctl logs.',
    commands: [
      'cat /opt/myapp/app.py',
      'sudo systemctl daemon-reload',
      'sudo systemctl start myapp',
      'sudo systemctl status myapp',
      'journalctl -u myapp -n 10'
    ]
  }
];

export function SandboxPage() {
  const [activeScenario, setActiveScenario] = useState<LabScenario>(LAB_SCENARIOS[2]); // Default Module 4
  const [injectedCommand, setInjectedCommand] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'scenarios' | 'processes' | 'services'>('scenarios');
  const [processesList, setProcessesList] = useState<ProcessItem[]>(ubuntuSandbox.processes);
  const [servicesList, setServicesList] = useState<ServiceItem[]>(Array.from(ubuntuSandbox.services.values()));

  useEffect(() => {
    const unsub = ubuntuSandbox.subscribe(() => {
      setProcessesList([...ubuntuSandbox.processes]);
      setServicesList(Array.from(ubuntuSandbox.services.values()));
    });
    return unsub;
  }, []);

  const handleRunCommand = (cmd: string) => {
    setInjectedCommand(cmd);
  };

  const handleRunAllScenarioCommands = async () => {
    for (const cmd of activeScenario.commands) {
      ubuntuSandbox.execute(cmd);
    }
    setInjectedCommand('echo "=== Scenario automated execution completed successfully ==="');
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto pb-10">
      {/* Top Hero VM Banner */}
      <div className="relative rounded-2xl bg-gradient-to-r from-gray-900 via-primary-950 to-indigo-950 p-6 sm:p-8 text-white shadow-lg border border-primary-900/50 overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 w-64 h-64 rounded-full bg-primary-500/10 blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold text-xs border border-emerald-500/30 flex items-center gap-1.5 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                UBUNTU 24.04 LTS ONLINE
              </span>
              <Badge variant="purple" className="text-xs">
                Kernel 6.8.0-45-generic
              </Badge>
              <Badge variant="info" className="text-xs">
                Cloud VM IP: 10.0.4.15
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              Interactive Ubuntu Linux Cloud Sandbox
            </h1>
            <p className="text-sm text-gray-300 mt-1 max-w-2xl leading-relaxed">
              Fully interactive Linux terminal environment with real-time process management, user administration, POSIX ACL file systems, and systemd daemons.
            </p>
          </div>

          {/* Real-Time VM Metrics Cards */}
          <div className="grid grid-cols-3 sm:flex items-center gap-2 sm:gap-3 w-full lg:w-auto">
            <div className="px-2.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl bg-black/40 border border-gray-800 text-center sm:min-w-[100px] shadow-inner">
              <div className="flex items-center justify-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs text-gray-400 font-bold uppercase mb-0.5">
                <Cpu className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-primary-400" /> CPU
              </div>
              <div className="text-sm sm:text-lg font-semibold text-emerald-400">12.5%</div>
              <span className="text-[10px] text-gray-500 font-mono">4 vCPUs</span>
            </div>

            <div className="px-2.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl bg-black/40 border border-gray-800 text-center sm:min-w-[100px] shadow-inner">
              <div className="flex items-center justify-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs text-gray-400 font-bold uppercase mb-0.5">
                <Activity className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-indigo-400" /> RAM
              </div>
              <div className="text-sm sm:text-lg font-semibold text-indigo-300">1.8 GB</div>
              <span className="text-[10px] text-gray-500 font-mono">/ 8.0 GB</span>
            </div>

            <div className="px-2.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl bg-black/40 border border-gray-800 text-center sm:min-w-[100px] shadow-inner">
              <div className="flex items-center justify-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs text-gray-400 font-bold uppercase mb-0.5">
                <HardDrive className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-amber-400" /> Disk
              </div>
              <div className="text-sm sm:text-lg font-semibold text-amber-300">32%</div>
              <span className="text-[10px] text-gray-500 font-mono">12.5 / 40G</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Workspace: 8 Cols Terminal + 4 Cols Lab Control Center */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Terminal Screen (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          <UbuntuTerminal
            initialCommand={injectedCommand}
            heightClass="h-[420px] sm:h-[500px] lg:h-[560px]"
            className="w-full shadow-lg"
          />

          {/* Terminal Footer Tips */}
          <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-800 flex items-center justify-between text-xs text-gray-600 dark:text-gray-400 flex-wrap gap-2">
            <span className="flex items-center gap-1.5">
              <span className="font-bold text-gray-900 dark:text-white">Pro Tip:</span>
              Use <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 rounded font-mono text-[10px] font-bold">↑</kbd> <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 rounded font-mono text-[10px] font-bold">↓</kbd> for command history, <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 rounded font-mono text-[10px] font-bold">Tab</kbd> for autocomplete, and <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 rounded font-mono text-[10px] font-bold">Ctrl+C</kbd> to interrupt.
            </span>
            <span className="text-emerald-600 font-bold">Root Privileges Permitted</span>
          </div>
        </div>

        {/* Lab Scenarios & State Inspector (4 Cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Tabs Selector */}
          <div className="flex items-center gap-1 p-1 bg-gray-100 dark:bg-gray-800/80 rounded-2xl border border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setActiveTab('scenarios')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'scenarios'
                  ? 'bg-white dark:bg-gray-900 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
              }`}
            >
              Lab Scenarios
            </button>
            <button
              onClick={() => setActiveTab('processes')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'processes'
                  ? 'bg-white dark:bg-gray-900 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
              }`}
            >
              Processes ({processesList.length})
            </button>
            <button
              onClick={() => setActiveTab('services')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'services'
                  ? 'bg-white dark:bg-gray-900 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
              }`}
            >
              Services ({servicesList.length})
            </button>
          </div>

          {/* TAB 1: Hands-On Lab Scenarios */}
          {activeTab === 'scenarios' && (
            <div className="space-y-4">
              <Card className="border border-gray-200 dark:border-gray-800 shadow-sm rounded-2xl">
                <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      Guided Hands-On Labs
                    </h3>
                    <Badge variant="success" className="text-[10px]">Ready</Badge>
                  </div>
                </CardHeader>

                <CardBody className="p-4 space-y-3">
                  {/* Scenario Dropdown / Selection Buttons */}
                  <div className="space-y-2">
                    {LAB_SCENARIOS.map((sc) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => setActiveScenario(sc)}
                        className={`w-full text-left p-3 rounded-xl border transition-all ${
                          activeScenario.id === sc.id
                            ? 'bg-primary-50/80 dark:bg-primary-950/40 border-primary-500 text-primary-950 dark:text-primary-100 ring-1 ring-primary-500 font-bold'
                            : 'bg-white dark:bg-gray-800/60 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300'
                        }`}
                      >
                        <div className="text-[10px] text-primary-600 dark:text-primary-400 font-semibold uppercase tracking-wider">
                          {sc.module}
                        </div>
                        <div className="text-xs font-bold mt-0.5 truncate">
                          {sc.title}
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Active Scenario Details & Step Runner */}
                  <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-gray-100 dark:border-gray-700/80 space-y-3 mt-4">
                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed font-medium">
                      {activeScenario.description}
                    </p>

                    <div className="space-y-1.5">
                      <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                        Scenario Commands:
                      </div>
                      {activeScenario.commands.map((cmd, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 rounded-lg bg-gray-900 text-emerald-400 font-mono text-[11px] group border border-gray-800"
                        >
                          <span className="truncate">{cmd}</span>
                          <button
                            type="button"
                            onClick={() => handleRunCommand(cmd)}
                            className="p-1 rounded bg-gray-800 hover:bg-primary-600 hover:text-white text-gray-300 transition-colors flex items-center gap-1 text-[10px] font-sans flex-shrink-0"
                            title="Run command in terminal"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Run</span>
                          </button>
                        </div>
                      ))}
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleRunAllScenarioCommands}
                      className="w-full text-xs py-2 flex items-center justify-center gap-2 font-bold shadow-sm mt-2"
                    >
                      <Zap className="w-3.5 h-3.5 fill-current" />
                      <span>Execute Full Lab Sequence</span>
                    </Button>
                  </div>
                </CardBody>
              </Card>
            </div>
          )}

          {/* TAB 2: Live Processes Table */}
          {activeTab === 'processes' && (
            <Card className="border border-gray-200 dark:border-gray-800 shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="p-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-900 dark:text-white flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-primary-600" /> Process Table (ps)
                  </h3>
                  <span className="text-[10px] font-mono text-gray-400">Live VM</span>
                </div>
              </CardHeader>
              <div className="divide-y divide-gray-100 dark:divide-gray-800 max-h-[500px] overflow-y-auto font-mono text-xs">
                {processesList.map(proc => (
                  <div key={proc.pid} className="p-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-primary-600 text-[11px]">PID {proc.pid}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 font-sans">
                          {proc.user}
                        </span>
                        <span className={`text-[9px] font-bold px-1 rounded ${proc.stat === 'R' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                          {proc.stat}
                        </span>
                      </div>
                      <div className="text-gray-900 dark:text-gray-200 truncate mt-1 text-[11px]">
                        {proc.command}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRunCommand(`kill -TERM ${proc.pid}`)}
                      className="px-2 py-1 rounded bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-600 dark:bg-rose-950/40 text-[10px] font-sans font-bold transition-colors flex-shrink-0"
                      title="Send SIGTERM"
                    >
                      Kill
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* TAB 3: Systemd Services Table */}
          {activeTab === 'services' && (
            <Card className="border border-gray-200 dark:border-gray-800 shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="p-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-900 dark:text-white flex items-center gap-1.5">
                    <Server className="w-4 h-4 text-emerald-600" /> Systemd Units
                  </h3>
                  <span className="text-[10px] font-mono text-gray-400">systemctl</span>
                </div>
              </CardHeader>
              <div className="divide-y divide-gray-100 dark:divide-gray-800 max-h-[500px] overflow-y-auto text-xs">
                {servicesList.map(svc => (
                  <div key={svc.name} className="p-3.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold font-mono text-gray-900 dark:text-white text-xs">{svc.name}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        svc.activeState.startsWith('active')
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                      }`}>
                        {svc.activeState}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">{svc.description}</p>
                    <div className="flex items-center gap-2 pt-1">
                      {svc.activeState.startsWith('active') ? (
                        <button
                          onClick={() => handleRunCommand(`sudo systemctl stop ${svc.name}`)}
                          className="px-2.5 py-1 rounded bg-gray-100 hover:bg-rose-600 hover:text-white text-gray-700 text-[10px] font-semibold transition-colors"
                        >
                          Stop
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRunCommand(`sudo systemctl start ${svc.name}`)}
                          className="px-2.5 py-1 rounded bg-primary-600 hover:bg-primary-700 text-white text-[10px] font-semibold transition-colors"
                        >
                          Start
                        </button>
                      )}
                      <button
                        onClick={() => handleRunCommand(`sudo systemctl restart ${svc.name}`)}
                        className="px-2.5 py-1 rounded bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-[10px] font-semibold transition-colors"
                      >
                        Restart
                      </button>
                      <button
                        onClick={() => handleRunCommand(`systemctl status ${svc.name}`)}
                        className="px-2.5 py-1 rounded bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-[10px] font-semibold transition-colors"
                      >
                        Status
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

