// CI/CD topics 6–10 use the same checkout example across different tools.
import { e, lesson, n } from './_kit.js';
// All Part 2 stories use three columns in two rows, with an authored path per beat.
import { story } from './_story.js';
import { commands, toolGuides } from './_tools-guides.js';
import { githubActionsCommands, githubActionsSnippets, githubActionsYaml } from './_github-actions-guides.js';
import { gitlabCommands, gitlabSnippets, gitlabYaml } from './_gitlab-ci-guides.js';
import { otherToolsCommands, otherToolsSnippets, otherToolsYaml } from './_other-tools-guides.js';

const slots = {
  A: [-236, -108], B: [0, -108], C: [236, -108],
  D: [-236, 108], E: [0, 108], F: [236, 108],
};

const workflowSlots = {
  A: [-230, -105], B: [0, -105], C: [230, -105],
  F: [230, 105], E: [0, 105], D: [-230, 105],
};

const TOOL_COMPARISON = {
  columns: ['Tool', 'Configuration', 'Runner term', 'Reuse', 'Hosting'],
  rows: [
    ['CircleCI', '.circleci/config.yml', 'Executor or runner', 'Orbs and reusable commands', 'CircleCI Cloud or self-hosted CircleCI Server'],
    ['Azure Pipelines', 'azure-pipelines.yml', 'Agent', 'YAML templates', 'Azure DevOps Services or self-hosted Azure DevOps Server'],
    ['Bitbucket Pipelines', 'bitbucket-pipelines.yml', 'Runner', 'YAML anchors and aliases', 'Bitbucket Cloud'],
    ['Tekton', 'Task and Pipeline manifests', 'TaskRun Pod', 'Reusable Tasks', 'Kubernetes'],
    ['Argo Workflows', 'Workflow manifest', 'Workflow Pod', 'WorkflowTemplate', 'Kubernetes'],
  ],
};

function toolsLesson(metadata, definitions, workflowGuides = { commands: githubActionsCommands, yaml: githubActionsYaml }) {
  const nodes = {};
  const nodeNotes = {};
  const steps = definitions.map(({ nodes: scene, links, frames, comparison, workflow, ...spec }, index) => {
    const id = (slot) => `step${index + 1}${slot}`;
    const layout = workflow ? workflowSlots : slots;
    const catalog = workflow ? workflowGuides.commands : commands;
    for (const [slot, [kind, label, explanation, labelLines, platform]] of Object.entries(scene)) {
      nodes[id(slot)] = n(kind, label, ...layout[slot], platform, labelLines ? { labelLines } : undefined);
      nodeNotes[id(slot)] = explanation;
    }
    const connect = ([from, to, label]) => e(id(from), id(to), label);
    const step = story({
      ...spec,
      commands: workflow ? Object.fromEntries(Object.values(catalog)) : toolGuides,
      transcriptContext: 'Example output · checkout 1.4.1 · Asha and Ben',
      links: links.filter((link) => !link[3]).map(connect),
      frames: frames.map(([label, status, caption, shown, active, role, command, output, state, omitted = []], beat) => ({
        label, status, caption, role,
        show: Array.from(shown, id),
        ...(active.length === 1 ? { focus: id(active) } : { path: Array.from(active, id) }),
        state,
        states: Object.fromEntries(omitted.map(slot => [id(slot), 'omitted'])),
        extraEdges: links.filter((link) => link[3] === label).map(connect),
        command: catalog[command][0],
        time: workflow?.beats[beat][0],
        event: workflow?.beats[beat][1],
        output,
      })),
    });
    if (workflow) {
      step.nodeYaml = {};
      if (workflow.extraKeys) {
        step.configGuide = Object.fromEntries(workflow.extraKeys.map(key => [key, workflowGuides.yaml[key]]));
      }
      for (const [beat, frame] of [step, ...step.reveal].entries()) {
        const [, , key, lines, highlighted, file = workflow.file] = workflow.beats[beat];
        if (key) step.nodeYaml[frame.show.at(-1)] = { key, explanation: workflowGuides.yaml[key] };
        const panel = frame.panels[0];
        if (file) panel.title = `Example transcript · ${file}`;
        if (!lines) continue;
        const transcriptTail = Math.max(2, panel.lines.length - (6 - lines.length));
        panel.lines = [...panel.lines.slice(0, 2), ...lines, ...panel.lines.slice(transcriptTail)];
        if (!file) panel.title = 'Example transcript · YAML excerpt';
        panel.highlights = highlighted.map(line => line + 2);
      }
    }
    return comparison ? { ...step, comparison } : step;
  });
  return lesson({ ...metadata, nodes, nodeNotes, steps, interactiveDiagram: true });
}

export default {
  jenkins: toolsLesson({
    subtitle: 'The long-standing, self-hosted CI server: a controller that schedules, agents that build, and a Jenkinsfile that lives in your repository.',
    minutes: 12,
    learn: [
      { text: 'Controller, agents and plugins', at: 0 },
      { text: 'Install Jenkins and unlock it', at: 1 },
      { text: 'Declarative Jenkinsfile', at: 2 },
      { text: 'Agents and labels', at: 3 },
      { text: 'Credentials without leaks', at: 4 },
      { text: 'Shared libraries', at: 5 },
    ],
  }, [
    {
      short: "Overview", tag: "setup", title: "Jenkins architecture",
      event: "Webhook",
      body: [
        "Jenkins divides work between a controller, which stores job definitions and schedules work, and agents, which run commands in workspaces. Plugins supply capabilities such as Git branch discovery and Docker Pipeline agents.",
        "Jenkins is self-hosted, so Asha and Ben own controller health, plugin updates and agent capacity. In this example, heavy checkout 1.4.1 builds move to a Linux agent so the controller can keep responding while tests run.",
      ],
      note: ["key", "Controller schedules, agents execute. Set built-in executors to zero when the work can move to agents."],
      changes: [["+", "Separate checkout execution from controller scheduling"]],
      nodes: {
        A: ["file", "Checkout repo", "Asha’s push supplies the revision and a configured Git webhook starts the scheduling flow."],
        B: ["server", "Controller", "The controller receives job requests, stores configuration and schedules the eligible executor."],
        C: ["queue", "Job queue", "The waiting queue records why work has not found a suitable executor yet."],
        F: ["worker", "Linux agent", "An available agent with the linux label runs checkout using its own executor and workspace."],
        E: ["log", "Job result", "The run sends its test result and console information back to Jenkins."],
      },
      links: [["A", "B", "webhook"], ["B", "C", "enqueue"], ["C", "F", "assign"], ["F", "E", "report"]],
      frames: [
        ["Error", "UI stalled", "A checkout build on the built-in node overloads the controller and slows the dashboard.", "B", "B", "Built-in node busy", "computers", ["! Example build pressure: controller saturated"], "down"],
        ["Hook", "Push received", "Asha pushes the cart fix and the configured webhook reaches the Jenkins controller.", "AB", "AB", "Event accepted", "computers", ["# Webhook received for checkout 1.4.1"], "ok"],
        ["Queue", "Job queued", "The controller queues the checkout job for an executor with the linux label.", "ABC", "BC", "Waiting for linux", "queue", ["{\"items\":[{\"why\":\"Waiting for an executor\"}]}"], "ok"],
        ["Match", "Agent found", "Jenkins matches the required label to an online Linux agent with available capacity.", "ABCF", "CF", "Linux executor", "computers", ["{\"computer\":[{\"displayName\":\"linux-agent-1\",\"offline\":false}]}"], "ok"],
        ["Run", "Tests running", "The agent runs the checkout test script in its workspace.", "ABCF", "F", "Checkout workspace", "npmTest", ["Test suite started on linux-agent-1"], "ok"],
        ["Report", "Result saved", "The agent returns the test result, and the controller records it on the run.", "ABCFE", "FE", "Run passed", "npmTest", ["PASS cart survives refresh"], "ok"],
      ],
    },
    {
      short: "Install", tag: "technique", title: "Installing Jenkins",
      event: "Local Docker",
      body: [
        "The official Jenkins LTS container is a quick local setup, with Java bundled in the selected image. Put <code>/var/jenkins_home</code> on a named volume so replacing a container keeps job and plugin data.",
        "First startup opens a setup wizard. Read the one-time unlock password locally, choose the plugins you need, and create an administrator. Later, verify the dashboard and installed jobs after a restart and keep a separate backup of the volume.",
      ],
      note: ["key", "Jenkins state lives in its home volume. Back it up independently of the container."],
      changes: [["+", "Store Jenkins home on a named volume"], ["+", "Verify the controller retains jobs after restart"]],
      nodes: {
        A: ["storage", "Home volume", "The named volume stores the controller’s configuration, jobs and plugins outside the container lifecycle."],
        B: ["container", "Jenkins LTS", "The local LTS image starts the Jenkins controller and maps port 8080 on loopback."],
        C: ["auth", "Unlock wizard", "The first-start wizard uses a private bootstrap password to begin account and plugin setup."],
        F: ["pkg", "Plugin setup", "The administrator chooses which plugins to install, including the ones used by later examples."],
        E: ["server", "Job dashboard", "The dashboard and read-only job API show which jobs remain after the restart."],
      },
      links: [["A", "B", "mount"], ["B", "C", "start"], ["C", "F", "unlock"], ["F", "E", "load"]],
      frames: [
        ["Error", "Jobs missing", "Ben recreates a disposable controller without a persistent Jenkins home mount and the old jobs are gone.", "B", "B", "No home mount", "jenkinsLogs", ["! Dashboard no longer lists checkout"], "down"],
        ["Volume", "Home ready", "Asha creates a named Jenkins home volume before starting the replacement lab controller.", "A", "A", "Persistent volume", "jenkinsVolume", ["jenkins_home"], "ok"],
        ["Start", "LTS running", "The image starts on loopback with jenkins_home mounted at the controller’s data path.", "AB", "AB", "Home mounted", "jenkinsRun", ["Example container ID: 2d309c4f07be"], "ok"],
        ["Unlock", "Wizard open", "Read the private bootstrap password from the local setup output and unlock the wizard in the browser.", "ABC", "BC", "Password private", "jenkinsLogs", ["# Setup password omitted from lesson output"], "ok"],
        ["Plugins", "Setup done", "Choose the needed plugins and create the administrator before opening the dashboard.", "ABCF", "CF", "Plugins selected", "jenkinsLogs", ["INFO: Jenkins is fully up and running"], "ok"],
        ["Check", "Jobs retained", "Restart the lab controller and confirm its configured checkout job still appears.", "ABCFE", "FE", "Checkout retained", "jenkinsRestart", ["jenkins", "# Dashboard after restart: checkout is present"], "ok"],
      ],
    },
    {
      short: "Jenkinsfile", tag: "technique", title: "Version the pipeline with a Jenkinsfile",
      event: "Branch update",
      body: [
        "A Declarative Jenkinsfile describes the agent, stages, steps and conditions. In a Multibranch Pipeline, branch indexing discovers branches containing that file, so checkout can use the code and pipeline definition from the same revision.",
        "Asha and Ben review the Jenkinsfile in Git. Build installs dependencies, Test runs the checkout suite, and Deploy runs from main in this multibranch example. A pipeline-level <code>post</code> block reports failed runs.",
      ],
      note: ["key", "Review the Jenkinsfile with the code, including changes that alter deployment conditions."],
      changes: [["+", "Version Build, Test and Deploy with checkout"], ["+", "Gate deploy by branch and report failures"]],
      nodes: {
        A: ["file", "Jenkinsfile", "The reviewed repository file describes the checkout agent, stages, branch condition and failure handling."],
        B: ["server", "Branch scan", "The multibranch job discovers repository branches with a Jenkinsfile and creates corresponding branch jobs."],
        C: ["worker", "Build", "The agent prepares checkout using dependencies recorded in package-lock.json."],
        F: ["worker", "Test", "The test stage runs the regression check and reports a failure before a deployment can start."],
        E: ["gateway", "Deploy gate", "The branch condition admits main for deployment and the post block reports failed builds."],
      },
      links: [["A", "B", "index"], ["B", "C", "load"], ["C", "F", "next"], ["F", "E", "on main"]],
      frames: [
        ["Error", "Edit untracked", "A web-form pipeline edit changes the release sequence without a Git diff for the team to review.", "A", "A", "No review record", "reviewJenkins", ["! Release sequence changed outside Git"], "down"],
        ["Commit", "In Git", "Asha stages the Jenkinsfile and includes it in the reviewed checkout commit.", "A", "A", "Pipeline tracked", "stageJenkins", ["# Staged file: Jenkinsfile"], "ok"],
        ["Scan", "Branch found", "The multibranch job finds the branch Jenkinsfile and schedules it on the configured agent.", "AB", "AB", "Branch indexed", "reviewJenkins", ["# Declarative header fragment: pipeline { agent { label 'linux' } … }"], "ok"],
        ["Build", "Deps ready", "The checkout Build stage installs dependencies from the checked-in lockfile.", "ABC", "BC", "Lockfile used", "npmCi", ["# Jenkinsfile fragment: stage('Build') { steps { sh 'npm ci' } }"], "ok"],
        ["Test", "Tests pass", "The Test stage runs after the Build stage and proves the cart survives refresh.", "ABCF", "CF", "Regression passes", "npmTest", ["# Jenkinsfile fragment: stage('Test') { steps { sh 'npm test' } }"], "ok"],
        ["Gate", "Main approved", "The main-only condition allows Deploy on this run. If a run fails, post records the failure.", "ABCFE", "FE", "Main only", "reviewJenkins", ["# Inside Deploy: when { branch 'main' }", "# Pipeline-level: post { failure { echo 'checkout failed' } }"], "ok"],
      ],
    },
    {
      short: "Agents", tag: "technique", title: "Route work by label and execution image",
      event: "Queued build",
      body: [
        "A Jenkins agent can advertise labels such as linux. A job with a label constraint waits until an online executor matches. Check the queue reason first, since an image declaration alone cannot supply an eligible executor.",
        "The Docker Pipeline plugin can run a stage inside a Node.js 24 image on an agent that can use Docker. A temporary container and a managed cleanup policy keep the checkout build repeatable, while persistent agents need a deliberate workspace cleanup policy.",
      ],
      note: ["key", "Labels route work. Images select the toolchain. Pin a full image digest when byte-for-byte image identity matters."],
      changes: [["+", "Match the checkout job to an eligible Linux executor"], ["+", "Verify the runtime and clear the temporary workspace"]],
      nodes: {
        A: ["queue", "Job queue", "Jenkins holds work here while it waits for suitable executor capacity."],
        B: ["gateway", "Label match", "The linux label routes the checkout job to an agent with the capabilities it requires."],
        C: ["worker", "Linux agent", "An online executor on this agent accepts the job and makes Docker available to the stage."],
        F: ["container", "Node image", "The Node.js 24 container supplies the stage’s runtime through the Docker Pipeline plugin."],
        E: ["file", "Workspace", "The checkout workspace holds transient files during execution and is cleaned according to the lab policy."],
      },
      links: [["A", "B", "requires"], ["B", "C", "select"], ["C", "F", "launch"], ["F", "E", "clean"]],
      frames: [
        ["Error", "No executor", "The queue stalls because no online agent advertises the required linux label.", "AB", "AB", "Label missing", "queue", ["! Waiting for an executor with label linux"], "down"],
        ["Inspect", "Cause found", "Read the queued job’s reason and check the Jenkinsfile label before changing the image.", "AB", "A", "Queue reason", "queue", ["# Jenkinsfile fragment: agent { label 'linux' }"], "ok"],
        ["Match", "Agent online", "Ben adds an online agent with the linux label and Docker available to its executor.", "ABC", "BC", "Linux eligible", "computers", ["{\"computer\":[{\"displayName\":\"linux-agent-1\",\"offline\":false}]}"], "ok"],
        ["Image", "Image added", "The Docker Pipeline plugin creates a Node 24 stage container on the labelled agent.", "ABCF", "CF", "Node 24 image", "reviewJenkins", ["# Stage fragment: agent { docker { image 'node:24'; label 'linux' } }"], "ok"],
        ["Run", "Runtime OK", "The stage checks the runtime which the selected image supplies to checkout.", "ABCF", "F", "Node major 24", "nodeVersion", ["v24.x.y (illustrative)"], "ok"],
        ["Clean", "Files cleared", "The temporary stage container is removed, and the lab’s cleanup policy clears its workspace.", "ABCFE", "FE", "Workspace clean", "npmTest", ["PASS checkout cart", "# Ephemeral build workspace cleared"], "ok"],
      ],
    },
    {
      short: "Credentials", tag: "technique", title: "Protect pipeline credentials",
      event: "Registry token",
      body: [
        "A leaked token remains exposed even after its line is removed. Revoke it, issue a narrowly scoped replacement, and store that replacement as a Jenkins Secret text credential with an ID scoped to the trusted folder.",
        "<code>withCredentials</code> binds an environment variable only within its block. Use a single-quoted Groovy shell string so the shell can expand the variable. Keep tracing off, avoid printing the token, and restrict edits to jobs that can read the credential.",
      ],
      note: ["key", "Masking helps prevent accidental disclosure. Control who edits credentialed jobs and isolate their agents."],
      changes: [["-", "Remove the token literal from the Jenkinsfile"], ["+", "Bind a rotated token only where it is needed"]],
      nodes: {
        A: ["file", "Jenkinsfile", "The source should contain only the credential reference and reviewed logic for the registry request."],
        B: ["auth", "Token rotation", "Revoke the exposed token before issuing a narrowly scoped replacement through the provider."],
        C: ["storage", "Credential store", "The trusted folder stores Secret text under an ID that the checkout job is allowed to use."],
        F: ["worker", "Deploy step", "The trusted agent receives the temporary TOKEN environment variable only inside the binding."],
        E: ["log", "Console log", "The run log shows redacted illustrative output and receives no raw token from the checkout commands."],
        D: ["gateway", "Edit access", "Only trusted maintainers may modify the Jenkinsfile and jobs that are allowed to request credentials."],
      },
      links: [["A", "B", "revoke"], ["B", "C", "store"], ["C", "F", "bind"], ["F", "E", "redact"], ["D", "A", "review"]],
      frames: [
        ["Error", "Token exposed", "A review catches a registry token committed directly in the checkout Jenkinsfile.", "A", "A", "Secret in Git", "reviewJenkins", ["! Token literal detected (value omitted)"], "down"],
        ["Rotate", "Old revoked", "Asha revokes the exposed token and issues a new one with only the required registry access.", "AB", "AB", "Old token revoked", "reviewJenkins", ["# Rotate the token in its issuing service"], "ok"],
        ["Store", "ID ready", "Store the replacement as Secret text scoped to the trusted Jenkins folder.", "ABC", "BC", "Registry token ID", "reviewJenkins", ["# Jenkins credential ID: registry-token"], "ok"],
        ["Bind", "Token scoped", "Bind TOKEN in the credential block and let the shell expand it inside a single-quoted script.", "ABCF", "CF", "Block scope", "reviewJenkins", ["withCredentials([string(credentialsId: 'registry-token', variable: 'TOKEN')]) {", "  sh 'set +x; ./ci/publish-checkout'", "}"], "ok"],
        ["Log", "Log reviewed", "The example publish script reads TOKEN from its environment, and the review finds only redacted output.", "ABCFE", "FE", "Example mask", "reviewJenkins", ["# Example redaction: ****"], "ok"],
        ["Access", "Edits scoped", "Ben restricts job and pipeline edits to trusted maintainers before granting credential access.", "ABCFED", "DA", "Trusted editors", "reviewJenkins", ["# Restrict configuration rights and isolate the agent"], "ok"],
      ],
    },
    {
      short: "Shared libraries", tag: "technique", title: "Share steps through a versioned library",
      event: "Library change",
      body: [
        "Separate copies of build logic can drift when a patch reaches the web project and misses the API project. A Jenkins shared library is a separate Git repository, with reusable global steps under <code>vars/</code>.",
        "Put the checked-out build behavior in <code>vars/buildApp.groovy</code> and load it from Jenkinsfiles by a reviewed version. Test a candidate with both callers, then update their pins together so a shared change has a visible rollout.",
      ],
      note: ["key", "Version shared pipeline code like a dependency and deploy updates through review."],
      changes: [["-", "Replace two drifting copies of checkout test logic"], ["+", "Publish and promote a reviewed library version"]],
      nodes: {
        A: ["file", "Web repo", "The web Jenkinsfile calls the reviewed buildApp step instead of copying its implementation."],
        D: ["file", "API repo", "The API Jenkinsfile loads the same versioned implementation and exercises it with its own checkout tests."],
        B: ["storage", "Library repo", "The repository contains vars/buildApp.groovy and the versions available for callers to select."],
        C: ["file", "Version tag", "The Git tag identifies a candidate revision the library configuration permits callers to load."],
        F: ["worker", "Candidate run", "The shared version is tested in the callers before the team approves the rollout."],
        E: ["gateway", "Version upgrade", "Both callers update their library pins through review after the candidate tests pass."],
      },
      links: [["A", "B", "imports"], ["D", "B", "loads"], ["B", "C", "tag"], ["C", "F", "test"], ["F", "E", "adopt"]],
      frames: [
        ["Error", "Copies drift", "Ben fixes a test in the web copy and the API checkout keeps running the stale workflow.", "AD", "D", "Missed cart fix", "npmTest", ["! API job still runs the old cart test"], "down"],
        ["Extract", "Step shared", "Asha moves the common logic into vars/buildApp.groovy in the library repository.", "ABD", "AB", "Reusable step", "reviewJenkins", ["# Library file: vars/buildApp.groovy"], "ok"],
        ["Tag", "Version tagged", "Tag the reviewed library revision and publish it through the normal library release process.", "ABCD", "BC", "Candidate v2.1", "libraryTag", ["# Example library tag: v2.1"], "ok"],
        ["Import", "Both callers", "The web and API Jenkinsfiles load the pinned library and call the same buildApp step.", "ABCD", "DB", "Same library pin", "reviewJenkins", ["@Library('acme-pipeline@v2.1') _", "buildApp()"], "ok"],
        ["Test", "Candidate green", "Run both callers with the candidate before merging their Jenkinsfile updates.", "ABCDF", "CF", "Both tests pass", "npmTest", ["PASS web checkout", "PASS API checkout"], "ok"],
        ["Roll", "Pin promoted", "Merge the reviewed pin changes so both repositories adopt the verified version deliberately.", "ABCDFE", "FE", "v2.1 adopted", "reviewJenkins", ["# Both callers now pin acme-pipeline@v2.1"], "ok"],
      ],
    },
    {
      short: "Recap", tag: "recap", title: "Recap",
      event: "Checkout release",
      body: [
        "The failed checkout change shows why the Jenkinsfile needs review and an eligible agent. A shell command runs inside its configured stage, while the controller tracks the queue and results.",
        "Use credentials only inside a trusted, scoped block and check out a reviewed version of shared build logic. An approved main-branch run produces the verified checkout 1.4.1 release and a result others can inspect.",
      ],
      note: ["key", "Reviewed code, eligible agent, scoped secret, pinned library, checked result."],
      changes: [["+", "Trace the released checkout revision through the reviewed pipeline"]],
      nodes: {
        A: ["file", "Failed change", "A failing checkout test exposes the cart regression before it reaches production."],
        B: ["file", "Reviewed file", "The Jenkinsfile records what CI will run and which branch can deploy."],
        C: ["worker", "Labelled agent", "An eligible Linux executor runs the tested checkout revision."],
        F: ["auth", "Scoped token", "A trusted step receives a short-lived binding to a restricted credential only while it needs it."],
        E: ["pkg", "Library version", "The reviewed shared step version keeps the build procedure traceable across repositories."],
        D: ["server", "Verified release", "The completed main run shows a green checkout result and the release version."],
      },
      links: [["A", "B", "review"], ["B", "C", "match"], ["C", "F", "bind"], ["F", "E", "use"], ["E", "D", "verify"]],
      frames: [
        ["Error", "Check red", "The first checkout change fails the cart regression test and the release stops.", "A", "A", "Cart test failed", "npmTest", ["! FAIL cart empties after refresh"], "down"],
        ["Review", "File approved", "Asha and Ben review the tracked Jenkinsfile and correct the build inputs.", "AB", "AB", "Tracked config", "reviewJenkins", ["# Reviewed Jenkinsfile for checkout 1.4.1"], "ok"],
        ["Agent", "Agent matched", "The controller assigns the reviewed job to an eligible Linux agent.", "ABC", "BC", "Linux agent", "computers", ["# linux-agent-1 accepted the job"], "ok"],
        ["Bind", "Token scoped", "The trusted release step binds the credential only during the protected stage.", "ABCF", "CF", "Scoped binding", "reviewJenkins", ["# Token remains in the Jenkins credential store"], "ok"],
        ["Library", "Pin loaded", "The job loads the reviewed library version and runs the checkout tests.", "ABCFE", "FE", "Library v2.1", "npmTest", ["PASS cart survives refresh"], "ok"],
        ["Verify", "Deploy green", "The verified main run records the checkout 1.4.1 deploy result.", "ABCFED", "ED", "Release verified", "jenkinsJobs", ["# Example run detail: checkout 1.4.1 deployed from main"], "ok"],
      ],
    },
  ]),

  'github-actions': toolsLesson({
    subtitle: 'Workflows written in YAML inside your repository, triggered by GitHub events and run on hosted runners.',
    minutes: 12,
    learn: [
      { text: 'Event → workflow → job → steps', at: 0 },
      { text: 'Workflow file syntax', at: 1 },
      { text: 'Reuse actions from the Marketplace', at: 2 },
      { text: 'Secrets and environments', at: 3 },
      { text: 'Matrix builds', at: 4 },
      { text: 'Reusable workflows', at: 5 },
    ],
  }, [
    {
      short: "Overview", tag: "setup", title: "Workflows in your repository",
      body: [
        "GitHub Actions reads workflow files from <code>.github/workflows/</code>. A repository event like a pull request starts a run, and each job uses a runner to execute its steps.",
        "Ben’s unchecked merge broke checkout 1.4.1. Asha adds a test workflow, then Ben makes its check required for main. The next failed check becomes visible on the pull request and blocks its merge.",
      ],
      note: ["key", "A workflow reports results. A branch rule enforces them."],
      changes: [["+", "Run checkout checks on pull requests"], ["+", "Require the check before merge"]],
      nodes: {
        A: ["file", "Pull request", "The pull request holds the proposed checkout revision and shows the checks attached to it."],
        B: ["file", "ci.yml", "The tracked workflow file declares the event and test job for checkout."],
        C: ["gateway", "pull_request", "A pull request event creates a workflow run for the proposed change."],
        F: ["worker", "Hosted runner", "A fresh runner takes the job and executes its configured steps."],
        E: ["log", "Check result", "GitHub displays the test job’s result on the pull request."],
        D: ["gateway", "Branch rule", "A required status check blocks merging while the test fails or is missing."],
      },
      links: [["A","B","add"],["B","C","listen"],["C","F","queue"],["F","E","report"],["E","D","require"]],
      workflow: {
        beats: [
          ["2 s", "Merge"],
          ["8 s", "Push", "on", ["on: [pull_request]"], [0]],
          ["13 s", "PR opened", "pull_request", ["on: [pull_request]"], [0]],
          ["24 s", "Job start", "runs-on", ["jobs:", "  test:", "    runs-on: ubuntu-latest"], [2]],
          ["31 s", "Job exit"],
          ["38 s", "Merge gate"],
        ],
      },
      frames: [
        ["Unchecked","Main broken","Ben’s change merged without tests and broke checkout.","A","A","No test check","checks",["! Example: unchecked change broke cart refresh"],"down"],
        ["Add","Configured","Asha adds a workflow under .github/workflows.","AB","AB","Workflow added","checks",["# Example file: .github/workflows/ci.yml"],"ok"],
        ["Event","Queued","A new pull request triggers the workflow.","ABC","BC","Event fired","checks",["checkout / test  pending"],"ok"],
        ["Runner","Running","A fresh runner picks up the job.","ABCF","CF","Runner assigned","checks",["checkout / test  in progress"],"hot"],
        ["Result","Failure caught","The failed test check appears on the pull request.","ABCFE","FE","Failed check","checks",["! checkout / test  fail"],"down"],
        ["Enforce","Protected","A required check blocks the merge until tests pass.","ABCFED","ED","Merge blocked","checks",["# Example: main requires checkout / test"],"ok"],
      ],
    },
    {
      short: "Workflow file", tag: "technique", title: "Workflow syntax",
      body: [
        "A GitHub Actions workflow names its events under <code>on</code> and its jobs under <code>jobs</code>. Each job chooses a runner with <code>runs-on</code> and performs the actions and commands in its <code>steps</code> in order.",
        "Separate jobs can run in parallel. Asha adds <code>needs: test</code> to the deploy job so the checkout test must succeed first. Compare the workflow and its run to see which job finishes before deploy starts.",
      ],
      note: ["key", "Use needs to order jobs."],
      changes: [["+", "Make deploy depend on the test job"], ["+", "Verify job ordering in the run results"]],
      nodes: {
        A: ["server", "Deploy job", "Without a dependency, the deploy job can start while the tests are still running."],
        B: ["file", "on", "The workflow trigger declares which events can start a checkout run."],
        C: ["worker", "test job", "The test job is a named unit of work within the workflow’s jobs mapping."],
        F: ["container", "ubuntu-latest", "The runner label requests a GitHub-hosted Ubuntu runner for the test job."],
        E: ["log", "steps", "The job checks out the revision, configures Node and runs the test commands in order."],
        D: ["gateway", "needs: test", "The deploy job cannot start on this run until the test job succeeds."],
      },
      links: [["A", "B", "declare"], ["B", "C", "define"], ["C", "F", "assign"], ["F", "E", "execute"], ["E", "D", "gate"]],
      workflow: {
        beats: [
          ["2 s", "Deploy start", null, ...githubActionsSnippets.race],
          ["6 s", "Push", "on", ...githubActionsSnippets.trigger],
          ["11 s", "Job queued", "jobs", ...githubActionsSnippets.jobs],
          ["18 s", "Assignment", "runs-on", ...githubActionsSnippets.runner],
          ["27 s", "Step start", "steps", ...githubActionsSnippets.steps],
          ["39 s", "Test passed", "needs", ...githubActionsSnippets.needs],
        ],
      },
      frames: [
        ["Race", "Unsafe order", "Deploy started before the tests finished.", "A", "A", "No dependency", "run", ["! Example: deploy started before test finished"], "down"],
        ["Trigger", "Configured", "The on key declares which events start the workflow.", "AB", "AB", "Push enabled", "workflow", ["# Example workflow registered as ci.yml"], "ok"],
        ["Test", "Queued", "The jobs mapping defines the test job.", "ABC", "BC", "Test defined", "workflow", ["test  queued"], "ok"],
        ["Runner", "Assigned", "The runs-on label selects the hosted Ubuntu runner.", "ABCF", "CF", "Runner selected", "run", ["# Example runner assigned: ubuntu-latest"], "ok"],
        ["Steps", "Running", "Steps check out the code and run the tests in order.", "ABCFE", "FE", "Checkout tests", "run", ["test  in progress"], "hot"],
        ["Order", "Ordered", "Deploy now waits for test to succeed.", "ABCFED", "ED", "After test", "run", ["test  pass", "deploy  started after test"], "ok"],
      ],
    },
    {
      short: "Actions", tag: "technique", title: "Reusing actions",
      body: [
        "An action handles a reusable task inside a job. Checkout places the code in the workspace, setup-node selects Node.js 24 and can cache npm downloads, and upload-artifact saves the build output for inspection or later jobs.",
        "A moving tag can point to different code next time checkout runs. Asha reviews the publisher, code and permissions, then pins each action to the reviewed full SHA. Ben can use the version comment to review later upgrades.",
      ],
      note: ["key", "Use the full commit SHA as the immutable reference. Keep the release tag in a comment and update it through a reviewed pull request."],
      changes: [["-", "Replace moving action references"], ["+", "Review exact versions for checkout, setup and upload"]],
      nodes: {
        A: ["pkg", "Third-party action", "An action executes with the permissions of its job, so a moving tag can alter behavior without a workflow edit."],
        B: ["file", "Action source", "The official repository shows the publisher, entry point, inputs and the code the team needs to review."],
        C: ["file", "actions/checkout", "The checkout action puts the repository’s selected revision on the runner.", ["actions/", "checkout"]],
        F: ["worker", "actions/setup-node", "The setup-node action selects Node.js 24 and can cache npm downloads.", ["actions/", "setup-node"]],
        E: ["pkg", "actions/upload-artifact", "The upload-artifact action stores the checkout build output as a named artifact.", ["actions/", "upload-artifact"]],
        D: ["gateway", "Commit SHA", "The full SHA identifies the reviewed action revision, and the comment records its release version for future reviews."],
      },
      links: [["A", "B", "review"], ["B", "C", "fetch"], ["C", "F", "prepare"], ["F", "E", "save"], ["E", "D", "pin"]],
      workflow: {
        beats: [
          ["4 s", "Job starts"],
          ["12 s", "Review"],
          ["17 s", "Checkout", "actions/checkout", ...githubActionsSnippets.checkout],
          ["22 s", "Runtime setup", "actions/setup-node", ...githubActionsSnippets.setupNode],
          ["36 s", "Artifact upload", "actions/upload-artifact", ...githubActionsSnippets.upload],
          ["48 s", "Pins recorded", "uses", ...githubActionsSnippets.pins],
        ],
      },
      frames: [
        ["Moving ref", "Unexpected change", "A moved tag changed what the job runs.", "A", "A", "Tag moved", "test", ["! Example: the action no longer behaves as reviewed"], "down"],
        ["Review", "Reviewed", "Check the publisher, source and requested permissions.", "AB", "AB", "Source reviewed", "test", ["# Check the official action repository and permission requirements"], "ok"],
        ["Checkout", "Checked out", "Place the repository on the runner.", "ABC", "BC", "Revision fetched", "test", ["# Example: checkout revision is present"], "ok"],
        ["Setup", "Ready", "Select Node.js 24 and cache npm downloads.", "ABCF", "CF", "Node 24 ready", "test", ["# Setup caches npm downloads for the checkout lockfile"], "ok"],
        ["Upload", "Uploaded", "Save the build output for later jobs.", "ABCFE", "FE", "Build stored", "test", ["# Example artifact: checkout-1.4.1"], "ok"],
        ["Pin", "Pinned", "Pin each reviewed action to its full commit SHA.", "ABCFED", "ED", "Exact revisions", "test", ["# Example: reviewed v6.0.0 commits recorded"], "ok"],
      ],
    },
    {
      short: "Secrets", tag: "technique", title: "Secrets and environments",
      body: [
        "Fork pull request workflows typically receive a read-only GitHub token and no deployment secrets. Checkout checks run without deployment credentials. A separate job runs trusted code and receives production secrets only after its environment’s protection rules pass.",
        "On Free, Pro, and Team, GitHub documents required reviewers for public repositories only. Private or internal repositories need Enterprise for that protection rule. Where supported by the cloud provider, OIDC allows approved jobs to request short-lived access.",
      ],
      note: ["key", "Keep untrusted pull request code out of pull_request_target jobs. Prefer OIDC for cloud access."],
      changes: [["+", "Separate fork checks from the trusted deployment job"], ["+", "Gate production access and verify the approved deployment"]],
      nodes: {
        A: ["file", "Fork pull request", "Fork pull request jobs do not receive the example production secret."],
        B: ["worker", "PR checks", "The test job uses read access for checkout and runs without deployment credentials."],
        C: ["auth", "Environment secret", "The production environment supplies the scoped DEPLOY_TOKEN secret to eligible jobs."],
        F: ["gateway", "Required reviewer", "GitHub holds the job until an authorized production reviewer approves the environment deployment."],
        E: ["server", "Deploy job", "The trusted job can receive its production secret and request OIDC access when configured."],
        D: ["log", "Job log", "GitHub masks recognized values in logs, and the workflow avoids printing credentials in the first place."],
      },
      links: [["A", "B", "separate"], ["B", "C", "scope"], ["C", "F", "hold"], ["F", "E", "approve"], ["E", "D", "verify"]],
      workflow: {
        beats: [
          ["3 s", "Fork PR"],
          ["9 s", "PR check", "permissions", ...githubActionsSnippets.prAccess],
          ["16 s", "Secret saved", "secrets", ...githubActionsSnippets.secret],
          ["23 s", "Gate entered", "environment", ...githubActionsSnippets.environment],
          ["35 s", "Approval", "id-token", ...githubActionsSnippets.oidc],
          ["46 s", "Deploy verified"],
        ],
      },
      frames: [
        ["No secret", "Blocked", "A deploy step fails because fork runs get no secrets.", "A", "A", "Secret withheld", "run", ["! Example deploy stopped because DEPLOY_TOKEN is unavailable"], "down"],
        ["Separate", "Safe checks", "Pull request checks run without secrets and with read access.", "AB", "AB", "Read access only", "run", ["# Example PR pipeline runs only checkout checks"], "ok"],
        ["Store", "Stored", "Save DEPLOY_TOKEN in the production environment.", "ABC", "BC", "Secret scoped", "secret", ["# Example secret input is hidden"], "ok"],
        ["Gate", "Waiting", "The trusted deploy job waits for an authorized reviewer.", "ABCF", "CF", "Awaiting approval", "run", ["# Example production reviewer needed"], "hot"],
        ["Approve", "Deploying", "After approval, the trusted deploy job can receive the production secret.", "ABCFE", "FE", "Protected job", "run", ["# Example alternative: cloud role via short-lived OIDC identity"], "ok"],
        ["Mask", "Deployed", "The log masks the value and the deploy result is checked.", "ABCFED", "ED", "Redacted result", "run", ["# Example redaction: ****", "deploy  success"], "ok"],
      ],
    },
    {
      short: "Matrix", tag: "technique", title: "Matrix builds",
      body: [
        "Checkout passes its tests on Node.js 24, but a customer on Node.js 22 hits the cart regression. A matrix expands a single job into one run per supported Node version, so both environments get a check on the same revision.",
        "Set <code>fail-fast: false</code> so a Node 22 failure leaves the Node 24 job running. Asha reads the failing log, corrects the version-specific code, and confirms both required check results before the next merge.",
      ],
      note: ["key", "Test the versions you promise to support."],
      changes: [["+", "Test Node.js 22 and 24 independently"], ["+", "Require both results for the new revision"]],
      nodes: {
        A: ["user", "Customer on Node 22", "The cart regression affects a supported runtime the original workflow did not test."],
        B: ["file", "matrix", "The matrix defines the version inputs that expand into separate test jobs."],
        C: ["worker", "Job 22", "The Node 22 job reproduces the compatibility failure and exposes it in its test log."],
        F: ["worker", "Job 24", "With fail-fast disabled, this job can finish and report even if the Node 22 job fails."],
        E: ["file", "Code fix", "Asha removes the version-specific call so the same cart behavior works on both Node versions."],
        D: ["gateway", "Required checks", "The branch rules require each matrix check to be successful before the revision merges."],
      },
      links: [["A", "B", "expand"], ["B", "C", "test 22"], ["B", "F", "test 24"], ["F", "E", "fix"], ["E", "D", "require"]],
      workflow: {
        beats: [
          ["4 s", "Cart report"],
          ["10 s", "Matrix expanded", "matrix", ...githubActionsSnippets.matrix],
          ["21 s", "Job 22 exit", "matrix.node", ...githubActionsSnippets.matrixVersion],
          ["29 s", "Job 24 exit", "fail-fast", ...githubActionsSnippets.failFast],
          ["36 s", "Fix pushed"],
          ["48 s", "Merge gate"],
        ],
      },
      frames: [
        ["Gap", "Bug escaped", "Tests passed on 24, but checkout fails on 22.", "A", "A", "Node 22 untested", "run", ["! Example: cart refresh fails in Node.js 22"], "down"],
        ["Define", "Configured", "List Node.js 22 and 24 in the matrix.", "AB", "AB", "Two versions", "run", ["# One job per supported runtime"], "ok"],
        ["Node 22", "Failed", "One job copy runs on Node 22 and fails.", "ABC", "BC", "Node 22 failed", "failed", ["! Example: version-specific call is unavailable"], "hot"],
        ["Node 24", "Passed", "With fail-fast disabled, the other copy can finish.", "ABCF", "BF", "Node 24 passed", "run", ["Node 24  pass"], "ok"],
        ["Fix", "Fixed", "Asha removes the version-specific call.", "ABCFE", "FE", "New revision", "test", ["PASS cart refresh on the corrected revision"], "ok"],
        ["Gate", "All passed", "Both matrix checks pass before merge.", "ABCFED", "ED", "Both checks pass", "checks", ["Node 22  pass", "Node 24  pass"], "ok"],
      ],
    },
    {
      short: "Reusable", tag: "technique", title: "Reusable workflows",
      body: [
        "A checkout fix reaches web and misses the duplicated API workflow. Move the common job into a reusable workflow with <code>workflow_call</code>, declare its inputs and secrets, and publish a reviewed reference both repositories can call.",
        "Call the shared file at the job level and allow both callers in the repository’s Actions access settings when required. Pass only the secrets the reusable job needs. Composite actions bundle steps inside a job.",
      ],
      note: ["key", "Use reusable workflows for jobs and composite actions for steps."],
      changes: [["-", "Replace drifting workflow copies"], ["+", "Call one reviewed version from web and API"]],
      nodes: {
        A: ["storage", "api repository", "The API repository has a stale copy of checkout CI and misses the patch that reached web."],
        B: ["file", "node-ci.yml", "The shared workflow file contains the common checkout jobs."],
        C: ["gateway", "workflow_call", "The event lets another workflow call the shared definition and send declared inputs or secrets."],
        F: ["file", "Tag v1", "The tag marks the reviewed shared workflow release that its callers deliberately select."],
        E: ["worker", "web caller", "The web workflow invokes the shared workflow as a job with Node.js 24 as an input."],
        D: ["worker", "api caller", "The API workflow calls the same release and records its own passing checkout result."],
      },
      links: [["A", "B", "extract"], ["B", "C", "declare"], ["C", "F", "version"], ["F", "E", "use v1"], ["C", "D", "use v1"]],
      workflow: {
        beats: [
          ["4 s", "API failure"],
          ["10 s", "File added"],
          ["18 s", "Contract review", "workflow_call", ...githubActionsSnippets.workflowCall],
          ["24 s", "Tag release"],
          ["35 s", "Web run", "uses", ...githubActionsSnippets.caller],
          ["45 s", "API run", "with", ...githubActionsSnippets.caller],
        ],
      },
      frames: [
        ["Drift", "API fails", "A CI fix reached web but not the API repository.", "A", "A", "Stale API copy", "run", ["! Example API workflow missed the checkout fix"], "down"],
        ["Extract", "Shared", "Move the shared job into one workflow.", "AB", "AB", "Shared workflow", "sharedWorkflow", ["# Example shared file: .github/workflows/node-ci.yml"], "ok"],
        ["Contract", "Callable", "Declare its inputs and the secrets the called workflow needs.", "ABC", "BC", "Input contract", "sharedWorkflow", ["# Node version is a required string input"], "ok"],
        ["Release", "Released", "Review and tag the shared workflow at v1.", "ABCF", "CF", "Reviewed v1", "sharedWorkflow", ["# Example approved library ref: v1"], "ok"],
        ["Call web", "Passed", "The web caller uses the shared v1 workflow and passes.", "ABCFE", "FE", "Web check green", "run", ["web checkout  pass"], "ok"],
        ["Call api", "Consistent", "API calls the same version and verifies its own result.", "ABCFED", "CD", "API check green", "run", ["API checkout  pass"], "ok"],
      ],
    },
    {
      short: "Recap", tag: "recap", title: "From pull request to safe deploy",
      body: [
        "Start with the failed checkout check and fix the workflow through review. Put tests before deployment, pin actions to reviewed commit SHAs, and check the same revision on both Node.js 22 and Node.js 24.",
        "Only a trusted job that passes production approval receives its deployment secret. After it deploys checkout 1.4.1, request the health endpoint and verify the running release independently of the workflow status.",
      ],
      note: ["key", "Ordered jobs, pinned actions, protected secrets, tested versions, checked result."],
      changes: [["+", "Trace a corrected pull request to a healthy checkout release"]],
      nodes: {
        A: ["log", "Failed check", "The failed check and its log point to the checkout regression before deployment."],
        B: ["file", "ci.yml", "The reviewed workflow defines when tests run and makes deployment wait for success."],
        C: ["pkg", "Pinned actions", "Each action entry resolves to a known commit reviewed by Asha and Ben."],
        F: ["worker", "Node 22 and 24", "The matrix verifies both supported runtimes for the same checkout revision."],
        E: ["auth", "production", "The production environment keeps the credential scoped to the approved deployment job."],
        D: ["server", "Checkout live", "The health response confirms that checkout 1.4.1 is running and ready after deployment."],
      },
      links: [["A", "B", "review"], ["B", "C", "pin"], ["C", "F", "test"], ["F", "E", "approve"], ["E", "D", "verify"]],
      workflow: {
        beats: [
          ["3 s", "Test failure"],
          ["10 s", "PR review", "needs", ...githubActionsSnippets.needs],
          ["18 s", "Pin review", "uses", ...githubActionsSnippets.pins],
          ["29 s", "Matrix passed", "matrix", ...githubActionsSnippets.matrix],
          ["37 s", "Environment gate", "environment", ...githubActionsSnippets.environment],
          ["49 s", "Health response"],
        ],
      },
      frames: [
        ["Failure", "Investigating", "Start from the failed check and inspect its log.", "A", "A", "Red checkout check", "failed", ["! Example cart regression found in test log"], "down"],
        ["Workflow", "Reviewed", "Fix the workflow in a pull request and order deployment after tests.", "AB", "AB", "Order reviewed", "workflow", ["# Example: deploy depends on test"], "ok"],
        ["Pin", "Pinned", "Actions come from reviewed commits.", "ABC", "BC", "Pins verified", "workflow", ["# Example: full SHAs for reviewed releases"], "ok"],
        ["Matrix", "Tested", "Both supported Node versions pass on the same revision.", "ABCF", "CF", "Matrix verified", "run", ["Node 22 and 24  pass"], "ok"],
        ["Approve", "Approved", "An approved production job can receive the scoped secret.", "ABCFE", "FE", "Approval recorded", "run", ["# Example: authorized reviewer approved the job"], "ok"],
        ["Verify", "Verified", "Deploy checkout 1.4.1 and check its health.", "ABCFED", "ED", "1.4.1 healthy", "health", ["{\"status\":\"ok\",\"version\":\"1.4.1\"}"], "ok"],
      ],
    },
  ]),

  'gitlab-ci': toolsLesson({
    subtitle: 'One .gitlab-ci.yml with named stages, runners you can share or own, rules for when jobs run, and environments that track every deploy.',
    minutes: 10,
    learn: [
      { text: '.gitlab-ci.yml drives the pipeline', at: 0 },
      { text: 'Stages and jobs', at: 1 },
      { text: 'Shared and project runners', at: 2 },
      { text: 'Rules: when a job runs', at: 3 },
      { text: 'Environments and deployments', at: 4 },
    ],
  }, [
    {
      short: "Overview", tag: "setup", title: "GitLab pipelines",
      body: [
        "GitLab reads <code>.gitlab-ci.yml</code> from the repository root by default. Asha pushes the checkout pipeline as <code>gitlab-ci.yml</code>, so GitLab does not find it. A project can set a different path under Settings → CI/CD → General pipelines.",
        "Asha and Ben rename the file and lint the configuration before committing and pushing the fix. The push creates a pipeline, an eligible runner executes the Node.js 24 test job, and the job log confirms the checkout regression test passed.",
      ],
      note: ["key", "Check the CI configuration filename and lint before pushing."],
      changes: [["+", "Track .gitlab-ci.yml under the configured path"], ["+", "Verify the pipeline status and test log"]],
      nodes: {
        A: ["file", "Misnamed file", "Without its leading dot this file does not match the project’s default CI configuration path.", ["Misnamed", "file"]],
        B: ["file", ".gitlab-ci.yml", "The corrected file names the test job and sets its default runtime at the expected path."],
        C: ["gateway", "CI lint", "GitLab checks whether the corrected CI configuration is valid."],
        F: ["gateway", "Pipeline", "The pushed commit creates a pipeline from the configuration at that revision."],
        E: ["worker", "test job", "An eligible runner picks up the job and executes the project’s checkout tests."],
        D: ["log", "Job log", "The log records the test output, which you can compare with the job’s final status."],
      },
      links: [["A", "B", "rename"], ["B", "C", "lint"], ["C", "F", "push"], ["F", "E", "run"], ["E", "D", "read"]],
      workflow: {
        beats: [
          ["0 s", "Initial push"],
          ["6 s", "File rename", "default:image", ...gitlabSnippets.image],
          ["12 s", "Local check", "test", ...gitlabSnippets.test],
          ["18 s", "Fixed push"],
          ["29 s", "Runner poll", "script", ...gitlabSnippets.script],
          ["46 s", "Log review"],
        ],
      },
      frames: [
        ["No pipeline", "Nothing ran", "Asha pushed gitlab-ci.yml and no pipeline appeared.", "A", "A", "Wrong filename", "status", ["! No pipeline for this commit"], "down"],
        ["Rename", "Found", "The file gets the expected name at the repository root.", "AB", "AB", null, "lint", ["# File corrected: .gitlab-ci.yml"], "ok"],
        ["Lint", "Valid", "Ben validates the configuration before the fix is pushed.", "ABC", "BC", null, "lint", ["Valid GitLab CI configuration"], "ok"],
        ["Push", "Created", "Pushing the committed fix creates a pipeline.", "ABCF", "CF", null, "push", ["# Corrected commit pushed"], "ok"],
        ["Run", "Running", "An eligible runner picks up the test job.", "ABCFE", "FE", "Testing on Node 24", "status", ["test  running"], "hot"],
        ["Read", "Passed", "The job log and status confirm the tests passed.", "ABCFED", "ED", "Checkout passes", "trace", ["PASS cart survives refresh"], "ok"],
      ],
    },
    {
      short: "Stages", tag: "technique", title: "Stages and jobs",
      body: [
        "GitLab normally runs stages in the declared order. Jobs in one stage can run together when runners are available. Checkout’s unit job waits for an unrelated report because the report is still running in the earlier build stage.",
        "Asha changes the unit job to <code>needs: [build]</code>, so it starts as soon as the build finishes. Build saves <code>dist/</code> as an artifact. The deploy job lists build, unit and lint as its dependencies, so it gets the artifact and waits for both checks.",
      ],
      note: ["key", "Stages define the default order. Use needs to follow a job’s real dependencies."],
      changes: [["+", "Archive dist/ from build"], ["+", "Let unit start when build passes and require both checks before deploy"]],
      nodes: {
        A: ["queue", "Waiting unit job", "Stage ordering leaves unit waiting for every build-stage job, including the slow report.", ["Waiting", "unit job"]],
        B: ["file", "stages", "The pipeline’s stage order is build, test, then deploy."],
        C: ["worker", "build job", "The build runs on Node.js 24 and saves the dist directory for deploy."],
        F: ["worker", "unit and lint", "Jobs in the test stage can run at the same time if runners are available."],
        E: ["gateway", "needs: build", "The unit job can start as soon as build passes, while lint in this example keeps the normal stage dependency."],
        D: ["server", "deploy job", "Deploy waits for build, unit and lint and receives the dist artifact from build."],
      },
      links: [["A", "B", "order"], ["B", "C", "build"], ["C", "F", "checks"], ["F", "E", "needs"], ["E", "D", "deploy"]],
      workflow: {
        beats: [
          ["0 s", "Report queues"],
          ["8 s", "Set order", "stages", ...gitlabSnippets.stages],
          ["24 s", "Build exits", "artifacts:paths", ...gitlabSnippets.build],
          ["34 s", "Checks start", "stage", ...gitlabSnippets.parallel],
          ["43 s", "Unit rerun", "needs", ...gitlabSnippets.unitNeeds],
          ["58 s", "Deploy gate", "needs", ...gitlabSnippets.deployNeeds],
        ],
      },
      frames: [
        ["Slow path", "Delayed", "The unit job waits because an unrelated report is still running in the build stage.", "A", "A", "Report still runs", "view", ["! Unit waits for the build stage"], "down"],
        ["Order", "Ordered", "Declare the build, test, and deploy stages.", "AB", "AB", null, "lint", [], "ok"],
        ["Build", "Built", "The build job saves dist/ as an artifact.", "ABC", "BC", null, "view", [], "ok"],
        ["Parallel", "Running", "Unit and lint can run together when the test stage starts.", "ABCF", "CF", null, "view", [], "hot"],
        ["Shortcut", "Faster", "On the next run, unit starts as soon as its only dependency, build, passes.", "ABCFE", "FE", "Unit starts early", "lint", [], "ok"],
        ["Deploy", "Passed", "Deploy gets the build artifact and waits for both required checks to pass.", "ABCFED", "ED", "Checks passed", "view", [], "ok"],
      ],
    },
    {
      short: "Runners", tag: "technique", title: "GitLab runners",
      body: [
        "The checkout test stays pending if no online runner can take the job and match both its <code>docker</code> and <code>private</code> tags. Create the project runner and set those tags on its GitLab record before registering the host.",
        "Register the host with the runner authentication token and keep the token out of commands you share and logs you publish. The Docker executor starts the test job in <code>node:24</code> on a host with Docker, then returns the log and status to GitLab.",
      ],
      note: ["key", "Tags choose a runner. With an authentication token, set the tags in GitLab. The executor decides how the job runs."],
      changes: [["+", "Create a runner that matches both job tags"], ["+", "Register the host and run the test in node:24"]],
      nodes: {
        A: ["queue", "Pending job", "The test remains pending until an online runner that can take the job matches every required tag."],
        B: ["file", "Job tags", "The checkout job requires a runner with both docker and private tags."],
        C: ["gateway", "Project runner", "The runner record stores the tags and generates the authentication token for this runner.", ["Project", "runner"]],
        F: ["worker", "Runner host", "Register the runner process on the Docker host with the authentication token from GitLab."],
        E: ["container", "Docker executor", "The Docker executor starts a container from node:24 for this job.", ["Docker", "executor"]],
        D: ["log", "Job result", "The runner streams test output back to the job and reports its final status."],
      },
      links: [["A", "B", "inspect"], ["B", "C", "match"], ["C", "F", "register"], ["F", "E", "start"], ["E", "D", "report"]],
      workflow: {
        beats: [
          ["0 s", "Job queued"],
          ["8 s", "Inspect tags", "tags", ...gitlabSnippets.tags],
          ["19 s", "Runner setup"],
          ["32 s", "Host registers"],
          ["47 s", "Image starts", "image", ...gitlabSnippets.jobImage],
          ["65 s", "Tests exit"],
        ],
      },
      frames: [
        ["Stuck", "Pending", "No online runner matches the test job’s tags.", "A", "A", "No matching runner", "status", ["! test pending: no runner matches both tags"], "down"],
        ["Inspect", "Cause found", "The test job asks for both docker and private tags.", "AB", "AB", null, "lint", [], "ok"],
        ["Create", "Created", "Asha creates a project runner in GitLab and sets both tags there.", "ABC", "BC", null, "view", ["# Project runner tags: docker, private"], "ok"],
        ["Register", "Online", "Register the host with its runner authentication token.", "ABCF", "CF", null, "register", ["Runner registered successfully"], "ok"],
        ["Execute", "Running", "The Docker executor starts the test in a node:24 container.", "ABCFE", "FE", "Node 24 starts", "status", [], "hot"],
        ["Report", "Passed", "The runner returns the checkout test log and passing status to GitLab.", "ABCFED", "ED", "Checkout passes", "trace", ["PASS cart survives refresh"], "ok"],
      ],
    },
    {
      short: "Rules", tag: "technique", title: "Variables and rules",
      body: [
        "Checkout accidentally deploys from a feature branch. Asha checks <code>CI_PIPELINE_SOURCE</code> and <code>CI_COMMIT_BRANCH</code>, then uses <code>workflow: rules</code> to allow only merge request pipelines and default-branch pushes. Job rules include tests in both and deploy only on the default branch, because <code>CI_COMMIT_BRANCH</code> is unavailable in merge request pipelines.",
        "Keep production credentials in protected variables so they are normally available only on protected refs. Masking helps hide recognized values in logs. It is not a security boundary, so review the pipeline code before it runs with sensitive variables.",
      ],
      note: ["key", "If no rule matches, GitLab leaves the job out of the pipeline."],
      changes: [["-", "Remove deploy from the feature branch path"], ["+", "Create one intended pipeline per event and test both paths"]],
      nodes: {
        A: ["file", "Feature branch", "The original configuration allowed the feature change to start a deployment.", ["Feature", "branch"]],
        B: ["file", "CI variables", "The source tells you why the pipeline exists, and the branch is available in branch pipelines."],
        C: ["gateway", "workflow:rules", "These workflow rules permit merge request events and pushes to the default branch only.", ["workflow:", "rules"]],
        F: ["worker", "test rule", "The test job’s two rules include it in both types of pipeline that this example permits."],
        E: ["server", "deploy omitted", "In the feature branch’s merge request pipeline, there is no matching deploy rule and no deploy job.", ["deploy", "omitted"]],
        D: ["server", "main deploy", "On a default-branch push, the deploy rule matches and GitLab includes the job."],
      },
      links: [["A", "B", "inspect"], ["B", "C", "filter"], ["C", "F", "test"], ["F", "E", "omit"], ["C", "D", "include"]],
      workflow: {
        beats: [
          ["0 s", "Feature push"],
          ["7 s", "Read context", "CI_PIPELINE_SOURCE"],
          ["17 s", "Filter events", "workflow:rules", ...gitlabSnippets.workflow],
          ["27 s", "Create tests", "rules", ...gitlabSnippets.testRules],
          ["39 s", "MR pipeline", "rules", ...gitlabSnippets.deployRules],
          ["52 s", "Main push", "rules", ...gitlabSnippets.deployRules],
        ],
      },
      frames: [
        ["Wrong deploy", "Unsafe", "A feature branch started the deploy job.", "A", "A", "Deploy leaked", "status", ["! Feature branch pipeline includes deploy"], "down"],
        ["Inspect", "Understood", "Read CI_COMMIT_BRANCH and CI_PIPELINE_SOURCE to identify the branch and event.", "AB", "AB", null, "view", ["# CI_COMMIT_BRANCH=feature/cart · CI_PIPELINE_SOURCE=push"], "ok"],
        ["Workflow", "Filtered", "Allow merge request pipelines and default-branch pushes to avoid duplicate feature runs.", "ABC", "BC", null, "lint", [], "ok"],
        ["Test", "Tests included", "Include the test job for merge requests and on the default branch.", "ABCF", "CF", null, "view", [], "ok"],
        ["Omit", "Omitted", "The feature branch’s merge request pipeline leaves the deploy job out.", "ABCFE", "F", null, "view", [], "ok", ["E"]],
        ["Default", "Deploy included", "A push to the default branch matches the rule, so GitLab includes deploy there.", "ABCFED", "CD", "Default only", "view", [], "ok", ["E"]],
      ],
    },
    {
      short: "Environments", tag: "technique", title: "Environments",
      body: [
        "Two production jobs collide when they deploy checkout at the same time. Name the GitLab environment and set its URL to track each release. Give every production deploy job the same <code>resource_group</code> so only one runs at a time. Staging deploys automatically and the team checks it before releasing to production.",
        "Protect the production environment on GitLab Premium or Ultimate and allow only authorized people to start its manual job. <code>when: manual</code> inside a matching rule defaults to <code>allow_failure: false</code> and blocks the pipeline; at job level outside rules, the default is <code>true</code> and the job is optional. GitLab records deployments and can roll back if the earlier job can redeploy its release.",
      ],
      note: ["key", "A manual job controls when deployment starts. A protected environment controls who can deploy."],
      changes: [["+", "Serialize production deploys"], ["+", "Check staging and restrict the production job"], ["+", "Record the release for a possible rollback"]],
      nodes: {
        A: ["worker", "Two deploys", "Separate pipelines can try to deploy to production at the same time."],
        B: ["server", "environment", "The environment name and URL identify the production target in GitLab."],
        C: ["gateway", "resource_group", "Jobs in the same resource group cannot deploy concurrently within this project.", ["resource", "_group"]],
        F: ["server", "staging deploy", "Staging receives the tested version automatically and is checked before production.", ["staging", "deploy"]],
        E: ["auth", "Manual job", "An authorized person can start the manual job on the protected production environment."],
        D: ["log", "Deploy history", "GitLab records the deployed revision and can rerun an eligible prior deployment to roll back.", ["Deploy", "history"]],
      },
      links: [["A", "B", "track"], ["B", "C", "lock"], ["C", "F", "stage"], ["F", "E", "gate"], ["E", "D", "record"]],
      workflow: {
        beats: [
          ["0 s", "Two pipelines"],
          ["13 s", "Name target", "environment", ...gitlabSnippets.production],
          ["25 s", "Acquire lock", "resource_group", ...gitlabSnippets.lock],
          ["42 s", "Check staging", "environment", ...gitlabSnippets.staging],
          ["62 s", "Await release", "when: manual", ...gitlabSnippets.manual],
          ["89 s", "Write history"],
        ],
      },
      frames: [
        ["Collision", "Overlap", "Two checkout jobs deploy to production at the same time.", "A", "A", "Concurrent deploys", "view", ["! Two jobs updating production at once"], "down"],
        ["Name", "Tracked", "Name the production environment and give it a URL.", "AB", "AB", null, "lint", [], "ok"],
        ["Lock", "Serialized", "A shared resource group lets only one production job run at a time.", "ABC", "BC", null, "lint", [], "ok"],
        ["Staging", "Staged", "Staging deploys automatically and the team checks it.", "ABCF", "CF", null, "view", [], "ok"],
        ["Approve", "Waiting", "The manual job waits until an authorized person starts it.", "ABCFE", "FE", "Manual start", "view", [], "hot"],
        ["History", "Recorded", "GitLab records the release and can roll back to an eligible prior deployment.", "ABCFED", "ED", "Release recorded", "status", ["# Environment history: checkout 1.4.1 deployed"], "ok"],
      ],
    },
    {
      short: "Recap", tag: "recap", title: "From push to tracked deploy",
      body: [
        "Start with the failed job in the checkout pipeline and inspect its log. Asha fixes and lints the tracked configuration. An eligible Node.js 24 runner picks up the corrected job, and the rules allow only the jobs intended for that event.",
        "Ben starts the manual job for protected production after the checks pass. The resource group lets that release run by itself. Confirm checkout 1.4.1 in the deployment history, then check the live service with its health endpoint.",
      ],
      note: ["key", "Valid file, matching runner, correct rules, protected environment, checked result."],
      changes: [["+", "Follow the corrected checkout commit from lint to production health"]],
      nodes: {
        A: ["log", "Failed pipeline", "The failed job and its log point to the broken checkout check.", ["Failed", "pipeline"]],
        B: ["file", "Valid config", "The corrected, tracked configuration passes GitLab’s syntax and configuration checks."],
        C: ["worker", "Matching runner", "A runner with both requested tags executes the job using the Node.js 24 image.", ["Matching", "runner"]],
        F: ["gateway", "Right jobs", "GitLab uses workflow and job rules to select only the jobs that belong to the current event."],
        E: ["auth", "production", "The authorized job deploys to protected production while holding the resource group lock."],
        D: ["server", "Checkout live", "The deployment history and service health confirm the release independently."],
      },
      links: [["A", "B", "lint"], ["B", "C", "match"], ["C", "F", "select"], ["F", "E", "protect"], ["E", "D", "verify"]],
      workflow: {
        beats: [
          ["0 s", "Failure review"],
          ["13 s", "Lint fix"],
          ["27 s", "Runner match", "tags", ...gitlabSnippets.tags],
          ["42 s", "Rule match", "rules", ...gitlabSnippets.deployRules],
          ["66 s", "Start release", "resource_group", ...gitlabSnippets.lock],
          ["98 s", "Health check"],
        ],
      },
      frames: [
        ["Failure", "Investigating", "Start from the failed checkout job and its log.", "A", "A", "Cart check failed", "trace", ["! FAIL cart empties after refresh"], "down"],
        ["Lint", "Valid", "Asha fixes and lints the tracked configuration.", "AB", "AB", null, "lint", ["Valid GitLab CI configuration"], "ok"],
        ["Runner", "Assigned", "The test job’s tags select an eligible Node.js 24 runner.", "ABC", "BC", null, "status", [], "ok"],
        ["Rules", "Selected", "GitLab adds only the jobs allowed for this event.", "ABCF", "CF", null, "view", [], "ok"],
        ["Protect", "Deploying", "Ben starts the protected production job, which deploys alone.", "ABCFE", "FE", "Authorized job", "view", [], "hot"],
        ["Verify", "Verified", "Check the health of checkout 1.4.1 and match it to the deployment record.", "ABCFED", "ED", "Release healthy", "health", ["# Deploy history: checkout 1.4.1", '{"status":"ok","version":"1.4.1"}'], "ok"],
      ],
    },
  ], { commands: gitlabCommands, yaml: gitlabYaml }),

  "other-ci-tools": toolsLesson({
    subtitle: "Compare how hosted and Kubernetes-native systems express and execute the same checks.",
    minutes: 16,
    learn: [
      { text: "Compare platforms through one checkout job", at: 0 },
      { text: "Connect jobs in a CircleCI workflow", at: 1 },
      { text: "Select an Azure Pipelines agent and task", at: 2 },
      { text: "Check pull requests in Bitbucket Cloud", at: 3 },
      { text: "Distinguish Kubernetes workflow engines", at: 4 },
      { text: "Match the platform to checkout’s constraints", at: 5 },
    ],
  }, [
    {
      short: "Overview", tag: "setup", title: "Compare platforms through one job",
      body: [
        "Ben copies YAML from one service into another and the new service rejects it. Asha lists what checkout 1.4.1 needs first: a pull request trigger, Node.js 24, a locked dependency install, a test result, and only the repository access the job needs.",
        "Translate those requirements into the destination tool’s format and run <code>npm ci &amp;&amp; npm test</code>. Compare the results on the same commit, including whether the pull request links to the test log and any build output the job should retain.",
      ],
      note: ["key", "Every tool needs a trigger, compute, steps, and a result."],
      changes: [["+", "Record the trigger, runtime, commands, outputs, and access"], ["+", "Verify the result against the commit under test"]],
      nodes: {
        A: ["file", "Copied config", "The destination rejects keys copied from a different CI system."],
        B: ["file", "Requirements", "The requirements describe why the job runs, what it needs and what it must produce."],
        C: ["gateway", "Pull request", "The review event starts a check for the proposed checkout change."],
        F: ["worker", "Runner", "The runner supplies the environment for the Node.js 24 test job."],
        E: ["file", "Tool config", "The destination configuration expresses the checkout test in the platform’s own syntax."],
        D: ["log", "Test result", "The result links the executed test to the same commit under review."],
      },
      links: [["A", "B", "plan"], ["B", "C", "trigger"], ["C", "F", "assign"], ["F", "E", "translate"], ["E", "D", "verify"]],
      workflow: {
        beats: [
          ["0 s", "Paste config"],
          ["6 s", "List needs"],
          ["12 s", "PR update"],
          ["18 s", "Pick compute"],
          ["28 s", "Save config", "jobs.test", ...otherToolsSnippets.circleJob, ".circleci/config.yml"],
          ["45 s", "Review check"],
        ],
      },
      frames: [
        ["Copy fails", "Invalid", "Ben pasted another tool’s YAML and the destination rejected it.", "A", "A", "Unknown keys", "test", ["! Destination rejected the copied YAML before tests ran"], "down"],
        ["Intent", "Listed", "List the trigger, runtime, commands, outputs, and access the job needs.", "AB", "AB", null, "test", ["# Plan the checkout job before choosing syntax"], "ok"],
        ["Trigger", "Defined", "Choose a pull request event to start the test.", "ABC", "BC", null, "test", ["# Trigger: pull request update"], "ok"],
        ["Compute", "Selected", "Choose a runner that supplies Node.js 24.", "ABCF", "CF", null, "test", ["# Runtime: Node.js 24"], "ok"],
        ["Translate", "Valid", "Express the same test job using the destination tool’s own configuration.", "ABCFE", "FE", "Native config", "test", [], "ok"],
        ["Evidence", "Passed", "Confirm that the test result is attached to the same commit.", "ABCFED", "ED", "Same commit", "test", ["PASS cart survives refresh", "# Result recorded for the tested commit"], "ok"],
      ],
    },
    {
      short: "CircleCI", tag: "technique", title: "Connect jobs to a workflow",
      body: [
        "Asha finds that CircleCI can start deploy before the tests because the workflow has no dependency between them. In <code>.circleci/config.yml</code>, set version 2.1 and use CircleCI’s <code>cimg/node:24.0.0</code> image to check out the source, install dependencies, and test checkout.",
        "After the tests pass, build <code>dist</code> and save it with <code>persist_to_workspace</code>. Deploy attaches that workspace to reuse the same files. In the workflow, <code>requires: [test]</code> makes deploy wait for the test job to succeed.",
      ],
      note: ["key", "CircleCI jobs can run in parallel unless the workflow orders them."],
      changes: [["+", "Use a Node.js 24 image to run checkout tests"], ["+", "Declare the test dependency and pass dist to deploy"]],
      nodes: {
        A: ["server", "deploy job", "Without a dependency, the deployment can begin before the checkout test completes."],
        B: ["file", "config.yml", "Version 2.1 selects the configuration syntax for the job and its workflow."],
        C: ["container", "Docker image", "The CircleCI convenience image supplies Node.js 24 in the test job’s primary container."],
        F: ["worker", "test job", "The checkout test clones the source and runs the lockfile-backed install and test commands."],
        E: ["storage", "Workspace", "The test job saves the build output so the deploy job can attach it during the same workflow."],
        D: ["gateway", "requires", "The workflow makes deploy wait for test, then deploy’s first step downloads the workspace."],
      },
      links: [["A", "B", "fix"], ["B", "C", "choose"], ["C", "F", "run"], ["F", "E", "save"], ["E", "D", "attach"]],
      workflow: {
        file: ".circleci/config.yml",
        extraKeys: ["attach_workspace"],
        beats: [
          ["0 s", "Deploy queued"],
          ["6 s", "Config edited", "version", ...otherToolsSnippets.circleVersion],
          ["15 s", "Image selected", "docker", ...otherToolsSnippets.circleDocker],
          ["32 s", "Test exits", "steps.run", ...otherToolsSnippets.circleTest],
          ["46 s", "Build output", "persist_to_workspace", ...otherToolsSnippets.circleSave],
          ["59 s", "Dependency met", "requires", ...otherToolsSnippets.circleOrder],
        ],
      },
      frames: [
        ["Early deploy", "Unsafe order", "Deploy ran without waiting for the tests.", "A", "A", "Tests bypassed", "circleValidate", ["! Deploy ran before checkout test finished"], "down"],
        ["Config", "Configured", "Set version 2.1 in .circleci/config.yml.", "AB", "AB", null, "circleValidate", [], "ok"],
        ["Executor", "Ready", "The Docker executor selects a cimg/node 24 image.", "ABC", "BC", null, "circleValidate", [], "ok"],
        ["Test", "Passed", "Check out the source, install locked dependencies, and run the tests.", "ABCF", "CF", null, "test", [], "ok"],
        ["Pass files", "Saved", "Persist the dist build output in the workflow’s workspace.", "ABCFE", "FE", "dist saved", "circleValidate", [], "ok"],
        ["Order", "Ordered", "Deploy requires test and attaches the completed workspace.", "ABCFED", "ED", "Deploy waits", "circleValidate", [], "ok"],
      ],
    },
    {
      short: "Azure DevOps", tag: "technique", title: "Select an agent and tasks",
      body: [
        "Ben’s Azure Pipelines job is queued because no self-hosted agent matches its demand. In this Azure DevOps Services example, <code>azure-pipelines.yml</code> defines stages, jobs, and steps, and a Microsoft-hosted Ubuntu agent uses <code>UseNode@1</code> to select Node.js 24.",
        "The agent installs dependencies and tests checkout, then publishes <code>dist</code> with the run as a Pipeline Artifact. For Azure Repos Git, configure a build-validation branch policy for pull requests. A separately authorized service connection gives a later deployment job access to its target.",
      ],
      note: ["key", "Demands match self-hosted agent capabilities. Azure Repos Git pull request checks use branch build validation."],
      changes: [["+", "Use a hosted image and select Node.js 24"], ["+", "Publish the build output with its run"]],
      nodes: {
        A: ["queue", "Queued job", "The job stays queued if its self-hosted pool has no agent that meets the requested demand."],
        B: ["file", "azure-pipelines.yml", "The pipeline file groups related jobs into stages and lists the steps to execute in each job.", ["azure-", "pipelines.yml"]],
        C: ["worker", "Hosted agent", "The ubuntu-latest pool selection supplies a fresh Microsoft-hosted execution environment in Azure DevOps Services."],
        F: ["pkg", "UseNode@1", "The UseNode task puts a Node.js 24 release on the PATH for the remaining steps."],
        E: ["shell", "Script step", "The script installs locked dependencies and runs the same checkout test."],
        D: ["storage", "Pipeline artifact", "The pipeline publishes the dist directory created after the checks pass.", ["Pipeline", "artifact"]],
      },
      links: [["A", "B", "edit"], ["B", "C", "assign"], ["C", "F", "set up"], ["F", "E", "test"], ["E", "D", "publish"]],
      workflow: {
        file: "azure-pipelines.yml",
        beats: [
          ["0 s", "Agent demand"],
          ["7 s", "Pipeline saved", "stages", ...otherToolsSnippets.azureStages],
          ["17 s", "Pool allocates", "pool.vmImage", ...otherToolsSnippets.azurePool],
          ["31 s", "Node setup", "UseNode@1", ...otherToolsSnippets.azureNode],
          ["47 s", "Script exits", "script", ...otherToolsSnippets.azureTest],
          ["61 s", "Archive dist", "publish", ...otherToolsSnippets.azurePublish],
        ],
      },
      frames: [
        ["No agent", "Waiting", "No self-hosted agent in the pool meets the job’s demand.", "A", "A", "Demand unmatched", "test", ["! Job is queued and no eligible agent is online"], "down"],
        ["Config", "Configured", "Describe the stages, jobs, and steps in azure-pipelines.yml.", "AB", "AB", null, "test", [], "ok"],
        ["Pool", "Assigned", "Select the ubuntu-latest Microsoft-hosted image.", "ABC", "BC", null, "test", [], "ok"],
        ["Runtime", "Ready", "UseNode@1 selects Node.js 24 for the remaining steps.", "ABCF", "CF", null, "test", [], "ok"],
        ["Test", "Passed", "Install from the lockfile and run the checkout tests.", "ABCFE", "FE", "Tests pass", "test", [], "ok"],
        ["Publish", "Published", "Save the build output as a Pipeline Artifact attached to the run.", "ABCFED", "ED", "dist attached", "test", [], "ok"],
      ],
    },
    {
      short: "Bitbucket Pipelines", tag: "technique", title: "Define a pull request check",
      body: [
        "Ben’s change merges without a test result, and checkout breaks. Asha adds <code>bitbucket-pipelines.yml</code> at the repository root. A matching <code>pull-requests</code> entry under <code>pipelines</code> starts a step that runs checkout’s tests in a Node.js 24 container.",
        "Cache the npm download directory to help later runs and keep <code>dist</code> as a build artifact. Configure a successful build merge check for the latest commit. Blocking a merge with unresolved checks requires Bitbucket Cloud Premium and the enforcement setting.",
      ],
      note: ["key", "Use Bitbucket Cloud Premium to block merges with unmet checks. Recommended checks can warn on other plans."],
      changes: [["+", "Test pull requests on Node.js 24"], ["+", "Keep cached downloads separate from published build output"], ["+", "Enforce the passing-build check on the target branch"]],
      nodes: {
        A: ["file", "Pull request", "A change without a test result merged and broke checkout on the main branch."],
        B: ["file", "bitbucket-pipelines.yml", "Bitbucket reads the pipeline file from the repository root.", ["bitbucket-", "pipelines.yml"]],
        C: ["gateway", "pull-requests", "The configured source-branch pattern selects pull request builds."],
        F: ["container", "node:24", "The step runs the checkout test in the official Node.js 24 container."],
        E: ["storage", "Cache and artifact", "npm downloads help later installs, while the artifact keeps this run’s build output.", ["Cache and", "artifact"]],
        D: ["auth", "Merge check", "Premium enforcement can block merging if the latest commit does not have the required build status."],
      },
      links: [["A", "B", "add"], ["B", "C", "trigger"], ["C", "F", "run"], ["F", "E", "store"], ["E", "D", "check"]],
      workflow: {
        file: "bitbucket-pipelines.yml",
        extraKeys: ["step", "artifacts"],
        beats: [
          ["0 s", "Merge attempt"],
          ["5 s", "File added", "pipelines", ...otherToolsSnippets.bitbucketPipelines],
          ["14 s", "PR updated", "pull-requests", ...otherToolsSnippets.bitbucketPull],
          ["23 s", "Start image", "image", ...otherToolsSnippets.bitbucketImage],
          ["44 s", "Save output", "caches", ...otherToolsSnippets.bitbucketOutputs],
          ["62 s", "Check latest"],
        ],
      },
      frames: [
        ["Untested", "Main broken", "A change merged with no test run.", "A", "A", "No build result", "test", ["! Main has a checkout regression"], "down"],
        ["Config", "Configured", "Add bitbucket-pipelines.yml at the repository root.", "AB", "AB", null, "test", [], "ok"],
        ["Event", "Triggered", "A matching pull request starts the configured step.", "ABC", "BC", null, "test", [], "ok"],
        ["Image", "Running", "The step runs the checkout test in a Node.js 24 container.", "ABCF", "CF", null, "test", [], "hot"],
        ["Reuse", "Saved", "Cache npm downloads and archive the dist build output.", "ABCFE", "FE", "Output retained", "test", [], "ok"],
        ["Gate", "Protected", "Require a passing build on the latest commit before merging.", "ABCFED", "ED", "Build required", "test", ["# Passing build recorded for the pull request’s latest commit"], "ok"],
      ],
    },
    {
      short: "Tekton and Argo Workflows", tag: "technique", title: "Kubernetes-native workflow engines",
      body: [
        "Asha’s test pod cannot read source files written in a separate pod. Tekton fixes this with a Pipeline that orders Tasks and maps a named workspace to each Task. A PipelineRun binds that workspace to storage so both Tasks can use the files.",
        "In Argo Workflows, a Workflow describes reusable templates and a DAG orders source preparation before the test. Mount shared storage in both pods and run the same Node.js 24 checkout test. Argo Workflows runs jobs. Argo CD is a separate project that reconciles deployed state with Git.",
      ],
      note: ["key", "Order the work, share the files explicitly, and verify each engine’s own run. Argo Workflows and Argo CD have different jobs."],
      changes: [["+", "Bind storage to the Tekton run’s workspace"], ["+", "Order Argo’s DAG tasks and mount the same volume"], ["+", "Verify both engines through status and logs"]],
      nodes: {
        A: ["container", "Separate pods", "The first test cannot see files written inside another pod without shared storage.", ["Separate", "pods"], "Tekton"],
        B: ["file", "Tekton Pipeline", "The pipeline connects the source and test tasks in order and maps them to the same workspace.", ["Tekton", "Pipeline"]],
        C: ["worker", "PipelineRun", "A PipelineRun supplies the PersistentVolumeClaim binding for the workspace and records which TaskRuns succeed."],
        F: ["file", "Argo Workflow", "The Workflow resource sets an entrypoint and names the templates it can invoke.", ["Workflow"], "Argo"],
        E: ["gateway", "DAG", "The test task depends on source preparation and shares its mounted files."],
        D: ["log", "Run logs", "Status and pod logs show whether the Argo test ran to completion on the intended source."],
      },
      links: [["A", "B", "share"], ["B", "C", "bind"], ["F", "E", "order"], ["E", "D", "verify"]],
      workflow: {
        extraKeys: ["runAfter", "volumes"],
        beats: [
          ["0 s", "Test starts", null, null, null, "pipeline.yaml"],
          ["10 s", "Wire tasks", "workspaces", ...otherToolsSnippets.tektonPipeline, "pipeline.yaml"],
          ["39 s", "Claim bound", "persistentVolumeClaim", ...otherToolsSnippets.tektonRun, "pipelinerun.yaml"],
          ["48 s", "Define Argo", "templates", ...otherToolsSnippets.argoWorkflow, "workflow.yaml"],
          ["61 s", "DAG schedules", "dag.tasks", ...otherToolsSnippets.argoDAG, "workflow.yaml"],
          ["92 s", "Inspect logs", "volumeMounts", ...otherToolsSnippets.argoMount, "workflow.yaml"],
        ],
      },
      frames: [
        ["Files lost", "Failed", "The test pod cannot see files from the checkout pod.", "A", "A", "Files missing", "tektonLogs", ["! Checkout source is missing in the test pod"], "down"],
        ["Define Tekton", "Pipeline defined", "A Pipeline orders Tasks and declares a shared workspace.", "AB", "AB", null, "tektonLogs", [], "ok"],
        ["Run", "Tekton passed", "A PipelineRun binds storage, executes the Tasks, and passes the checkout test.", "ABC", "BC", null, "tektonLogs", ["PASS cart survives refresh"], "ok"],
        ["Define Argo", "Workflow defined", "In the separate Argo lane, a Workflow describes the steps as templates.", "ABCF", "F", null, "argoLint", [], "ok"],
        ["Graph", "Running", "The DAG orders the tasks and their shared volume passes the files.", "ABCFE", "FE", null, "argoSubmit", [], "hot"],
        ["Verify", "Argo passed", "Read the test log and final Workflow status separately from Tekton.", "ABCFED", "ED", "Run confirmed", "argoLogs", [], "ok"],
      ],
    },
    {
      short: "Choosing a tool", tag: "technique", title: "Match the platform to the team",
      body: [
        "The first hosted runner cannot reach a private service checkout depends on. Asha starts with the repository and review system, then works out where a runner can reach the approved network and which permissions the job needs.",
        "Ben records who owns updates, capacity, and audit records before choosing a candidate. Run the same Node.js 24 checkout job on that candidate, confirm it can reach approved dependencies and attach a result to the revision, and weigh what the team has to operate.",
      ],
      note: ["key", "Compare platforms with your team’s requirements and a representative proof run."],
      changes: [["+", "Document network access and operating responsibilities"], ["+", "Verify the same checkout job on eligible compute"]],
      nodes: {
        A: ["worker", "Hosted runner", "The first hosted runner cannot reach the approved private service."],
        B: ["file", "Repository", "Start from the system where the checkout code, pull requests, and review checks live."],
        C: ["worker", "Runner location", "Choose hosted or self-managed compute that can reach the approved services.", ["Runner", "location"]],
        F: ["auth", "Compliance", "Check secret scope, private network access, logs, and audit requirements."],
        E: ["monitor", "Maintenance", "Name who patches and scales execution capacity and who handles failures."],
        D: ["log", "Proof run", "Run the same Node.js 24 checkout test and compare the result with the written requirements."],
      },
      links: [["A", "B", "trace"], ["B", "C", "locate"], ["C", "F", "check"], ["F", "E", "own"], ["E", "D", "prove"]],
      comparison: TOOL_COMPARISON,
      workflow: {
        beats: [
          ["0 s", "Deploy checks"],
          ["8 s", "Review needs"],
          ["15 s", "Network check"],
          ["26 s", "Access review"],
          ["36 s", "Plan upkeep"],
          ["63 s", "Trial completes"],
        ],
      },
      frames: [
        ["Blocked", "Cannot deploy", "The hosted runner cannot reach checkout’s private network.", "A", "A", "No private route", "test", ["! Approved private service unreachable"], "down"],
        ["Code host", "Noted", "Start where the code and pull request reviews live.", "AB", "AB", null, "test", ["# Verify native integration with pull request checks"], "ok"],
        ["Runner", "Narrowed", "Decide where hosted or self-managed compute can reach approved services.", "ABC", "BC", null, "test", ["# Trial runner reaches the package registry"], "ok"],
        ["Access", "Checked", "List the project’s secret, network, and audit requirements.", "ABCF", "CF", null, "test", ["# Trial job has only the access it needs"], "ok"],
        ["Operate", "Owned", "Name who patches the runners and adds capacity.", "ABCFE", "FE", "Owner named", "test", ["# Operating responsibilities recorded"], "ok"],
        ["Trial", "Verified", "Run the same checkout job on the candidate and compare the evidence.", "ABCFED", "ED", "Trial passed", "test", ["PASS cart survives refresh"], "ok"],
      ],
    },
    {
      short: "Recap", tag: "recap", title: "Carry the same evidence between tools",
      body: [
        "A migrated checkout job reports success but leaves no result on the revision under review. Asha records the commit that CI actually tested, confirms the runner meets the job requirements, and runs the same Node.js 24 test as before.",
        "Ben keeps the build output with the run and checks that the review can find the result on the revision under test. If the service tests a synthetic merge commit, record that revision and its relationship to the pull request before interpreting the status.",
      ],
      note: ["key", "The syntax changes. The evidence must travel with the tested revision."],
      changes: [["+", "Connect the tested revision, passing result, and build output"]],
      nodes: {
        A: ["log", "Missing result", "The job reports a pass locally but the review lacks evidence for the checkout change."],
        B: ["file", "Commit", "Record the identifier of the commit actually checked out by the runner."],
        C: ["worker", "Eligible runner", "The runner supplies Node.js 24 and approved access to the project’s dependencies.", ["Eligible", "runner"]],
        F: ["shell", "Same tests", "Use the same locked install and checkout regression test on the new system."],
        E: ["storage", "Artifact", "Retain the build output next to the run that produced it."],
        D: ["log", "Commit status", "Attach the verified result to the tested revision so the review can find it."],
      },
      links: [["A", "B", "record"], ["B", "C", "assign"], ["C", "F", "test"], ["F", "E", "store"], ["E", "D", "attach"]],
      workflow: {
        beats: [
          ["0 s", "Inspect review"],
          ["5 s", "Get revision"],
          ["13 s", "Runner picked"],
          ["32 s", "Tests finish"],
          ["48 s", "Save dist"],
          ["56 s", "Check posted"],
        ],
      },
      frames: [
        ["Failure", "Incomplete", "A migrated job passed but left no evidence on the revision.", "A", "A", "Result missing", "revision", ["! The review cannot locate a test result"], "down"],
        ["Revision", "Recorded", "Record the commit that the job actually checked out.", "AB", "AB", null, "revision", ["# Example output: full hash of the checked-out commit"], "ok"],
        ["Compute", "Assigned", "Run on compute that meets the requirements.", "ABC", "BC", null, "test", ["# Job runtime: Node.js 24"], "ok"],
        ["Check", "Passed", "Run the same lockfile install and tests.", "ABCF", "CF", null, "test", ["PASS cart survives refresh"], "ok"],
        ["Output", "Saved", "Keep the build output with the run that produced it.", "ABCFE", "FE", "dist retained", "test", ["# Example artifact: checkout-1.4.1"], "ok"],
        ["Attach", "Verified", "Attach the result to the tested revision and confirm that the review shows it.", "ABCFED", "ED", "Status attached", "revision", ["# Review links the passing check to the tested revision"], "ok"],
      ],
    },
  ], { commands: otherToolsCommands, yaml: otherToolsYaml }),

  "pipeline-as-code": toolsLesson({
    subtitle: "Review workflow configuration, reuse tested definitions, and check syntax before hosted execution.",
    minutes: 15,
    learn: [
      { text: "Review the pipeline like application code", at: 0 },
      { text: "Read mappings, lists and literal blocks", at: 1 },
      { text: "Reuse definitions at the right boundary", at: 2 },
      { text: "Catch configuration errors before queueing", at: 3 },
      { text: "Use local feedback, then verify the hosted run", at: 4 },
    ],
  }, [
    {
      short: "Overview", tag: "setup", title: "Review the pipeline like application code",
      event: "Release change",
      body: [
        "An unrecorded change to a release rule leaves the checkout team without an explanation for a deployment. Put pipeline configuration beside the code or in a reviewed shared repository so changes have a version and an owner.",
        "Asha puts the workflow under version control, compares its changes, then asks Ben to review the deployment condition. Lint before queueing it and confirm the hosted run used the same revision.",
      ],
      note: ["key", "Review automation alongside application changes."],
      changes: [["+", "Track release conditions in Git and verify the reviewed revision"]],
      nodes: {
        A: ["file", "Workflow file", "The tracked workflow file records the release condition and test job as repository data."],
        B: ["file", "Git diff", "The diff shows precisely what changed in the operator’s release logic."],
        C: ["gateway", "PR review", "Asha and Ben inspect the difference and agree when the production job may start."],
        F: ["worker", "Lint", "A static check validates the workflow syntax before the change consumes runner time."],
        E: ["log", "Hosted run", "The hosted result confirms how the reviewed workflow behaved with checkout’s actual event and runner."],
      },
      links: [["A", "B", "diff"], ["B", "C", "review"], ["C", "F", "lint"], ["F", "E", "run"]],
      frames: [
        ["Error", "Change unknown", "A release rule changes in a UI and nobody can tell which edit altered the checkout deployment.", "A", "A", "No revision record", "workflowDiff", ["! Example: no tracked release rule change to review"], "down"],
        ["Track", "File versioned", "Asha stages the workflow so the pipeline definition can be committed and reviewed.", "A", "A", "Tracked workflow", "workflowAdd", ["# Staged .github/workflows/ci.yml"], "ok"],
        ["Diff", "Edit visible", "Compare the release condition and make the intended behavior clear to the reviewer.", "AB", "AB", "Change visible", "workflowStaged", ["# Example staged diff: require the default-branch tests"], "ok"],
        ["Review", "Change agreed", "Ben reviews the timing and access boundaries before the new release condition can merge.", "ABC", "BC", "Policy reviewed", "workflowStaged", ["# Example review: deploy only after passing tests"], "ok"],
        ["Lint", "Config checked", "Run the workflow checker before using hosted runner time.", "ABCF", "CF", "Workflow lint OK", "actionLint", ["# Example: no lint findings"], "ok"],
        ["Run", "Result checked", "Inspect the hosted result for the commit that carries the reviewed workflow.", "ABCFE", "FE", "Reviewed run green", "runView", ["test  success", "deploy  success after test"], "ok"],
      ],
    },
    {
      short: "YAML essentials", tag: "technique", title: "Read mappings, lists and literal blocks",
      event: "YAML typing",
      body: [
        "YAML uses indented mappings for named properties and lists for sequences such as steps. A literal block scalar indicated by <code>|</code> keeps command lines together, with their line breaks preserved in the string.",
        "A bare value such as <code>3.10</code> can parse as the number 3.1. Quote strings whose spelling matters, such as target versions. The parser example isolates the distinction and a workflow linter checks the surrounding configuration.",
      ],
      note: ["key", "Quote version values that must remain strings."],
      changes: [["+", "Preserve exact version text and validate the workflow structure"]],
      nodes: {
        A: ["file", "Version line", "A bare dotted value is interpreted numerically by the example YAML parser."],
        B: ["storage", "Mapping", "Mappings associate named keys such as env with their values."],
        C: ["file", "Step list", "A list supplies ordered steps, and each list item can contain its own mapping."],
        F: ["shell", "Literal block", "The literal block scalar keeps the separate shell command lines in one YAML string."],
        E: ["gateway", "Quoted value", "Quotation preserves the textual version and avoids numeric interpretation."],
        D: ["log", "Lint result", "Lint checks the complete workflow around the corrected values and commands."],
      },
      links: [["A", "B", "key value"], ["B", "C", "list"], ["C", "F", "script"], ["F", "E", "quote"], ["E", "D", "lint"]],
      frames: [
        ["Error", "Version changed", "The parser reads the unquoted target version 3.10 as the number 3.1.", "A", "A", "Numeric 3.1", "yamlBare", ["! Offending line: version: 3.10 → 3.1"], "down"],
        ["Map", "Keys mapped", "Read the named properties before changing values and keep their indentation aligned.", "AB", "AB", "Mapping shape", "actionLint", ["env: {TARGET_VERSION: '3.10'}"], "ok"],
        ["List", "Steps ordered", "A steps list contains ordered items, each with its own run or uses mapping.", "ABC", "BC", "Step sequence", "actionLint", ["steps: [{run: npm ci}, {run: npm test}]"], "ok"],
        ["Block", "Lines retained", "Use a literal block to pass the checkout shell commands as separate lines in one run value.", "ABCF", "CF", "Literal block", "actionLint", ["- run: |", "    npm ci", "    npm test"], "ok"],
        ["Quote", "Text kept", "Quote the version so the YAML parser preserves its exact string representation.", "ABCFE", "FE", "String 3.10", "yamlQuoted", ["\"3.10\""], "ok"],
        ["Lint", "Workflow valid", "Lint the corrected workflow and confirm the version still reaches the job as text.", "ABCFED", "ED", "Exact version kept", "actionLint", ["# Example: workflow lint passed"], "ok"],
      ],
    },
    {
      short: "Templates, includes and anchors", tag: "technique", title: "Reuse definitions at the right boundary",
      event: "Pipeline reuse",
      body: [
        "Copies drift because each repository or job can change on its own. GitLab supports YAML anchors and the merge key within one file. For GitLab definitions spanning files, use <code>extends</code> with an <code>include</code> pinned to a reviewed ref.",
        "GitHub Actions supports anchors and aliases, and its workflow syntax does not support the YAML merge key. Share whole jobs across GitHub workflow files through a reusable workflow. Inspect the expansion or validate the caller after changing any reference.",
      ],
      note: ["key", "Pick the smallest reuse boundary that matches the job."],
      changes: [["-", "Replace untracked copies of checkout job defaults"], ["+", "Verify the explicit template or workflow reference"]],
      nodes: {
        A: ["file", "Copied jobs", "Separate job definitions drift when changes reach only one copy of checkout CI."],
        B: ["file", "YAML anchor", "A GitLab anchor names a definition inside one file, which another mapping can merge."],
        C: ["gateway", "GitLab extends", "Extend a hidden template defined locally or supplied in an included file."],
        F: ["storage", "Pinned include", "An include fetches another GitLab definition at its declared, reviewed ref."],
        E: ["worker", "Reusable job", "A GitHub Actions caller runs shared job definitions through workflow_call."],
        D: ["log", "Expanded config", "The GitLab pipeline editor shows the full expanded configuration. GitHub checks the reusable caller with its own validation."],
      },
      links: [["A", "B", "local"], ["B", "C", "inherit"], ["C", "F", "import"], ["F", "E", "alternate"], ["E", "D", "inspect"]],
      frames: [
        ["Error", "Copies drift", "A duplicated job retains an old checkout command after the original moves to the corrected test.", "A", "A", "Copy out of date", "glLint", ["! Example: duplicate job keeps the old runner settings"], "down"],
        ["Anchor", "Defaults shared", "Use a YAML anchor and merge mapping within one GitLab configuration file.", "AB", "AB", "Same file", "glLint", [".base: &base {image: 'node:24'}", "test: {<<: *base, script: ['npm test']}"], "ok"],
        ["Extend", "Template used", "With GitLab extends, a checkout job can inherit a hidden job template even across included files.", "ABC", "BC", "Job inherits", "glLint", ["# In the checkout job: extends: .node-test"], "ok"],
        ["Include", "Ref pinned", "Include the shared file from a reviewed full commit SHA so the referenced template does not drift.", "ABCF", "CF", "Reviewed ref", "glLint", ["include: [{project: 'acme/ci', ref: '<full-commit-sha>', file: '/base.yml'}]"], "ok"],
        ["Reuse", "Caller linked", "Use a GitHub reusable workflow for a separate file instead of sharing local anchors across files.", "ABCFE", "FE", "Call as a job", "actionLint", ["uses: org/repo/.github/workflows/node-ci.yml@v1"], "ok"],
        ["Inspect", "Expansion read", "Inspect GitLab’s Full configuration and validate the GitHub caller against its selected workflow.", "ABCFED", "ED", "Reuse verified", "glLint", ["# GitLab Pipeline editor → Full configuration shows the resolved jobs"], "ok"],
      ],
    },
    {
      short: "Linting pipelines", tag: "technique", title: "Catch configuration errors before queueing",
      event: "Config lint",
      body: [
        "A YAML parser can read a file that still violates the CI platform’s schema. Run a checker for the actual platform while reviewing changes, before the first hosted job tries to use the configuration.",
        "Use actionlint for GitHub Actions, the GitLab CI lint service for GitLab, and CircleCI’s config validator for CircleCI. Fix the checkout trigger typo, rerun the right checker, and require its successful result before merging the workflow change.",
      ],
      note: ["key", "Lint catches configuration errors. A real run checks execution behavior."],
      changes: [["+", "Check each pipeline definition with its own validator"], ["+", "Require lint before merging workflow changes"]],
      nodes: {
        A: ["file", "Broken config", "The rejected checkout config has a syntactically valid YAML key that the platform does not recognize."],
        B: ["worker", "actionlint", "The GitHub workflow checker detects invalid keys, expression issues and other static errors."],
        C: ["gateway", "GitLab lint", "GitLab validates the project’s .gitlab-ci.yml against its own job syntax."],
        F: ["worker", "CircleCI lint", "CircleCI validates the .circleci/config.yml file against its configuration rules."],
        E: ["file", "Corrected config", "Asha updates the GitHub push filter key and validates the affected config again."],
        D: ["gateway", "Required check", "The merge rule requires passing lint for pipeline changes before they can merge."],
      },
      links: [["A", "B", "find"], ["B", "C", "compare"], ["C", "F", "compare"], ["F", "E", "correct"], ["E", "D", "enforce"]],
      frames: [
        ["Error", "Run rejected", "A push filter typo is only discovered after checkout tries to queue the workflow.", "A", "A", "Wrong trigger key", "actionLint", ["! Example: unexpected key branch under push"], "down"],
        ["Actions", "Typo located", "Run the GitHub workflow linter to locate the invalid filter in ci.yml.", "AB", "AB", "Key identified", "actionLint", ["! Example location: .github/workflows/ci.yml, push.branch"], "ok"],
        ["GitLab", "GitLab valid", "Use the GitLab validator for a GitLab copy of the checkout job.", "ABC", "BC", "GitLab checked", "glLint", ["# Example: GitLab configuration valid"], "ok"],
        ["Circle", "CircleCI valid", "Use the CircleCI validator for the CircleCI config file.", "ABCF", "CF", "CircleCI checked", "circleValidate", ["# Example: .circleci/config.yml valid"], "ok"],
        ["Fix", "Filter corrected", "Change GitHub’s push filter from branch to branches and rerun its linter.", "ABCFE", "FE", "Valid filter", "actionLint", ["on: {push: {branches: [main]}}"], "ok"],
        ["Require", "Merge gated", "Make a passing pipeline lint check a merge requirement, then validate behavior in a hosted run.", "ABCFED", "ED", "Lint enforced", "prChecks", ["workflow-lint  pass"], "ok"],
      ],
    },
    {
      short: "Running pipelines locally", tag: "technique", title: "Use local feedback, then verify the hosted run",
      event: "Local workflow",
      body: [
        "A local test can pass with a different operating system, runner image or service setup than CI. Start with checkout’s script, then use <code>act pull_request</code> with Docker to exercise the matching GitHub workflow on a trusted local checkout.",
        "Compare the local runner image and service setup to the hosted job. Use test values in local runs and keep production credentials out of the rehearsal. Check the hosted result for the same commit to verify platform-specific behavior.",
      ],
      note: ["key", "Local runs approximate the hosted runner. Confirm with the real hosted job."],
      changes: [["+", "Reproduce the job locally with a known runtime"], ["+", "Confirm hosted results and record differences"]],
      nodes: {
        A: ["shell", "Local script", "The local checkout commands isolate the project’s install and regression tests before workflow emulation."],
        B: ["worker", "Act runtime", "Act uses Docker to run parts of a GitHub Actions workflow for the selected event."],
        C: ["container", "Runner image", "Compare the image, Node version and installed tools with the hosted job’s environment."],
        F: ["auth", "Lab inputs", "Service containers and test credentials need deliberate setup and may differ from the hosted environment."],
        E: ["server", "Hosted runner", "The hosted job runs in the platform’s actual event context and execution environment."],
        D: ["log", "Run evidence", "The final result compares local evidence with the hosted result for the same revision."],
      },
      links: [["A", "B", "replay"], ["B", "C", "compare"], ["C", "F", "scope"], ["F", "E", "confirm"], ["E", "D", "record"]],
      frames: [
        ["Error", "Hosted red", "Checkout passes on the developer’s machine but fails on the hosted runner because a tool is missing.", "A", "A", "Runtime mismatch", "runView", ["! Example hosted checkout: required tool unavailable"], "down"],
        ["Script", "Local test green", "Run checkout’s locked install and test script directly before diagnosing workflow behavior.", "A", "A", "Script verified", "npmCheck", ["PASS local cart test"], "ok"],
        ["Replay", "Workflow replayed", "Replay the pull_request event in Docker to exercise the checkout workflow locally.", "AB", "AB", "Local event run", "actPr", ["# Example: local pull request job starts"], "ok"],
        ["Compare", "Image gap found", "Compare runtime versions and runner images. Local images may have fewer preinstalled tools.", "ABC", "BC", "Image differs", "nodeVersion", ["# Example: local and hosted Node versions compared"], "ok"],
        ["Scope", "Inputs checked", "Use only lab inputs locally and account for unavailable service integrations or credentials.", "ABCF", "CF", "Test inputs only", "actPr", ["# Example: local run uses a test registry and test identity"], "ok"],
        ["Confirm", "Hosted green", "Run the same revision on the hosted runner and inspect the result after fixing the runtime setup.", "ABCFED", "ED", "Hosted test passes", "runView", ["test  success on hosted checkout run"], "ok"],
      ],
    },
    {
      short: "Recap", tag: "recap", title: "Verify the reviewed automation end to end",
      event: "Pipeline review",
      body: [
        "A checkout release begins with a versioned workflow diff reviewed alongside the application. Static validation checks the pipeline configuration and a local rehearsal gives early feedback on the script and the container.",
        "The hosted run confirms how the workflow behaves on its real runner and event. When Asha and Ben extract the job for reuse, they keep a versioned reference and test the shared change before promoting it.",
      ],
      note: ["key", "Check the source, workflow syntax, execution result and versioned reuse."],
      changes: [["+", "Trace the reviewed checkout workflow to a passing hosted run"]],
      nodes: {
        A: ["file", "Commit", "The committed checkout revision records both application changes and pipeline configuration."],
        B: ["gateway", "Review", "Review ties approval of the workflow change to the revision that will run."],
        C: ["worker", "Lint", "A static checker validates the workflow before it queues a build."],
        F: ["shell", "Local check", "Local runs provide faster feedback about the locked install and checkout script."],
        E: ["server", "Hosted run", "The hosted result verifies configuration, runtime and event behavior in the intended environment."],
        D: ["file", "Versioned reuse", "The verified common logic becomes a reviewed workflow version other jobs can adopt."],
      },
      links: [["A", "B", "review"], ["B", "C", "validate"], ["C", "F", "rehearse"], ["F", "E", "verify"], ["E", "D", "release"]],
      frames: [
        ["Error", "Rule missing", "The team cannot review an untracked workflow edit that broke the checkout check.", "A", "A", "Automation unknown", "workflowDiff", ["! Example: untracked release behavior"], "down"],
        ["Review", "Change approved", "Review the tracked config changes with the checkout code before merging.", "AB", "AB", "Diff reviewed", "workflowStaged", ["# Example: workflow approved for checkout revision"], "ok"],
        ["Lint", "Config passes", "Lint the gated workflow config before sending it to run.", "ABC", "BC", "Schema valid", "actionLint", ["# Example: no linter findings"], "ok"],
        ["Local", "Script tested", "Run the install and cart regression commands in the local development environment.", "ABCF", "CF", "Local evidence", "npmCheck", ["PASS cart survives refresh"], "ok"],
        ["Hosted", "Hosted passes", "The hosted run confirms the checkout job on the intended runner and event.", "ABCFE", "FE", "Hosted evidence", "runView", ["checkout-test  success"], "ok"],
        ["Reuse", "Pin reviewed", "Tag the reusable workflow release and adopt its verified version through code review.", "ABCFED", "ED", "Reuse verified", "reuseTag", ["# Example: checkout callers pin the reviewed v1 workflow"], "ok"],
      ],
    },
  ]),
};
