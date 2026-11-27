import { linuxAssignmentPack, type LinuxAssignment } from './linuxAssignmentsData';
import { linuxPracticalWorkbook, type PracticalTask } from './linuxPracticalTasksData';

export interface ModuleActivitiesResult {
  assignments: LinuxAssignment[];
  tasks: PracticalTask[];
}

/**
 * Registry for custom activities across all tracks.
 * When custom content is supplied for any track (c2-c20), it can be registered here.
 */
const customTrackActivities: Record<string, Record<number, ModuleActivitiesResult>> = {};

export function registerCustomTrackActivities(
  courseId: string,
  moduleOrder: number,
  activities: ModuleActivitiesResult
) {
  if (!customTrackActivities[courseId]) {
    customTrackActivities[courseId] = {};
  }
  customTrackActivities[courseId][moduleOrder] = activities;
}

/**
 * Generates tailored standard assignments and practical tasks for any course module
 * when custom content has not yet been registered.
 */
function generateDefaultModuleActivities(
  courseId: string,
  moduleOrder: number,
  moduleTitle: string,
  courseTitle: string
): ModuleActivitiesResult {
  const cleanModTitle = moduleTitle.replace(/^\d+[\.\s\-]+/, '').trim() || `Module ${moduleOrder}`;
  const trackName = courseTitle || 'DevOps';
  const prefix = `${courseId}_m${moduleOrder}`;

  const assignments: LinuxAssignment[] = [
    {
      id: `${prefix}_asgn_1`,
      code: `${moduleOrder}.1`,
      title: `Assignment ${moduleOrder}.1 – ${cleanModTitle}: Core Architecture & Setup`,
      scenario: `You are a DevOps engineer deploying and configuring ${cleanModTitle} as part of the ${trackName} infrastructure. Establish the base environment and enforce security and stability requirements.`,
      difficulty: 'easy',
      assignedDate: '2026-11-02',
      dueDate: '2026-11-05',
      dueWindow: '3 days',
      tasks: [
        `Review the official architectural requirements and prerequisites for ${cleanModTitle}.`,
        `Set up the baseline configuration files and verify syntax or schema correctness.`,
        `Run operational health checks and document connection or process states.`,
        `Verify error-handling by simulating one missing dependency or invalid parameter.`,
        `Produce an execution log with standard output and exit status.`
      ]
    },
    {
      id: `${prefix}_asgn_2`,
      code: `${moduleOrder}.2`,
      title: `Assignment ${moduleOrder}.2 – ${cleanModTitle}: Automated Operations & Integration`,
      scenario: `Automate repetitive administration tasks for ${cleanModTitle}. Build reproducible scripts or deployment manifests that integrate with other DevOps workflow components.`,
      difficulty: 'medium',
      assignedDate: '2026-11-06',
      dueDate: '2026-11-09',
      dueWindow: '3 days',
      tasks: [
        `Create a version-controlled manifest or configuration script for ${cleanModTitle}.`,
        `Implement idempotency so re-applying the configuration causes zero unintended drift.`,
        `Configure structured logging or metrics instrumentation for the component.`,
        `Execute automated validation tests and confirm expected service behavior.`,
        `Submit a repository pull request containing commands, outputs, and documentation.`
      ]
    },
    {
      id: `${prefix}_asgn_3`,
      code: `${moduleOrder}.3`,
      title: `Assignment ${moduleOrder}.3 – ${cleanModTitle}: Production Troubleshooting & Incident Recovery`,
      scenario: `An alert fired indicating degraded performance or failures in ${cleanModTitle}. Investigate the system state, determine root cause, remediate the fault, and document a postmortem.`,
      difficulty: 'hard',
      assignedDate: '2026-11-10',
      dueDate: '2026-11-14',
      dueWindow: '4 days',
      tasks: [
        `Inspect diagnostic logs, telemetry, and system events to isolate the fault domain.`,
        `Identify whether the failure originated from network, permissions, resource saturation, or syntax.`,
        `Apply a non-destructive remediation patch and verify service recovery.`,
        `Implement a preventative monitoring check to catch this regression in advance.`,
        `Document the incident timeline, root cause analysis (RCA), and remediation steps.`
      ]
    }
  ];

  const tasks: PracticalTask[] = [
    {
      id: `${prefix}_ptask_1`,
      taskNum: 1,
      title: `Task 1: Baseline Environment Provisioning & Verification`,
      scenario: `Initialize and inspect the environment for ${cleanModTitle} in your lab VM or container.`,
      requirements: [
        `Check prerequisites and installed tool versions.`,
        `Initialize the primary workspace and write initial configuration.`,
        `Verify syntax and daemon/service state.`
      ],
      expectedOutput: `# Status Check\nService/Tool: ${trackName} - ${cleanModTitle}\nStatus: Active / Ready\nExit code: 0`
    },
    {
      id: `${prefix}_ptask_2`,
      taskNum: 2,
      title: `Task 2: Configuration Hardening & Constraint Verification`,
      scenario: `Apply least-privilege permissions, security parameters, and resource boundaries to ${cleanModTitle}.`,
      requirements: [
        `Restrict access credentials and enforce file permissions.`,
        `Set memory/CPU or connection limits to prevent resource exhaustion.`,
        `Confirm non-root execution and boundary enforcement.`
      ],
      expectedOutput: `# Security & Limit Audit\nUser: Non-root / Service Account\nResource Bounds: Enforced\nPermission check: Passed`
    },
    {
      id: `${prefix}_ptask_3`,
      taskNum: 3,
      title: `Task 3: Controlled Fault Simulation & Diagnostics`,
      scenario: `Simulate an outage (such as port conflict, network partition, or permission denial) and gather diagnostic output.`,
      requirements: [
        `Trigger the failure scenario intentionally in your sandbox.`,
        `Run diagnostic inspection tools to capture error logs and stack traces.`,
        `Pinpoint the exact error code or failing syscall.`
      ],
      expectedOutput: `# Diagnostic Output\nError detected: [ERR_FAULT_SIMULATED]\nLog inspection: Identified root cause at line/port\nVerification: Diagnostics successfully captured`
    },
    {
      id: `${prefix}_ptask_4`,
      taskNum: 4,
      title: `Task 4: Recovery, Validation & Verification Run`,
      scenario: `Restore the environment to a healthy state, run the end-to-end verification suite, and produce clean proof of work.`,
      requirements: [
        `Apply the fix and restart/reload the component cleanly.`,
        `Execute automated validation tests or smoke probes.`,
        `Capture terminal output demonstrating 100% healthy status.`
      ],
      expectedOutput: `# End-to-End Validation\nAll tests passed: 4/4\nHealth check: HTTP 200 / Status OK\nResult: Production Ready`
    }
  ];

  return { assignments, tasks };
}

/**
 * Retrieves the 3 assignments and 4 practical tasks for any course module.
 * If courseId is 'c1' (Linux), returns the curated 48-assignment pack and 64-task workbook.
 * For any other course (c2-c20), returns custom registered activities or topic-tailored activities.
 */
export function getTrackActivities(
  courseId: string,
  moduleOrder: number,
  moduleTitle: string,
  courseTitle: string = 'DevOps'
): ModuleActivitiesResult {
  // 1. Linux c1 course: return curated pack
  if (courseId === 'c1' || courseId === 'linux' || !courseId) {
    const modAsgns = linuxAssignmentPack.find(m => m.moduleNum === moduleOrder)?.assignments || [];
    const modTasks = linuxPracticalWorkbook.find(m => m.moduleNum === moduleOrder)?.tasks || [];
    return {
      assignments: modAsgns.length > 0 ? modAsgns : generateDefaultModuleActivities('c1', moduleOrder, moduleTitle, courseTitle).assignments,
      tasks: modTasks.length > 0 ? modTasks : generateDefaultModuleActivities('c1', moduleOrder, moduleTitle, courseTitle).tasks
    };
  }

  // 2. Custom registered activities for this track & module
  if (customTrackActivities[courseId]?.[moduleOrder]) {
    return customTrackActivities[courseId][moduleOrder];
  }

  // 3. Structured topic-tailored activities for other tracks (c2-c20)
  return generateDefaultModuleActivities(courseId, moduleOrder, moduleTitle, courseTitle);
}
