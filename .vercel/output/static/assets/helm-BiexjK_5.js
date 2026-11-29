const e=[{id:"m01",number:1,title:"Chart foundations",parts:[{id:"p1",title:"Chart layout",topics:[{route:"m01/p1/s1",title:"Chart layout",words:185,minutes:2}]},{id:"p2",title:"Values & templates",topics:[{route:"m01/p2/s1",title:"Values & templates",words:190,minutes:2}]},{id:"p3",title:"Release lifecycle",topics:[{route:"m01/p3/s1",title:"Release lifecycle",words:185,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Authoring charts",parts:[{id:"p1",title:"Template functions",topics:[{route:"m02/p1/s1",title:"Template functions",words:182,minutes:2}]},{id:"p2",title:"Helpers & labels",topics:[{route:"m02/p2/s1",title:"Helpers & labels",words:187,minutes:2}]},{id:"p3",title:"Values schema",topics:[{route:"m02/p3/s1",title:"Values schema",words:182,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Validation & upgrades",parts:[{id:"p1",title:"Lint & render",topics:[{route:"m03/p1/s1",title:"Lint & render",words:199,minutes:2}]},{id:"p2",title:"Diff review & hooks",topics:[{route:"m03/p2/s1",title:"Diff review & hooks",words:204,minutes:2}]},{id:"p3",title:"Rollback limitations",topics:[{route:"m03/p3/s1",title:"Rollback limitations",words:194,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Delivery patterns",parts:[{id:"p1",title:"Dependencies & repositories",topics:[{route:"m04/p1/s1",title:"Dependencies & repositories",words:190,minutes:2}]},{id:"p2",title:"Environment values",topics:[{route:"m04/p2/s1",title:"Environment values",words:185,minutes:2}]},{id:"p3",title:"Chart capstone",topics:[{route:"m04/p3/s1",title:"Chart capstone",words:185,minutes:2}]}],topics:3,minutes:4}],n={"m01/p1/s1":{markdown:`# Chart layout

## Learning goal
Understand chart layout as part of Helm: chart foundations.

## Core concepts
A chart packages templates and defaults; a release is an installed instance with its own values and history.

## Topics in this module
- Chart layout
- Values & templates
- Release lifecycle

## Guided practice
Inspect a small chart and identify Chart.yaml, values.yaml and generated Kubernetes manifests.

For this topic, focus your notes on **Chart layout**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for chart layout. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does chart layout solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Helm documentation](https://helm.sh/docs/)
`,html:`<h3 id="theory-chart-layout">Chart layout</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand chart layout as part of Helm: chart foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A chart packages templates and defaults; a release is an installed instance with its own values and history.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Chart layout</li>
<li>Values &amp; templates</li>
<li>Release lifecycle</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Inspect a small chart and identify Chart.yaml, values.yaml and generated Kubernetes manifests.</p>
<p>For this topic, focus your notes on <strong>Chart layout</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for chart layout. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does chart layout solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://helm.sh/docs/" target="_blank" rel="noopener noreferrer">Helm documentation</a></p>
`,headings:[{id:"theory-chart-layout",label:"Chart layout",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c10_m1_l1",sourceHash:"abde920f9b5bdff80438098b271038744a0ebb9ba12ac3e2ea5f2bb5165c6871"},"m01/p2/s1":{markdown:`# Values & templates

## Learning goal
Understand values & templates as part of Helm: chart foundations.

## Core concepts
A chart packages templates and defaults; a release is an installed instance with its own values and history.

## Topics in this module
- Chart layout
- Values & templates
- Release lifecycle

## Guided practice
Inspect a small chart and identify Chart.yaml, values.yaml and generated Kubernetes manifests.

For this topic, focus your notes on **Values & templates**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for values & templates. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does values & templates solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Helm documentation](https://helm.sh/docs/)
`,html:`<h3 id="theory-values-templates">Values &amp; templates</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand values &amp; templates as part of Helm: chart foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A chart packages templates and defaults; a release is an installed instance with its own values and history.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Chart layout</li>
<li>Values &amp; templates</li>
<li>Release lifecycle</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Inspect a small chart and identify Chart.yaml, values.yaml and generated Kubernetes manifests.</p>
<p>For this topic, focus your notes on <strong>Values &amp; templates</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for values &amp; templates. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does values &amp; templates solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://helm.sh/docs/" target="_blank" rel="noopener noreferrer">Helm documentation</a></p>
`,headings:[{id:"theory-values-templates",label:"Values & templates",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c10_m1_l2",sourceHash:"c0d6cb4e493c0da69f8b7d663a373d846d4d747848a5cc56c3e4b17d9054ff95"},"m01/p3/s1":{markdown:`# Release lifecycle

## Learning goal
Understand release lifecycle as part of Helm: chart foundations.

## Core concepts
A chart packages templates and defaults; a release is an installed instance with its own values and history.

## Topics in this module
- Chart layout
- Values & templates
- Release lifecycle

## Guided practice
Inspect a small chart and identify Chart.yaml, values.yaml and generated Kubernetes manifests.

For this topic, focus your notes on **Release lifecycle**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for release lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does release lifecycle solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Helm documentation](https://helm.sh/docs/)
`,html:`<h3 id="theory-release-lifecycle">Release lifecycle</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand release lifecycle as part of Helm: chart foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A chart packages templates and defaults; a release is an installed instance with its own values and history.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Chart layout</li>
<li>Values &amp; templates</li>
<li>Release lifecycle</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Inspect a small chart and identify Chart.yaml, values.yaml and generated Kubernetes manifests.</p>
<p>For this topic, focus your notes on <strong>Release lifecycle</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for release lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does release lifecycle solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://helm.sh/docs/" target="_blank" rel="noopener noreferrer">Helm documentation</a></p>
`,headings:[{id:"theory-release-lifecycle",label:"Release lifecycle",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c10_m1_l3",sourceHash:"3d5245ecc1bfac344a9f4fe372cd49145630fffa938b6c2cc28115450398d48a"},"m02/p1/s1":{markdown:`# Template functions

## Learning goal
Understand template functions as part of Helm: authoring charts.

## Core concepts
Reusable templates need consistent labels and clear configurable inputs rather than hidden environment-specific assumptions.

## Topics in this module
- Template functions
- Helpers & labels
- Values schema

## Guided practice
Create a service-name helper and a documented values file for a practice chart.

For this topic, focus your notes on **Template functions**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for template functions. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does template functions solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Helm documentation](https://helm.sh/docs/)
`,html:`<h3 id="theory-template-functions">Template functions</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand template functions as part of Helm: authoring charts.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Reusable templates need consistent labels and clear configurable inputs rather than hidden environment-specific assumptions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Template functions</li>
<li>Helpers &amp; labels</li>
<li>Values schema</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Create a service-name helper and a documented values file for a practice chart.</p>
<p>For this topic, focus your notes on <strong>Template functions</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for template functions. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does template functions solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://helm.sh/docs/" target="_blank" rel="noopener noreferrer">Helm documentation</a></p>
`,headings:[{id:"theory-template-functions",label:"Template functions",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c10_m2_l1",sourceHash:"1580701804aee0e30eb8aecc9dd0060c38466dfe906eafbc543a1f9cf7d19153"},"m02/p2/s1":{markdown:`# Helpers & labels

## Learning goal
Understand helpers & labels as part of Helm: authoring charts.

## Core concepts
Reusable templates need consistent labels and clear configurable inputs rather than hidden environment-specific assumptions.

## Topics in this module
- Template functions
- Helpers & labels
- Values schema

## Guided practice
Create a service-name helper and a documented values file for a practice chart.

For this topic, focus your notes on **Helpers & labels**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for helpers & labels. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does helpers & labels solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Helm documentation](https://helm.sh/docs/)
`,html:`<h3 id="theory-helpers-labels">Helpers &amp; labels</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand helpers &amp; labels as part of Helm: authoring charts.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Reusable templates need consistent labels and clear configurable inputs rather than hidden environment-specific assumptions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Template functions</li>
<li>Helpers &amp; labels</li>
<li>Values schema</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Create a service-name helper and a documented values file for a practice chart.</p>
<p>For this topic, focus your notes on <strong>Helpers &amp; labels</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for helpers &amp; labels. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does helpers &amp; labels solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://helm.sh/docs/" target="_blank" rel="noopener noreferrer">Helm documentation</a></p>
`,headings:[{id:"theory-helpers-labels",label:"Helpers & labels",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c10_m2_l2",sourceHash:"cb77a1bee8f4819516d0e6018f1e91f90430b7f35d0f5fe1c329086c12d44e66"},"m02/p3/s1":{markdown:`# Values schema

## Learning goal
Understand values schema as part of Helm: authoring charts.

## Core concepts
Reusable templates need consistent labels and clear configurable inputs rather than hidden environment-specific assumptions.

## Topics in this module
- Template functions
- Helpers & labels
- Values schema

## Guided practice
Create a service-name helper and a documented values file for a practice chart.

For this topic, focus your notes on **Values schema**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for values schema. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does values schema solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Helm documentation](https://helm.sh/docs/)
`,html:`<h3 id="theory-values-schema">Values schema</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand values schema as part of Helm: authoring charts.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Reusable templates need consistent labels and clear configurable inputs rather than hidden environment-specific assumptions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Template functions</li>
<li>Helpers &amp; labels</li>
<li>Values schema</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Create a service-name helper and a documented values file for a practice chart.</p>
<p>For this topic, focus your notes on <strong>Values schema</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for values schema. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does values schema solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://helm.sh/docs/" target="_blank" rel="noopener noreferrer">Helm documentation</a></p>
`,headings:[{id:"theory-values-schema",label:"Values schema",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c10_m2_l3",sourceHash:"774ed4ecf4ead80b6fd56045f4b917342fa0df16b681997fd1587ce26229d18d"},"m03/p1/s1":{markdown:`# Lint & render

## Learning goal
Understand lint & render as part of Helm: validation & upgrades.

## Core concepts
Rendered manifests and actual API compatibility must be reviewed before changing a release. Hooks can have side effects beyond ordinary resources.

## Topics in this module
- Lint & render
- Diff review & hooks
- Rollback limitations

## Guided practice
Use helm lint and helm template on a local chart; review output before any install.

For this topic, focus your notes on **Lint & render**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for lint & render. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does lint & render solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Helm documentation](https://helm.sh/docs/)
`,html:`<h3 id="theory-lint-render">Lint &amp; render</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand lint &amp; render as part of Helm: validation &amp; upgrades.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Rendered manifests and actual API compatibility must be reviewed before changing a release. Hooks can have side effects beyond ordinary resources.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Lint &amp; render</li>
<li>Diff review &amp; hooks</li>
<li>Rollback limitations</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Use helm lint and helm template on a local chart; review output before any install.</p>
<p>For this topic, focus your notes on <strong>Lint &amp; render</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for lint &amp; render. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does lint &amp; render solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://helm.sh/docs/" target="_blank" rel="noopener noreferrer">Helm documentation</a></p>
`,headings:[{id:"theory-lint-render",label:"Lint & render",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c10_m3_l1",sourceHash:"c889d7edf769db5db28d73077c9620d84541e5083ae6ae5817b16af556e3b484"},"m03/p2/s1":{markdown:`# Diff review & hooks

## Learning goal
Understand diff review & hooks as part of Helm: validation & upgrades.

## Core concepts
Rendered manifests and actual API compatibility must be reviewed before changing a release. Hooks can have side effects beyond ordinary resources.

## Topics in this module
- Lint & render
- Diff review & hooks
- Rollback limitations

## Guided practice
Use helm lint and helm template on a local chart; review output before any install.

For this topic, focus your notes on **Diff review & hooks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for diff review & hooks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does diff review & hooks solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Helm documentation](https://helm.sh/docs/)
`,html:`<h3 id="theory-diff-review-hooks">Diff review &amp; hooks</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand diff review &amp; hooks as part of Helm: validation &amp; upgrades.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Rendered manifests and actual API compatibility must be reviewed before changing a release. Hooks can have side effects beyond ordinary resources.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Lint &amp; render</li>
<li>Diff review &amp; hooks</li>
<li>Rollback limitations</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Use helm lint and helm template on a local chart; review output before any install.</p>
<p>For this topic, focus your notes on <strong>Diff review &amp; hooks</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for diff review &amp; hooks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does diff review &amp; hooks solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://helm.sh/docs/" target="_blank" rel="noopener noreferrer">Helm documentation</a></p>
`,headings:[{id:"theory-diff-review-hooks",label:"Diff review & hooks",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c10_m3_l2",sourceHash:"2235156bdb737d94363d79d6d44886f166fcaa16a8cc6817366adb4815a796ea"},"m03/p3/s1":{markdown:`# Rollback limitations

## Learning goal
Understand rollback limitations as part of Helm: validation & upgrades.

## Core concepts
Rendered manifests and actual API compatibility must be reviewed before changing a release. Hooks can have side effects beyond ordinary resources.

## Topics in this module
- Lint & render
- Diff review & hooks
- Rollback limitations

## Guided practice
Use helm lint and helm template on a local chart; review output before any install.

For this topic, focus your notes on **Rollback limitations**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rollback limitations. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does rollback limitations solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Helm documentation](https://helm.sh/docs/)
`,html:`<h3 id="theory-rollback-limitations">Rollback limitations</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand rollback limitations as part of Helm: validation &amp; upgrades.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Rendered manifests and actual API compatibility must be reviewed before changing a release. Hooks can have side effects beyond ordinary resources.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Lint &amp; render</li>
<li>Diff review &amp; hooks</li>
<li>Rollback limitations</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Use helm lint and helm template on a local chart; review output before any install.</p>
<p>For this topic, focus your notes on <strong>Rollback limitations</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rollback limitations. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does rollback limitations solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://helm.sh/docs/" target="_blank" rel="noopener noreferrer">Helm documentation</a></p>
`,headings:[{id:"theory-rollback-limitations",label:"Rollback limitations",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c10_m3_l3",sourceHash:"1b6269c0653328df29f325b2d2fc12201afe9effc67a3f74ccc7d7c0e68cd136"},"m04/p1/s1":{markdown:`# Dependencies & repositories

## Learning goal
Understand dependencies & repositories as part of Helm: delivery patterns.

## Core concepts
Pin dependencies and separate environment values while recording chart and image identity.

## Topics in this module
- Dependencies & repositories
- Environment values
- Chart capstone

## Guided practice
Package a chart for the local training app and document a values change, upgrade check and recovery plan.

For this topic, focus your notes on **Dependencies & repositories**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependencies & repositories. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does dependencies & repositories solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Helm documentation](https://helm.sh/docs/)
`,html:`<h3 id="theory-dependencies-repositories">Dependencies &amp; repositories</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand dependencies &amp; repositories as part of Helm: delivery patterns.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Pin dependencies and separate environment values while recording chart and image identity.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Dependencies &amp; repositories</li>
<li>Environment values</li>
<li>Chart capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Package a chart for the local training app and document a values change, upgrade check and recovery plan.</p>
<p>For this topic, focus your notes on <strong>Dependencies &amp; repositories</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependencies &amp; repositories. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does dependencies &amp; repositories solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://helm.sh/docs/" target="_blank" rel="noopener noreferrer">Helm documentation</a></p>
`,headings:[{id:"theory-dependencies-repositories",label:"Dependencies & repositories",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c10_m4_l1",sourceHash:"e8b0047800262d6274ee57f8193d3a0c31156d2cf15c2ba0f17250e333dfb1b4"},"m04/p2/s1":{markdown:`# Environment values

## Learning goal
Understand environment values as part of Helm: delivery patterns.

## Core concepts
Pin dependencies and separate environment values while recording chart and image identity.

## Topics in this module
- Dependencies & repositories
- Environment values
- Chart capstone

## Guided practice
Package a chart for the local training app and document a values change, upgrade check and recovery plan.

For this topic, focus your notes on **Environment values**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environment values. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does environment values solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Helm documentation](https://helm.sh/docs/)
`,html:`<h3 id="theory-environment-values">Environment values</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand environment values as part of Helm: delivery patterns.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Pin dependencies and separate environment values while recording chart and image identity.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Dependencies &amp; repositories</li>
<li>Environment values</li>
<li>Chart capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Package a chart for the local training app and document a values change, upgrade check and recovery plan.</p>
<p>For this topic, focus your notes on <strong>Environment values</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environment values. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does environment values solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://helm.sh/docs/" target="_blank" rel="noopener noreferrer">Helm documentation</a></p>
`,headings:[{id:"theory-environment-values",label:"Environment values",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c10_m4_l2",sourceHash:"7bdb6c0e12c96a75871d7b6dff52ce566b6cc2e001cf5ddfcbcde7b4ebaf1c1a"},"m04/p3/s1":{markdown:`# Chart capstone

## Learning goal
Understand chart capstone as part of Helm: delivery patterns.

## Core concepts
Pin dependencies and separate environment values while recording chart and image identity.

## Topics in this module
- Dependencies & repositories
- Environment values
- Chart capstone

## Guided practice
Package a chart for the local training app and document a values change, upgrade check and recovery plan.

For this topic, focus your notes on **Chart capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for chart capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does chart capstone solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Helm documentation](https://helm.sh/docs/)
`,html:`<h3 id="theory-chart-capstone">Chart capstone</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand chart capstone as part of Helm: delivery patterns.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Pin dependencies and separate environment values while recording chart and image identity.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Dependencies &amp; repositories</li>
<li>Environment values</li>
<li>Chart capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Package a chart for the local training app and document a values change, upgrade check and recovery plan.</p>
<p>For this topic, focus your notes on <strong>Chart capstone</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for chart capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does chart capstone solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://helm.sh/docs/" target="_blank" rel="noopener noreferrer">Helm documentation</a></p>
`,headings:[{id:"theory-chart-capstone",label:"Chart capstone",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c10_m4_l3",sourceHash:"b7c1025e7d2d355f92fa4e11523dd4e58c26bb91572791a60ecbddf95544a0aa"}},o=[{route:"m01/p1/s1",title:"Chart layout",body:"# Chart layout ## Learning goal Understand chart layout as part of Helm: chart foundations. ## Core concepts A chart packages templates and defaults; a release is an installed instance with its own values and history. ## Topics in this module - Chart layout - Values & templates - Release lifecycle ## Guided practice Inspect a small chart and identify Chart.yaml, values.yaml and generated Kubernetes manifests. For this topic, focus your notes on **Chart layout**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for chart layout. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does chart layout solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Helm documentation](https://helm.sh/docs/)"},{route:"m01/p2/s1",title:"Values & templates",body:"# Values & templates ## Learning goal Understand values & templates as part of Helm: chart foundations. ## Core concepts A chart packages templates and defaults; a release is an installed instance with its own values and history. ## Topics in this module - Chart layout - Values & templates - Release lifecycle ## Guided practice Inspect a small chart and identify Chart.yaml, values.yaml and generated Kubernetes manifests. For this topic, focus your notes on **Values & templates**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for values & templates. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does values & templates solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Helm documentation](https://helm.sh/docs/)"},{route:"m01/p3/s1",title:"Release lifecycle",body:"# Release lifecycle ## Learning goal Understand release lifecycle as part of Helm: chart foundations. ## Core concepts A chart packages templates and defaults; a release is an installed instance with its own values and history. ## Topics in this module - Chart layout - Values & templates - Release lifecycle ## Guided practice Inspect a small chart and identify Chart.yaml, values.yaml and generated Kubernetes manifests. For this topic, focus your notes on **Release lifecycle**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for release lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does release lifecycle solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Helm documentation](https://helm.sh/docs/)"},{route:"m02/p1/s1",title:"Template functions",body:"# Template functions ## Learning goal Understand template functions as part of Helm: authoring charts. ## Core concepts Reusable templates need consistent labels and clear configurable inputs rather than hidden environment-specific assumptions. ## Topics in this module - Template functions - Helpers & labels - Values schema ## Guided practice Create a service-name helper and a documented values file for a practice chart. For this topic, focus your notes on **Template functions**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for template functions. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does template functions solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Helm documentation](https://helm.sh/docs/)"},{route:"m02/p2/s1",title:"Helpers & labels",body:"# Helpers & labels ## Learning goal Understand helpers & labels as part of Helm: authoring charts. ## Core concepts Reusable templates need consistent labels and clear configurable inputs rather than hidden environment-specific assumptions. ## Topics in this module - Template functions - Helpers & labels - Values schema ## Guided practice Create a service-name helper and a documented values file for a practice chart. For this topic, focus your notes on **Helpers & labels**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for helpers & labels. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does helpers & labels solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Helm documentation](https://helm.sh/docs/)"},{route:"m02/p3/s1",title:"Values schema",body:"# Values schema ## Learning goal Understand values schema as part of Helm: authoring charts. ## Core concepts Reusable templates need consistent labels and clear configurable inputs rather than hidden environment-specific assumptions. ## Topics in this module - Template functions - Helpers & labels - Values schema ## Guided practice Create a service-name helper and a documented values file for a practice chart. For this topic, focus your notes on **Values schema**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for values schema. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does values schema solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Helm documentation](https://helm.sh/docs/)"},{route:"m03/p1/s1",title:"Lint & render",body:"# Lint & render ## Learning goal Understand lint & render as part of Helm: validation & upgrades. ## Core concepts Rendered manifests and actual API compatibility must be reviewed before changing a release. Hooks can have side effects beyond ordinary resources. ## Topics in this module - Lint & render - Diff review & hooks - Rollback limitations ## Guided practice Use helm lint and helm template on a local chart; review output before any install. For this topic, focus your notes on **Lint & render**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for lint & render. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does lint & render solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Helm documentation](https://helm.sh/docs/)"},{route:"m03/p2/s1",title:"Diff review & hooks",body:"# Diff review & hooks ## Learning goal Understand diff review & hooks as part of Helm: validation & upgrades. ## Core concepts Rendered manifests and actual API compatibility must be reviewed before changing a release. Hooks can have side effects beyond ordinary resources. ## Topics in this module - Lint & render - Diff review & hooks - Rollback limitations ## Guided practice Use helm lint and helm template on a local chart; review output before any install. For this topic, focus your notes on **Diff review & hooks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for diff review & hooks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does diff review & hooks solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Helm documentation](https://helm.sh/docs/)"},{route:"m03/p3/s1",title:"Rollback limitations",body:"# Rollback limitations ## Learning goal Understand rollback limitations as part of Helm: validation & upgrades. ## Core concepts Rendered manifests and actual API compatibility must be reviewed before changing a release. Hooks can have side effects beyond ordinary resources. ## Topics in this module - Lint & render - Diff review & hooks - Rollback limitations ## Guided practice Use helm lint and helm template on a local chart; review output before any install. For this topic, focus your notes on **Rollback limitations**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rollback limitations. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does rollback limitations solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Helm documentation](https://helm.sh/docs/)"},{route:"m04/p1/s1",title:"Dependencies & repositories",body:"# Dependencies & repositories ## Learning goal Understand dependencies & repositories as part of Helm: delivery patterns. ## Core concepts Pin dependencies and separate environment values while recording chart and image identity. ## Topics in this module - Dependencies & repositories - Environment values - Chart capstone ## Guided practice Package a chart for the local training app and document a values change, upgrade check and recovery plan. For this topic, focus your notes on **Dependencies & repositories**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependencies & repositories. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does dependencies & repositories solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Helm documentation](https://helm.sh/docs/)"},{route:"m04/p2/s1",title:"Environment values",body:"# Environment values ## Learning goal Understand environment values as part of Helm: delivery patterns. ## Core concepts Pin dependencies and separate environment values while recording chart and image identity. ## Topics in this module - Dependencies & repositories - Environment values - Chart capstone ## Guided practice Package a chart for the local training app and document a values change, upgrade check and recovery plan. For this topic, focus your notes on **Environment values**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environment values. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does environment values solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Helm documentation](https://helm.sh/docs/)"},{route:"m04/p3/s1",title:"Chart capstone",body:"# Chart capstone ## Learning goal Understand chart capstone as part of Helm: delivery patterns. ## Core concepts Pin dependencies and separate environment values while recording chart and image identity. ## Topics in this module - Dependencies & repositories - Environment values - Chart capstone ## Guided practice Package a chart for the local training app and document a values change, upgrade check and recovery plan. For this topic, focus your notes on **Chart capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for chart capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does chart capstone solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Helm documentation](https://helm.sh/docs/)"}],i={modules:e,pages:n,search:o};export{i as default,e as modules,n as pages,o as search};
