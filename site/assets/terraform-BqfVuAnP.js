const e=[{id:"m01",number:1,title:"Terraform model",parts:[{id:"p1",title:"Providers & resources",topics:[{route:"m01/p1/s1",title:"Providers & resources",words:198,minutes:2}]},{id:"p2",title:"Variables & outputs",topics:[{route:"m01/p2/s1",title:"Variables & outputs",words:198,minutes:2}]},{id:"p3",title:"Plan and apply",topics:[{route:"m01/p3/s1",title:"Plan and apply",words:198,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"State & collaboration",parts:[{id:"p1",title:"State identity",topics:[{route:"m02/p1/s1",title:"State identity",words:189,minutes:2}]},{id:"p2",title:"Backends & locking",topics:[{route:"m02/p2/s1",title:"Backends & locking",words:194,minutes:2}]},{id:"p3",title:"Sensitive data handling",topics:[{route:"m02/p3/s1",title:"Sensitive data handling",words:194,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Reusable infrastructure",parts:[{id:"p1",title:"Modules & version pins",topics:[{route:"m03/p1/s1",title:"Modules & version pins",words:203,minutes:2}]},{id:"p2",title:"Dependencies & lifecycle",topics:[{route:"m03/p2/s1",title:"Dependencies & lifecycle",words:198,minutes:2}]},{id:"p3",title:"Imports & moved resources",topics:[{route:"m03/p3/s1",title:"Imports & moved resources",words:203,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Operational workflow",parts:[{id:"p1",title:"Formatting & validation",topics:[{route:"m04/p1/s1",title:"Formatting & validation",words:190,minutes:2}]},{id:"p2",title:"Plan review in CI",topics:[{route:"m04/p2/s1",title:"Plan review in CI",words:195,minutes:2}]},{id:"p3",title:"Infrastructure capstone",topics:[{route:"m04/p3/s1",title:"Infrastructure capstone",words:185,minutes:2}]}],topics:3,minutes:4}],o={"m01/p1/s1":{markdown:`# Providers & resources

## Learning goal
Understand providers & resources as part of Terraform: terraform model.

## Core concepts
Terraform describes infrastructure through provider-backed resources. A reviewed plan is a proposal for changes, not an automatic approval to apply it.

## Topics in this module
- Providers & resources
- Variables & outputs
- Plan and apply

## Guided practice
Draft a small configuration and explain each resource, input and output without provisioning cloud services.

For this topic, focus your notes on **Providers & resources**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for providers & resources. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does providers & resources solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Terraform documentation](https://developer.hashicorp.com/terraform/intro)
`,html:`<h3 id="theory-providers-resources">Providers &amp; resources</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand providers &amp; resources as part of Terraform: terraform model.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Terraform describes infrastructure through provider-backed resources. A reviewed plan is a proposal for changes, not an automatic approval to apply it.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Providers &amp; resources</li>
<li>Variables &amp; outputs</li>
<li>Plan and apply</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a small configuration and explain each resource, input and output without provisioning cloud services.</p>
<p>For this topic, focus your notes on <strong>Providers &amp; resources</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for providers &amp; resources. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does providers &amp; resources solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://developer.hashicorp.com/terraform/intro" target="_blank" rel="noopener noreferrer">Terraform documentation</a></p>
`,headings:[{id:"theory-providers-resources",label:"Providers & resources",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c12_m1_l1",sourceHash:"0daa3fb6c073da64570dafe5f3ed569d425d03c6a1d10be296d2b12f48d9b85c"},"m01/p2/s1":{markdown:`# Variables & outputs

## Learning goal
Understand variables & outputs as part of Terraform: terraform model.

## Core concepts
Terraform describes infrastructure through provider-backed resources. A reviewed plan is a proposal for changes, not an automatic approval to apply it.

## Topics in this module
- Providers & resources
- Variables & outputs
- Plan and apply

## Guided practice
Draft a small configuration and explain each resource, input and output without provisioning cloud services.

For this topic, focus your notes on **Variables & outputs**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for variables & outputs. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does variables & outputs solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Terraform documentation](https://developer.hashicorp.com/terraform/intro)
`,html:`<h3 id="theory-variables-outputs">Variables &amp; outputs</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand variables &amp; outputs as part of Terraform: terraform model.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Terraform describes infrastructure through provider-backed resources. A reviewed plan is a proposal for changes, not an automatic approval to apply it.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Providers &amp; resources</li>
<li>Variables &amp; outputs</li>
<li>Plan and apply</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a small configuration and explain each resource, input and output without provisioning cloud services.</p>
<p>For this topic, focus your notes on <strong>Variables &amp; outputs</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for variables &amp; outputs. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does variables &amp; outputs solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://developer.hashicorp.com/terraform/intro" target="_blank" rel="noopener noreferrer">Terraform documentation</a></p>
`,headings:[{id:"theory-variables-outputs",label:"Variables & outputs",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c12_m1_l2",sourceHash:"3410f9e50772359534065fc15e40f0958e05ea8debf05b57f3b61c4cf3ef02bc"},"m01/p3/s1":{markdown:`# Plan and apply

## Learning goal
Understand plan and apply as part of Terraform: terraform model.

## Core concepts
Terraform describes infrastructure through provider-backed resources. A reviewed plan is a proposal for changes, not an automatic approval to apply it.

## Topics in this module
- Providers & resources
- Variables & outputs
- Plan and apply

## Guided practice
Draft a small configuration and explain each resource, input and output without provisioning cloud services.

For this topic, focus your notes on **Plan and apply**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for plan and apply. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does plan and apply solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Terraform documentation](https://developer.hashicorp.com/terraform/intro)
`,html:`<h3 id="theory-plan-and-apply">Plan and apply</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand plan and apply as part of Terraform: terraform model.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Terraform describes infrastructure through provider-backed resources. A reviewed plan is a proposal for changes, not an automatic approval to apply it.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Providers &amp; resources</li>
<li>Variables &amp; outputs</li>
<li>Plan and apply</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a small configuration and explain each resource, input and output without provisioning cloud services.</p>
<p>For this topic, focus your notes on <strong>Plan and apply</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for plan and apply. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does plan and apply solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://developer.hashicorp.com/terraform/intro" target="_blank" rel="noopener noreferrer">Terraform documentation</a></p>
`,headings:[{id:"theory-plan-and-apply",label:"Plan and apply",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c12_m1_l3",sourceHash:"a3bc068b1911e00106c29f28e9af5952304c5cc4bf9bf45c1aea074fa3794a41"},"m02/p1/s1":{markdown:`# State identity

## Learning goal
Understand state identity as part of Terraform: state & collaboration.

## Core concepts
State maps configuration addresses to managed objects and can contain sensitive values. Backend and locking behavior need explicit planning.

## Topics in this module
- State identity
- Backends & locking
- Sensitive data handling

## Guided practice
Document who can read/write the practice state and how concurrent changes are prevented.

For this topic, focus your notes on **State identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for state identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does state identity solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Terraform documentation](https://developer.hashicorp.com/terraform/intro)
`,html:`<h3 id="theory-state-identity">State identity</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand state identity as part of Terraform: state &amp; collaboration.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>State maps configuration addresses to managed objects and can contain sensitive values. Backend and locking behavior need explicit planning.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>State identity</li>
<li>Backends &amp; locking</li>
<li>Sensitive data handling</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Document who can read/write the practice state and how concurrent changes are prevented.</p>
<p>For this topic, focus your notes on <strong>State identity</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for state identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does state identity solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://developer.hashicorp.com/terraform/intro" target="_blank" rel="noopener noreferrer">Terraform documentation</a></p>
`,headings:[{id:"theory-state-identity",label:"State identity",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c12_m2_l1",sourceHash:"f51caeccc7fa015f9c6e5392d08105aa5021a97814310cc0313074170d9fbbec"},"m02/p2/s1":{markdown:`# Backends & locking

## Learning goal
Understand backends & locking as part of Terraform: state & collaboration.

## Core concepts
State maps configuration addresses to managed objects and can contain sensitive values. Backend and locking behavior need explicit planning.

## Topics in this module
- State identity
- Backends & locking
- Sensitive data handling

## Guided practice
Document who can read/write the practice state and how concurrent changes are prevented.

For this topic, focus your notes on **Backends & locking**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for backends & locking. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does backends & locking solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Terraform documentation](https://developer.hashicorp.com/terraform/intro)
`,html:`<h3 id="theory-backends-locking">Backends &amp; locking</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand backends &amp; locking as part of Terraform: state &amp; collaboration.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>State maps configuration addresses to managed objects and can contain sensitive values. Backend and locking behavior need explicit planning.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>State identity</li>
<li>Backends &amp; locking</li>
<li>Sensitive data handling</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Document who can read/write the practice state and how concurrent changes are prevented.</p>
<p>For this topic, focus your notes on <strong>Backends &amp; locking</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for backends &amp; locking. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does backends &amp; locking solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://developer.hashicorp.com/terraform/intro" target="_blank" rel="noopener noreferrer">Terraform documentation</a></p>
`,headings:[{id:"theory-backends-locking",label:"Backends & locking",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c12_m2_l2",sourceHash:"a71b62eba956647651301880cca4148d3bec05783a8734a9f0f02d0fe6cae709"},"m02/p3/s1":{markdown:`# Sensitive data handling

## Learning goal
Understand sensitive data handling as part of Terraform: state & collaboration.

## Core concepts
State maps configuration addresses to managed objects and can contain sensitive values. Backend and locking behavior need explicit planning.

## Topics in this module
- State identity
- Backends & locking
- Sensitive data handling

## Guided practice
Document who can read/write the practice state and how concurrent changes are prevented.

For this topic, focus your notes on **Sensitive data handling**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sensitive data handling. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does sensitive data handling solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Terraform documentation](https://developer.hashicorp.com/terraform/intro)
`,html:`<h3 id="theory-sensitive-data-handling">Sensitive data handling</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand sensitive data handling as part of Terraform: state &amp; collaboration.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>State maps configuration addresses to managed objects and can contain sensitive values. Backend and locking behavior need explicit planning.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>State identity</li>
<li>Backends &amp; locking</li>
<li>Sensitive data handling</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Document who can read/write the practice state and how concurrent changes are prevented.</p>
<p>For this topic, focus your notes on <strong>Sensitive data handling</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sensitive data handling. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does sensitive data handling solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://developer.hashicorp.com/terraform/intro" target="_blank" rel="noopener noreferrer">Terraform documentation</a></p>
`,headings:[{id:"theory-sensitive-data-handling",label:"Sensitive data handling",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c12_m2_l3",sourceHash:"3b9dac7ac5499dabd9ba5641f3abc8458c9c80bc8b429cbdcb82de4c121b694d"},"m03/p1/s1":{markdown:`# Modules & version pins

## Learning goal
Understand modules & version pins as part of Terraform: reusable infrastructure.

## Core concepts
Module interfaces and stable resource addresses help reduce accidental replacement. Read a plan before deciding how a refactor should migrate state.

## Topics in this module
- Modules & version pins
- Dependencies & lifecycle
- Imports & moved resources

## Guided practice
Design a reusable module interface and identify which input changes may require replacement.

For this topic, focus your notes on **Modules & version pins**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for modules & version pins. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does modules & version pins solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Terraform documentation](https://developer.hashicorp.com/terraform/intro)
`,html:`<h3 id="theory-modules-version-pins">Modules &amp; version pins</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand modules &amp; version pins as part of Terraform: reusable infrastructure.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Module interfaces and stable resource addresses help reduce accidental replacement. Read a plan before deciding how a refactor should migrate state.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Modules &amp; version pins</li>
<li>Dependencies &amp; lifecycle</li>
<li>Imports &amp; moved resources</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a reusable module interface and identify which input changes may require replacement.</p>
<p>For this topic, focus your notes on <strong>Modules &amp; version pins</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for modules &amp; version pins. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does modules &amp; version pins solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://developer.hashicorp.com/terraform/intro" target="_blank" rel="noopener noreferrer">Terraform documentation</a></p>
`,headings:[{id:"theory-modules-version-pins",label:"Modules & version pins",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c12_m3_l1",sourceHash:"e477020f22720b503604fecf4f1088cdb2444bade19e2d0b394ef28b999c1216"},"m03/p2/s1":{markdown:`# Dependencies & lifecycle

## Learning goal
Understand dependencies & lifecycle as part of Terraform: reusable infrastructure.

## Core concepts
Module interfaces and stable resource addresses help reduce accidental replacement. Read a plan before deciding how a refactor should migrate state.

## Topics in this module
- Modules & version pins
- Dependencies & lifecycle
- Imports & moved resources

## Guided practice
Design a reusable module interface and identify which input changes may require replacement.

For this topic, focus your notes on **Dependencies & lifecycle**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependencies & lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does dependencies & lifecycle solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Terraform documentation](https://developer.hashicorp.com/terraform/intro)
`,html:`<h3 id="theory-dependencies-lifecycle">Dependencies &amp; lifecycle</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand dependencies &amp; lifecycle as part of Terraform: reusable infrastructure.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Module interfaces and stable resource addresses help reduce accidental replacement. Read a plan before deciding how a refactor should migrate state.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Modules &amp; version pins</li>
<li>Dependencies &amp; lifecycle</li>
<li>Imports &amp; moved resources</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a reusable module interface and identify which input changes may require replacement.</p>
<p>For this topic, focus your notes on <strong>Dependencies &amp; lifecycle</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependencies &amp; lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does dependencies &amp; lifecycle solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://developer.hashicorp.com/terraform/intro" target="_blank" rel="noopener noreferrer">Terraform documentation</a></p>
`,headings:[{id:"theory-dependencies-lifecycle",label:"Dependencies & lifecycle",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c12_m3_l2",sourceHash:"cbc7511e2420ab0534043f6751a447fe33c0e52938e7521b54cc25670d832e81"},"m03/p3/s1":{markdown:`# Imports & moved resources

## Learning goal
Understand imports & moved resources as part of Terraform: reusable infrastructure.

## Core concepts
Module interfaces and stable resource addresses help reduce accidental replacement. Read a plan before deciding how a refactor should migrate state.

## Topics in this module
- Modules & version pins
- Dependencies & lifecycle
- Imports & moved resources

## Guided practice
Design a reusable module interface and identify which input changes may require replacement.

For this topic, focus your notes on **Imports & moved resources**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for imports & moved resources. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does imports & moved resources solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Terraform documentation](https://developer.hashicorp.com/terraform/intro)
`,html:`<h3 id="theory-imports-moved-resources">Imports &amp; moved resources</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand imports &amp; moved resources as part of Terraform: reusable infrastructure.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Module interfaces and stable resource addresses help reduce accidental replacement. Read a plan before deciding how a refactor should migrate state.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Modules &amp; version pins</li>
<li>Dependencies &amp; lifecycle</li>
<li>Imports &amp; moved resources</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a reusable module interface and identify which input changes may require replacement.</p>
<p>For this topic, focus your notes on <strong>Imports &amp; moved resources</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for imports &amp; moved resources. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does imports &amp; moved resources solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://developer.hashicorp.com/terraform/intro" target="_blank" rel="noopener noreferrer">Terraform documentation</a></p>
`,headings:[{id:"theory-imports-moved-resources",label:"Imports & moved resources",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c12_m3_l3",sourceHash:"6ae4c6a0a7ae475ea10c2a081d9f0e93f2af06df2969b0b536a08ae327b24866"},"m04/p1/s1":{markdown:`# Formatting & validation

## Learning goal
Understand formatting & validation as part of Terraform: operational workflow.

## Core concepts
Validate syntax, review provider-specific effects and protect apply permissions. Destroy is a deliberate lifecycle action.

## Topics in this module
- Formatting & validation
- Plan review in CI
- Infrastructure capstone

## Guided practice
Create a fmt/validate/plan review workflow with separate approval and an ownership-aware cleanup policy.

For this topic, focus your notes on **Formatting & validation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for formatting & validation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does formatting & validation solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Terraform documentation](https://developer.hashicorp.com/terraform/intro)
`,html:`<h3 id="theory-formatting-validation">Formatting &amp; validation</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand formatting &amp; validation as part of Terraform: operational workflow.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Validate syntax, review provider-specific effects and protect apply permissions. Destroy is a deliberate lifecycle action.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Formatting &amp; validation</li>
<li>Plan review in CI</li>
<li>Infrastructure capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Create a fmt/validate/plan review workflow with separate approval and an ownership-aware cleanup policy.</p>
<p>For this topic, focus your notes on <strong>Formatting &amp; validation</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for formatting &amp; validation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does formatting &amp; validation solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://developer.hashicorp.com/terraform/intro" target="_blank" rel="noopener noreferrer">Terraform documentation</a></p>
`,headings:[{id:"theory-formatting-validation",label:"Formatting & validation",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c12_m4_l1",sourceHash:"5ec64bd68aeb15aff42ff5200efc6ca60b315b028b791c4969ff14315babc735"},"m04/p2/s1":{markdown:`# Plan review in CI

## Learning goal
Understand plan review in ci as part of Terraform: operational workflow.

## Core concepts
Validate syntax, review provider-specific effects and protect apply permissions. Destroy is a deliberate lifecycle action.

## Topics in this module
- Formatting & validation
- Plan review in CI
- Infrastructure capstone

## Guided practice
Create a fmt/validate/plan review workflow with separate approval and an ownership-aware cleanup policy.

For this topic, focus your notes on **Plan review in CI**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for plan review in ci. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does plan review in ci solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Terraform documentation](https://developer.hashicorp.com/terraform/intro)
`,html:`<h3 id="theory-plan-review-in-ci">Plan review in CI</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand plan review in ci as part of Terraform: operational workflow.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Validate syntax, review provider-specific effects and protect apply permissions. Destroy is a deliberate lifecycle action.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Formatting &amp; validation</li>
<li>Plan review in CI</li>
<li>Infrastructure capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Create a fmt/validate/plan review workflow with separate approval and an ownership-aware cleanup policy.</p>
<p>For this topic, focus your notes on <strong>Plan review in CI</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for plan review in ci. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does plan review in ci solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://developer.hashicorp.com/terraform/intro" target="_blank" rel="noopener noreferrer">Terraform documentation</a></p>
`,headings:[{id:"theory-plan-review-in-ci",label:"Plan review in CI",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c12_m4_l2",sourceHash:"d53e7116e5095458a1481e39b1dc5424ad0dec871cacc6523de9ed1c1287e83d"},"m04/p3/s1":{markdown:`# Infrastructure capstone

## Learning goal
Understand infrastructure capstone as part of Terraform: operational workflow.

## Core concepts
Validate syntax, review provider-specific effects and protect apply permissions. Destroy is a deliberate lifecycle action.

## Topics in this module
- Formatting & validation
- Plan review in CI
- Infrastructure capstone

## Guided practice
Create a fmt/validate/plan review workflow with separate approval and an ownership-aware cleanup policy.

For this topic, focus your notes on **Infrastructure capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for infrastructure capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does infrastructure capstone solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Terraform documentation](https://developer.hashicorp.com/terraform/intro)
`,html:`<h3 id="theory-infrastructure-capstone">Infrastructure capstone</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand infrastructure capstone as part of Terraform: operational workflow.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Validate syntax, review provider-specific effects and protect apply permissions. Destroy is a deliberate lifecycle action.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Formatting &amp; validation</li>
<li>Plan review in CI</li>
<li>Infrastructure capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Create a fmt/validate/plan review workflow with separate approval and an ownership-aware cleanup policy.</p>
<p>For this topic, focus your notes on <strong>Infrastructure capstone</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for infrastructure capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does infrastructure capstone solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://developer.hashicorp.com/terraform/intro" target="_blank" rel="noopener noreferrer">Terraform documentation</a></p>
`,headings:[{id:"theory-infrastructure-capstone",label:"Infrastructure capstone",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c12_m4_l3",sourceHash:"897e4a22f074cc47901549866b6f66cf71bf5454aa8fb430eac9b2d4803e93e0"}},n=[{route:"m01/p1/s1",title:"Providers & resources",body:"# Providers & resources ## Learning goal Understand providers & resources as part of Terraform: terraform model. ## Core concepts Terraform describes infrastructure through provider-backed resources. A reviewed plan is a proposal for changes, not an automatic approval to apply it. ## Topics in this module - Providers & resources - Variables & outputs - Plan and apply ## Guided practice Draft a small configuration and explain each resource, input and output without provisioning cloud services. For this topic, focus your notes on **Providers & resources**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for providers & resources. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does providers & resources solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Terraform documentation](https://developer.hashicorp.com/terraform/intro)"},{route:"m01/p2/s1",title:"Variables & outputs",body:"# Variables & outputs ## Learning goal Understand variables & outputs as part of Terraform: terraform model. ## Core concepts Terraform describes infrastructure through provider-backed resources. A reviewed plan is a proposal for changes, not an automatic approval to apply it. ## Topics in this module - Providers & resources - Variables & outputs - Plan and apply ## Guided practice Draft a small configuration and explain each resource, input and output without provisioning cloud services. For this topic, focus your notes on **Variables & outputs**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for variables & outputs. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does variables & outputs solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Terraform documentation](https://developer.hashicorp.com/terraform/intro)"},{route:"m01/p3/s1",title:"Plan and apply",body:"# Plan and apply ## Learning goal Understand plan and apply as part of Terraform: terraform model. ## Core concepts Terraform describes infrastructure through provider-backed resources. A reviewed plan is a proposal for changes, not an automatic approval to apply it. ## Topics in this module - Providers & resources - Variables & outputs - Plan and apply ## Guided practice Draft a small configuration and explain each resource, input and output without provisioning cloud services. For this topic, focus your notes on **Plan and apply**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for plan and apply. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does plan and apply solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Terraform documentation](https://developer.hashicorp.com/terraform/intro)"},{route:"m02/p1/s1",title:"State identity",body:"# State identity ## Learning goal Understand state identity as part of Terraform: state & collaboration. ## Core concepts State maps configuration addresses to managed objects and can contain sensitive values. Backend and locking behavior need explicit planning. ## Topics in this module - State identity - Backends & locking - Sensitive data handling ## Guided practice Document who can read/write the practice state and how concurrent changes are prevented. For this topic, focus your notes on **State identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for state identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does state identity solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Terraform documentation](https://developer.hashicorp.com/terraform/intro)"},{route:"m02/p2/s1",title:"Backends & locking",body:"# Backends & locking ## Learning goal Understand backends & locking as part of Terraform: state & collaboration. ## Core concepts State maps configuration addresses to managed objects and can contain sensitive values. Backend and locking behavior need explicit planning. ## Topics in this module - State identity - Backends & locking - Sensitive data handling ## Guided practice Document who can read/write the practice state and how concurrent changes are prevented. For this topic, focus your notes on **Backends & locking**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for backends & locking. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does backends & locking solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Terraform documentation](https://developer.hashicorp.com/terraform/intro)"},{route:"m02/p3/s1",title:"Sensitive data handling",body:"# Sensitive data handling ## Learning goal Understand sensitive data handling as part of Terraform: state & collaboration. ## Core concepts State maps configuration addresses to managed objects and can contain sensitive values. Backend and locking behavior need explicit planning. ## Topics in this module - State identity - Backends & locking - Sensitive data handling ## Guided practice Document who can read/write the practice state and how concurrent changes are prevented. For this topic, focus your notes on **Sensitive data handling**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sensitive data handling. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does sensitive data handling solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Terraform documentation](https://developer.hashicorp.com/terraform/intro)"},{route:"m03/p1/s1",title:"Modules & version pins",body:"# Modules & version pins ## Learning goal Understand modules & version pins as part of Terraform: reusable infrastructure. ## Core concepts Module interfaces and stable resource addresses help reduce accidental replacement. Read a plan before deciding how a refactor should migrate state. ## Topics in this module - Modules & version pins - Dependencies & lifecycle - Imports & moved resources ## Guided practice Design a reusable module interface and identify which input changes may require replacement. For this topic, focus your notes on **Modules & version pins**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for modules & version pins. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does modules & version pins solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Terraform documentation](https://developer.hashicorp.com/terraform/intro)"},{route:"m03/p2/s1",title:"Dependencies & lifecycle",body:"# Dependencies & lifecycle ## Learning goal Understand dependencies & lifecycle as part of Terraform: reusable infrastructure. ## Core concepts Module interfaces and stable resource addresses help reduce accidental replacement. Read a plan before deciding how a refactor should migrate state. ## Topics in this module - Modules & version pins - Dependencies & lifecycle - Imports & moved resources ## Guided practice Design a reusable module interface and identify which input changes may require replacement. For this topic, focus your notes on **Dependencies & lifecycle**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependencies & lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does dependencies & lifecycle solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Terraform documentation](https://developer.hashicorp.com/terraform/intro)"},{route:"m03/p3/s1",title:"Imports & moved resources",body:"# Imports & moved resources ## Learning goal Understand imports & moved resources as part of Terraform: reusable infrastructure. ## Core concepts Module interfaces and stable resource addresses help reduce accidental replacement. Read a plan before deciding how a refactor should migrate state. ## Topics in this module - Modules & version pins - Dependencies & lifecycle - Imports & moved resources ## Guided practice Design a reusable module interface and identify which input changes may require replacement. For this topic, focus your notes on **Imports & moved resources**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for imports & moved resources. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does imports & moved resources solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Terraform documentation](https://developer.hashicorp.com/terraform/intro)"},{route:"m04/p1/s1",title:"Formatting & validation",body:"# Formatting & validation ## Learning goal Understand formatting & validation as part of Terraform: operational workflow. ## Core concepts Validate syntax, review provider-specific effects and protect apply permissions. Destroy is a deliberate lifecycle action. ## Topics in this module - Formatting & validation - Plan review in CI - Infrastructure capstone ## Guided practice Create a fmt/validate/plan review workflow with separate approval and an ownership-aware cleanup policy. For this topic, focus your notes on **Formatting & validation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for formatting & validation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does formatting & validation solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Terraform documentation](https://developer.hashicorp.com/terraform/intro)"},{route:"m04/p2/s1",title:"Plan review in CI",body:"# Plan review in CI ## Learning goal Understand plan review in ci as part of Terraform: operational workflow. ## Core concepts Validate syntax, review provider-specific effects and protect apply permissions. Destroy is a deliberate lifecycle action. ## Topics in this module - Formatting & validation - Plan review in CI - Infrastructure capstone ## Guided practice Create a fmt/validate/plan review workflow with separate approval and an ownership-aware cleanup policy. For this topic, focus your notes on **Plan review in CI**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for plan review in ci. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does plan review in ci solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Terraform documentation](https://developer.hashicorp.com/terraform/intro)"},{route:"m04/p3/s1",title:"Infrastructure capstone",body:"# Infrastructure capstone ## Learning goal Understand infrastructure capstone as part of Terraform: operational workflow. ## Core concepts Validate syntax, review provider-specific effects and protect apply permissions. Destroy is a deliberate lifecycle action. ## Topics in this module - Formatting & validation - Plan review in CI - Infrastructure capstone ## Guided practice Create a fmt/validate/plan review workflow with separate approval and an ownership-aware cleanup policy. For this topic, focus your notes on **Infrastructure capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for infrastructure capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does infrastructure capstone solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Terraform documentation](https://developer.hashicorp.com/terraform/intro)"}],i={modules:e,pages:o,search:n};export{i as default,e as modules,o as pages,n as search};
