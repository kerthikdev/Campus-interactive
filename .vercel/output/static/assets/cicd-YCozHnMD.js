const e=[{id:"m01",number:1,title:"Pipeline foundations",parts:[{id:"p1",title:"CI versus delivery",topics:[{route:"m01/p1/s1",title:"CI versus delivery",words:191,minutes:2}]},{id:"p2",title:"Triggers & runners",topics:[{route:"m01/p2/s1",title:"Triggers & runners",words:191,minutes:2}]},{id:"p3",title:"Jobs, steps & artifacts",topics:[{route:"m01/p3/s1",title:"Jobs, steps & artifacts",words:196,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Build & test",parts:[{id:"p1",title:"Dependency caching",topics:[{route:"m02/p1/s1",title:"Dependency caching",words:188,minutes:2}]},{id:"p2",title:"Quality gates",topics:[{route:"m02/p2/s1",title:"Quality gates",words:188,minutes:2}]},{id:"p3",title:"Artifact identity",topics:[{route:"m02/p3/s1",title:"Artifact identity",words:188,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Deployment controls",parts:[{id:"p1",title:"Environments & approvals",topics:[{route:"m03/p1/s1",title:"Environments & approvals",words:193,minutes:2}]},{id:"p2",title:"Secrets & workload identity",topics:[{route:"m03/p2/s1",title:"Secrets & workload identity",words:198,minutes:2}]},{id:"p3",title:"Rollback strategy",topics:[{route:"m03/p3/s1",title:"Rollback strategy",words:188,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Pipeline operations",parts:[{id:"p1",title:"Parallelism & concurrency",topics:[{route:"m04/p1/s1",title:"Parallelism & concurrency",words:186,minutes:2}]},{id:"p2",title:"Failure diagnostics",topics:[{route:"m04/p2/s1",title:"Failure diagnostics",words:181,minutes:2}]},{id:"p3",title:"Delivery capstone",topics:[{route:"m04/p3/s1",title:"Delivery capstone",words:181,minutes:2}]}],topics:3,minutes:4}],i={"m01/p1/s1":{markdown:`# CI versus delivery

## Learning goal
Understand ci versus delivery as part of CI/CD: pipeline foundations.

## Core concepts
CI validates integrated changes. Delivery prepares releasable artifacts; deployment promotes them into an environment.

## Topics in this module
- CI versus delivery
- Triggers & runners
- Jobs, steps & artifacts

## Guided practice
Diagram a pipeline from pull request through tests, artifact publication and a reviewed release.

For this topic, focus your notes on **CI versus delivery**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ci versus delivery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does ci versus delivery solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[CI/CD documentation](https://docs.github.com/en/actions)
`,html:`<h3 id="theory-ci-versus-delivery">CI versus delivery</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand ci versus delivery as part of CI/CD: pipeline foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>CI validates integrated changes. Delivery prepares releasable artifacts; deployment promotes them into an environment.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>CI versus delivery</li>
<li>Triggers &amp; runners</li>
<li>Jobs, steps &amp; artifacts</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Diagram a pipeline from pull request through tests, artifact publication and a reviewed release.</p>
<p>For this topic, focus your notes on <strong>CI versus delivery</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ci versus delivery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does ci versus delivery solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.github.com/en/actions" target="_blank" rel="noopener noreferrer">CI/CD documentation</a></p>
`,headings:[{id:"theory-ci-versus-delivery",label:"CI versus delivery",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c6_m1_l1",sourceHash:"765e10682e30d9d5787c37ddc77dbc8efcea5f584f9a79998db854c14d04fb96"},"m01/p2/s1":{markdown:`# Triggers & runners

## Learning goal
Understand triggers & runners as part of CI/CD: pipeline foundations.

## Core concepts
CI validates integrated changes. Delivery prepares releasable artifacts; deployment promotes them into an environment.

## Topics in this module
- CI versus delivery
- Triggers & runners
- Jobs, steps & artifacts

## Guided practice
Diagram a pipeline from pull request through tests, artifact publication and a reviewed release.

For this topic, focus your notes on **Triggers & runners**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for triggers & runners. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does triggers & runners solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[CI/CD documentation](https://docs.github.com/en/actions)
`,html:`<h3 id="theory-triggers-runners">Triggers &amp; runners</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand triggers &amp; runners as part of CI/CD: pipeline foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>CI validates integrated changes. Delivery prepares releasable artifacts; deployment promotes them into an environment.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>CI versus delivery</li>
<li>Triggers &amp; runners</li>
<li>Jobs, steps &amp; artifacts</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Diagram a pipeline from pull request through tests, artifact publication and a reviewed release.</p>
<p>For this topic, focus your notes on <strong>Triggers &amp; runners</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for triggers &amp; runners. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does triggers &amp; runners solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.github.com/en/actions" target="_blank" rel="noopener noreferrer">CI/CD documentation</a></p>
`,headings:[{id:"theory-triggers-runners",label:"Triggers & runners",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c6_m1_l2",sourceHash:"09bab9f652b501185315632660561d74f3d09792ba6c052492b9e4d2c938ac4b"},"m01/p3/s1":{markdown:`# Jobs, steps & artifacts

## Learning goal
Understand jobs, steps & artifacts as part of CI/CD: pipeline foundations.

## Core concepts
CI validates integrated changes. Delivery prepares releasable artifacts; deployment promotes them into an environment.

## Topics in this module
- CI versus delivery
- Triggers & runners
- Jobs, steps & artifacts

## Guided practice
Diagram a pipeline from pull request through tests, artifact publication and a reviewed release.

For this topic, focus your notes on **Jobs, steps & artifacts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for jobs, steps & artifacts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does jobs, steps & artifacts solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[CI/CD documentation](https://docs.github.com/en/actions)
`,html:`<h3 id="theory-jobs-steps-artifacts">Jobs, steps &amp; artifacts</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand jobs, steps &amp; artifacts as part of CI/CD: pipeline foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>CI validates integrated changes. Delivery prepares releasable artifacts; deployment promotes them into an environment.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>CI versus delivery</li>
<li>Triggers &amp; runners</li>
<li>Jobs, steps &amp; artifacts</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Diagram a pipeline from pull request through tests, artifact publication and a reviewed release.</p>
<p>For this topic, focus your notes on <strong>Jobs, steps &amp; artifacts</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for jobs, steps &amp; artifacts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does jobs, steps &amp; artifacts solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.github.com/en/actions" target="_blank" rel="noopener noreferrer">CI/CD documentation</a></p>
`,headings:[{id:"theory-jobs-steps-artifacts",label:"Jobs, steps & artifacts",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c6_m1_l3",sourceHash:"90853f6355dad736c31b7a8ba78ed31e19efa5bbcea7fab8bf7bf461540c380b"},"m02/p1/s1":{markdown:`# Dependency caching

## Learning goal
Understand dependency caching as part of CI/CD: build & test.

## Core concepts
Caches accelerate builds but are not release artifacts. Identify the exact source and artifact used in a deployment.

## Topics in this module
- Dependency caching
- Quality gates
- Artifact identity

## Guided practice
Write a pipeline draft that installs locked dependencies, runs tests and retains a versioned artifact.

For this topic, focus your notes on **Dependency caching**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependency caching. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does dependency caching solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[CI/CD documentation](https://docs.github.com/en/actions)
`,html:`<h3 id="theory-dependency-caching">Dependency caching</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand dependency caching as part of CI/CD: build &amp; test.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Caches accelerate builds but are not release artifacts. Identify the exact source and artifact used in a deployment.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Dependency caching</li>
<li>Quality gates</li>
<li>Artifact identity</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a pipeline draft that installs locked dependencies, runs tests and retains a versioned artifact.</p>
<p>For this topic, focus your notes on <strong>Dependency caching</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependency caching. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does dependency caching solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.github.com/en/actions" target="_blank" rel="noopener noreferrer">CI/CD documentation</a></p>
`,headings:[{id:"theory-dependency-caching",label:"Dependency caching",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c6_m2_l1",sourceHash:"c4766c07ddaf8d1bcf3b796c642a959adaad1e08aab60ab8d2133a6c61ed71b0"},"m02/p2/s1":{markdown:`# Quality gates

## Learning goal
Understand quality gates as part of CI/CD: build & test.

## Core concepts
Caches accelerate builds but are not release artifacts. Identify the exact source and artifact used in a deployment.

## Topics in this module
- Dependency caching
- Quality gates
- Artifact identity

## Guided practice
Write a pipeline draft that installs locked dependencies, runs tests and retains a versioned artifact.

For this topic, focus your notes on **Quality gates**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for quality gates. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does quality gates solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[CI/CD documentation](https://docs.github.com/en/actions)
`,html:`<h3 id="theory-quality-gates">Quality gates</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand quality gates as part of CI/CD: build &amp; test.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Caches accelerate builds but are not release artifacts. Identify the exact source and artifact used in a deployment.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Dependency caching</li>
<li>Quality gates</li>
<li>Artifact identity</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a pipeline draft that installs locked dependencies, runs tests and retains a versioned artifact.</p>
<p>For this topic, focus your notes on <strong>Quality gates</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for quality gates. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does quality gates solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.github.com/en/actions" target="_blank" rel="noopener noreferrer">CI/CD documentation</a></p>
`,headings:[{id:"theory-quality-gates",label:"Quality gates",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c6_m2_l2",sourceHash:"3daed8be2d93c54bb2009f81a0a25e122e06006b3d6994cc6005254851fb8a30"},"m02/p3/s1":{markdown:`# Artifact identity

## Learning goal
Understand artifact identity as part of CI/CD: build & test.

## Core concepts
Caches accelerate builds but are not release artifacts. Identify the exact source and artifact used in a deployment.

## Topics in this module
- Dependency caching
- Quality gates
- Artifact identity

## Guided practice
Write a pipeline draft that installs locked dependencies, runs tests and retains a versioned artifact.

For this topic, focus your notes on **Artifact identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for artifact identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does artifact identity solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[CI/CD documentation](https://docs.github.com/en/actions)
`,html:`<h3 id="theory-artifact-identity">Artifact identity</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand artifact identity as part of CI/CD: build &amp; test.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Caches accelerate builds but are not release artifacts. Identify the exact source and artifact used in a deployment.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Dependency caching</li>
<li>Quality gates</li>
<li>Artifact identity</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a pipeline draft that installs locked dependencies, runs tests and retains a versioned artifact.</p>
<p>For this topic, focus your notes on <strong>Artifact identity</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for artifact identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does artifact identity solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.github.com/en/actions" target="_blank" rel="noopener noreferrer">CI/CD documentation</a></p>
`,headings:[{id:"theory-artifact-identity",label:"Artifact identity",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c6_m2_l3",sourceHash:"c9a09ecef41620ddfc1474b2659c70501d10aacfb935135fdfdd62c60e84a06e"},"m03/p1/s1":{markdown:`# Environments & approvals

## Learning goal
Understand environments & approvals as part of CI/CD: deployment controls.

## Core concepts
Environment access and approval controls should match the deployment risk. Prefer short-lived credentials where the platform supports them.

## Topics in this module
- Environments & approvals
- Secrets & workload identity
- Rollback strategy

## Guided practice
Define a staging-to-production promotion policy and a rollback check for a sample application.

For this topic, focus your notes on **Environments & approvals**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environments & approvals. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does environments & approvals solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[CI/CD documentation](https://docs.github.com/en/actions)
`,html:`<h3 id="theory-environments-approvals">Environments &amp; approvals</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand environments &amp; approvals as part of CI/CD: deployment controls.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Environment access and approval controls should match the deployment risk. Prefer short-lived credentials where the platform supports them.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Environments &amp; approvals</li>
<li>Secrets &amp; workload identity</li>
<li>Rollback strategy</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Define a staging-to-production promotion policy and a rollback check for a sample application.</p>
<p>For this topic, focus your notes on <strong>Environments &amp; approvals</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environments &amp; approvals. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does environments &amp; approvals solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.github.com/en/actions" target="_blank" rel="noopener noreferrer">CI/CD documentation</a></p>
`,headings:[{id:"theory-environments-approvals",label:"Environments & approvals",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c6_m3_l1",sourceHash:"a16bdee4189b5e6f5ad6c5d42655cbcd91677f4404f56bd2eacbce836abdeccc"},"m03/p2/s1":{markdown:`# Secrets & workload identity

## Learning goal
Understand secrets & workload identity as part of CI/CD: deployment controls.

## Core concepts
Environment access and approval controls should match the deployment risk. Prefer short-lived credentials where the platform supports them.

## Topics in this module
- Environments & approvals
- Secrets & workload identity
- Rollback strategy

## Guided practice
Define a staging-to-production promotion policy and a rollback check for a sample application.

For this topic, focus your notes on **Secrets & workload identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for secrets & workload identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does secrets & workload identity solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[CI/CD documentation](https://docs.github.com/en/actions)
`,html:`<h3 id="theory-secrets-workload-identity">Secrets &amp; workload identity</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand secrets &amp; workload identity as part of CI/CD: deployment controls.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Environment access and approval controls should match the deployment risk. Prefer short-lived credentials where the platform supports them.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Environments &amp; approvals</li>
<li>Secrets &amp; workload identity</li>
<li>Rollback strategy</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Define a staging-to-production promotion policy and a rollback check for a sample application.</p>
<p>For this topic, focus your notes on <strong>Secrets &amp; workload identity</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for secrets &amp; workload identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does secrets &amp; workload identity solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.github.com/en/actions" target="_blank" rel="noopener noreferrer">CI/CD documentation</a></p>
`,headings:[{id:"theory-secrets-workload-identity",label:"Secrets & workload identity",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c6_m3_l2",sourceHash:"14db6bf6a6e571aa6ab704ddb8a995e74e259543d2080fc8a2fcb78698ec34b3"},"m03/p3/s1":{markdown:`# Rollback strategy

## Learning goal
Understand rollback strategy as part of CI/CD: deployment controls.

## Core concepts
Environment access and approval controls should match the deployment risk. Prefer short-lived credentials where the platform supports them.

## Topics in this module
- Environments & approvals
- Secrets & workload identity
- Rollback strategy

## Guided practice
Define a staging-to-production promotion policy and a rollback check for a sample application.

For this topic, focus your notes on **Rollback strategy**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rollback strategy. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does rollback strategy solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[CI/CD documentation](https://docs.github.com/en/actions)
`,html:`<h3 id="theory-rollback-strategy">Rollback strategy</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand rollback strategy as part of CI/CD: deployment controls.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Environment access and approval controls should match the deployment risk. Prefer short-lived credentials where the platform supports them.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Environments &amp; approvals</li>
<li>Secrets &amp; workload identity</li>
<li>Rollback strategy</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Define a staging-to-production promotion policy and a rollback check for a sample application.</p>
<p>For this topic, focus your notes on <strong>Rollback strategy</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rollback strategy. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does rollback strategy solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.github.com/en/actions" target="_blank" rel="noopener noreferrer">CI/CD documentation</a></p>
`,headings:[{id:"theory-rollback-strategy",label:"Rollback strategy",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c6_m3_l3",sourceHash:"1a60ee895414a77286071e36947b6b2a4e898596d450d1be7e95d8708ba25f37"},"m04/p1/s1":{markdown:`# Parallelism & concurrency

## Learning goal
Understand parallelism & concurrency as part of CI/CD: pipeline operations.

## Core concepts
A useful pipeline reports actionable failures and prevents conflicting deployment operations.

## Topics in this module
- Parallelism & concurrency
- Failure diagnostics
- Delivery capstone

## Guided practice
Simulate a failed test, failed build and failed health check; document which stage blocks release.

For this topic, focus your notes on **Parallelism & concurrency**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for parallelism & concurrency. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does parallelism & concurrency solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[CI/CD documentation](https://docs.github.com/en/actions)
`,html:`<h3 id="theory-parallelism-concurrency">Parallelism &amp; concurrency</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand parallelism &amp; concurrency as part of CI/CD: pipeline operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A useful pipeline reports actionable failures and prevents conflicting deployment operations.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Parallelism &amp; concurrency</li>
<li>Failure diagnostics</li>
<li>Delivery capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Simulate a failed test, failed build and failed health check; document which stage blocks release.</p>
<p>For this topic, focus your notes on <strong>Parallelism &amp; concurrency</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for parallelism &amp; concurrency. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does parallelism &amp; concurrency solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.github.com/en/actions" target="_blank" rel="noopener noreferrer">CI/CD documentation</a></p>
`,headings:[{id:"theory-parallelism-concurrency",label:"Parallelism & concurrency",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c6_m4_l1",sourceHash:"ede9eecc44dddb049c58c900dc0ddf8df868202d6c5427d5a19ca427c7daaff8"},"m04/p2/s1":{markdown:`# Failure diagnostics

## Learning goal
Understand failure diagnostics as part of CI/CD: pipeline operations.

## Core concepts
A useful pipeline reports actionable failures and prevents conflicting deployment operations.

## Topics in this module
- Parallelism & concurrency
- Failure diagnostics
- Delivery capstone

## Guided practice
Simulate a failed test, failed build and failed health check; document which stage blocks release.

For this topic, focus your notes on **Failure diagnostics**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for failure diagnostics. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does failure diagnostics solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[CI/CD documentation](https://docs.github.com/en/actions)
`,html:`<h3 id="theory-failure-diagnostics">Failure diagnostics</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand failure diagnostics as part of CI/CD: pipeline operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A useful pipeline reports actionable failures and prevents conflicting deployment operations.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Parallelism &amp; concurrency</li>
<li>Failure diagnostics</li>
<li>Delivery capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Simulate a failed test, failed build and failed health check; document which stage blocks release.</p>
<p>For this topic, focus your notes on <strong>Failure diagnostics</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for failure diagnostics. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does failure diagnostics solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.github.com/en/actions" target="_blank" rel="noopener noreferrer">CI/CD documentation</a></p>
`,headings:[{id:"theory-failure-diagnostics",label:"Failure diagnostics",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c6_m4_l2",sourceHash:"6054296035526db06932498b110a200a6ea092c1bd826f54aa5078c77b6b66cf"},"m04/p3/s1":{markdown:`# Delivery capstone

## Learning goal
Understand delivery capstone as part of CI/CD: pipeline operations.

## Core concepts
A useful pipeline reports actionable failures and prevents conflicting deployment operations.

## Topics in this module
- Parallelism & concurrency
- Failure diagnostics
- Delivery capstone

## Guided practice
Simulate a failed test, failed build and failed health check; document which stage blocks release.

For this topic, focus your notes on **Delivery capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for delivery capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does delivery capstone solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[CI/CD documentation](https://docs.github.com/en/actions)
`,html:`<h3 id="theory-delivery-capstone">Delivery capstone</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand delivery capstone as part of CI/CD: pipeline operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A useful pipeline reports actionable failures and prevents conflicting deployment operations.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Parallelism &amp; concurrency</li>
<li>Failure diagnostics</li>
<li>Delivery capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Simulate a failed test, failed build and failed health check; document which stage blocks release.</p>
<p>For this topic, focus your notes on <strong>Delivery capstone</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for delivery capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does delivery capstone solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.github.com/en/actions" target="_blank" rel="noopener noreferrer">CI/CD documentation</a></p>
`,headings:[{id:"theory-delivery-capstone",label:"Delivery capstone",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c6_m4_l3",sourceHash:"b1975f5d167c79e1d35dea9534c5564ef2d3f1f1b6a7df5b2e99b143690f4985"}},n=[{route:"m01/p1/s1",title:"CI versus delivery",body:"# CI versus delivery ## Learning goal Understand ci versus delivery as part of CI/CD: pipeline foundations. ## Core concepts CI validates integrated changes. Delivery prepares releasable artifacts; deployment promotes them into an environment. ## Topics in this module - CI versus delivery - Triggers & runners - Jobs, steps & artifacts ## Guided practice Diagram a pipeline from pull request through tests, artifact publication and a reviewed release. For this topic, focus your notes on **CI versus delivery**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ci versus delivery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does ci versus delivery solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [CI/CD documentation](https://docs.github.com/en/actions)"},{route:"m01/p2/s1",title:"Triggers & runners",body:"# Triggers & runners ## Learning goal Understand triggers & runners as part of CI/CD: pipeline foundations. ## Core concepts CI validates integrated changes. Delivery prepares releasable artifacts; deployment promotes them into an environment. ## Topics in this module - CI versus delivery - Triggers & runners - Jobs, steps & artifacts ## Guided practice Diagram a pipeline from pull request through tests, artifact publication and a reviewed release. For this topic, focus your notes on **Triggers & runners**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for triggers & runners. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does triggers & runners solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [CI/CD documentation](https://docs.github.com/en/actions)"},{route:"m01/p3/s1",title:"Jobs, steps & artifacts",body:"# Jobs, steps & artifacts ## Learning goal Understand jobs, steps & artifacts as part of CI/CD: pipeline foundations. ## Core concepts CI validates integrated changes. Delivery prepares releasable artifacts; deployment promotes them into an environment. ## Topics in this module - CI versus delivery - Triggers & runners - Jobs, steps & artifacts ## Guided practice Diagram a pipeline from pull request through tests, artifact publication and a reviewed release. For this topic, focus your notes on **Jobs, steps & artifacts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for jobs, steps & artifacts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does jobs, steps & artifacts solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [CI/CD documentation](https://docs.github.com/en/actions)"},{route:"m02/p1/s1",title:"Dependency caching",body:"# Dependency caching ## Learning goal Understand dependency caching as part of CI/CD: build & test. ## Core concepts Caches accelerate builds but are not release artifacts. Identify the exact source and artifact used in a deployment. ## Topics in this module - Dependency caching - Quality gates - Artifact identity ## Guided practice Write a pipeline draft that installs locked dependencies, runs tests and retains a versioned artifact. For this topic, focus your notes on **Dependency caching**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependency caching. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does dependency caching solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [CI/CD documentation](https://docs.github.com/en/actions)"},{route:"m02/p2/s1",title:"Quality gates",body:"# Quality gates ## Learning goal Understand quality gates as part of CI/CD: build & test. ## Core concepts Caches accelerate builds but are not release artifacts. Identify the exact source and artifact used in a deployment. ## Topics in this module - Dependency caching - Quality gates - Artifact identity ## Guided practice Write a pipeline draft that installs locked dependencies, runs tests and retains a versioned artifact. For this topic, focus your notes on **Quality gates**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for quality gates. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does quality gates solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [CI/CD documentation](https://docs.github.com/en/actions)"},{route:"m02/p3/s1",title:"Artifact identity",body:"# Artifact identity ## Learning goal Understand artifact identity as part of CI/CD: build & test. ## Core concepts Caches accelerate builds but are not release artifacts. Identify the exact source and artifact used in a deployment. ## Topics in this module - Dependency caching - Quality gates - Artifact identity ## Guided practice Write a pipeline draft that installs locked dependencies, runs tests and retains a versioned artifact. For this topic, focus your notes on **Artifact identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for artifact identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does artifact identity solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [CI/CD documentation](https://docs.github.com/en/actions)"},{route:"m03/p1/s1",title:"Environments & approvals",body:"# Environments & approvals ## Learning goal Understand environments & approvals as part of CI/CD: deployment controls. ## Core concepts Environment access and approval controls should match the deployment risk. Prefer short-lived credentials where the platform supports them. ## Topics in this module - Environments & approvals - Secrets & workload identity - Rollback strategy ## Guided practice Define a staging-to-production promotion policy and a rollback check for a sample application. For this topic, focus your notes on **Environments & approvals**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environments & approvals. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does environments & approvals solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [CI/CD documentation](https://docs.github.com/en/actions)"},{route:"m03/p2/s1",title:"Secrets & workload identity",body:"# Secrets & workload identity ## Learning goal Understand secrets & workload identity as part of CI/CD: deployment controls. ## Core concepts Environment access and approval controls should match the deployment risk. Prefer short-lived credentials where the platform supports them. ## Topics in this module - Environments & approvals - Secrets & workload identity - Rollback strategy ## Guided practice Define a staging-to-production promotion policy and a rollback check for a sample application. For this topic, focus your notes on **Secrets & workload identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for secrets & workload identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does secrets & workload identity solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [CI/CD documentation](https://docs.github.com/en/actions)"},{route:"m03/p3/s1",title:"Rollback strategy",body:"# Rollback strategy ## Learning goal Understand rollback strategy as part of CI/CD: deployment controls. ## Core concepts Environment access and approval controls should match the deployment risk. Prefer short-lived credentials where the platform supports them. ## Topics in this module - Environments & approvals - Secrets & workload identity - Rollback strategy ## Guided practice Define a staging-to-production promotion policy and a rollback check for a sample application. For this topic, focus your notes on **Rollback strategy**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rollback strategy. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does rollback strategy solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [CI/CD documentation](https://docs.github.com/en/actions)"},{route:"m04/p1/s1",title:"Parallelism & concurrency",body:"# Parallelism & concurrency ## Learning goal Understand parallelism & concurrency as part of CI/CD: pipeline operations. ## Core concepts A useful pipeline reports actionable failures and prevents conflicting deployment operations. ## Topics in this module - Parallelism & concurrency - Failure diagnostics - Delivery capstone ## Guided practice Simulate a failed test, failed build and failed health check; document which stage blocks release. For this topic, focus your notes on **Parallelism & concurrency**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for parallelism & concurrency. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does parallelism & concurrency solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [CI/CD documentation](https://docs.github.com/en/actions)"},{route:"m04/p2/s1",title:"Failure diagnostics",body:"# Failure diagnostics ## Learning goal Understand failure diagnostics as part of CI/CD: pipeline operations. ## Core concepts A useful pipeline reports actionable failures and prevents conflicting deployment operations. ## Topics in this module - Parallelism & concurrency - Failure diagnostics - Delivery capstone ## Guided practice Simulate a failed test, failed build and failed health check; document which stage blocks release. For this topic, focus your notes on **Failure diagnostics**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for failure diagnostics. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does failure diagnostics solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [CI/CD documentation](https://docs.github.com/en/actions)"},{route:"m04/p3/s1",title:"Delivery capstone",body:"# Delivery capstone ## Learning goal Understand delivery capstone as part of CI/CD: pipeline operations. ## Core concepts A useful pipeline reports actionable failures and prevents conflicting deployment operations. ## Topics in this module - Parallelism & concurrency - Failure diagnostics - Delivery capstone ## Guided practice Simulate a failed test, failed build and failed health check; document which stage blocks release. For this topic, focus your notes on **Delivery capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for delivery capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does delivery capstone solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [CI/CD documentation](https://docs.github.com/en/actions)"}],o={modules:e,pages:i,search:n};export{o as default,e as modules,i as pages,n as search};
