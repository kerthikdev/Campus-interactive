const e=[{id:"m01",number:1,title:"Security foundations",parts:[{id:"p1",title:"Least privilege",topics:[{route:"m01/p1/s1",title:"Least privilege",words:184,minutes:2}]},{id:"p2",title:"Threat modeling",topics:[{route:"m01/p2/s1",title:"Threat modeling",words:184,minutes:2}]},{id:"p3",title:"Trust boundaries",topics:[{route:"m01/p3/s1",title:"Trust boundaries",words:184,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Secrets lifecycle",parts:[{id:"p1",title:"Storage & injection",topics:[{route:"m02/p1/s1",title:"Storage & injection",words:202,minutes:2}]},{id:"p2",title:"Rotation & revocation",topics:[{route:"m02/p2/s1",title:"Rotation & revocation",words:202,minutes:2}]},{id:"p3",title:"Audit & leakage prevention",topics:[{route:"m02/p3/s1",title:"Audit & leakage prevention",words:207,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Delivery security",parts:[{id:"p1",title:"Dependency & image scanning",topics:[{route:"m03/p1/s1",title:"Dependency & image scanning",words:201,minutes:2}]},{id:"p2",title:"Artifact provenance",topics:[{route:"m03/p2/s1",title:"Artifact provenance",words:191,minutes:2}]},{id:"p3",title:"Workload identity",topics:[{route:"m03/p3/s1",title:"Workload identity",words:191,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Response & resilience",parts:[{id:"p1",title:"Incident containment",topics:[{route:"m04/p1/s1",title:"Incident containment",words:189,minutes:2}]},{id:"p2",title:"Access review",topics:[{route:"m04/p2/s1",title:"Access review",words:189,minutes:2}]},{id:"p3",title:"Security capstone",topics:[{route:"m04/p3/s1",title:"Security capstone",words:189,minutes:2}]}],topics:3,minutes:4}],t={"m01/p1/s1":{markdown:`# Least privilege

## Learning goal
Understand least privilege as part of Security & Secrets: security foundations.

## Core concepts
Identify assets, principals and trust boundaries before choosing controls. Authentication establishes identity; authorization constrains actions.

## Topics in this module
- Least privilege
- Threat modeling
- Trust boundaries

## Guided practice
Draw the trust boundaries for a CI runner deploying an application.

For this topic, focus your notes on **Least privilege**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for least privilege. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does least privilege solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
`,html:`<h3 id="theory-least-privilege">Least privilege</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand least privilege as part of Security &amp; Secrets: security foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Identify assets, principals and trust boundaries before choosing controls. Authentication establishes identity; authorization constrains actions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Least privilege</li>
<li>Threat modeling</li>
<li>Trust boundaries</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draw the trust boundaries for a CI runner deploying an application.</p>
<p>For this topic, focus your notes on <strong>Least privilege</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for least privilege. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does least privilege solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener noreferrer">Security &amp; Secrets documentation</a></p>
`,headings:[{id:"theory-least-privilege",label:"Least privilege",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c16_m1_l1",sourceHash:"608b3513f4b3ee3f4fd1f5af215cf2791bfd47755d48b36e8dadc68f53464d76"},"m01/p2/s1":{markdown:`# Threat modeling

## Learning goal
Understand threat modeling as part of Security & Secrets: security foundations.

## Core concepts
Identify assets, principals and trust boundaries before choosing controls. Authentication establishes identity; authorization constrains actions.

## Topics in this module
- Least privilege
- Threat modeling
- Trust boundaries

## Guided practice
Draw the trust boundaries for a CI runner deploying an application.

For this topic, focus your notes on **Threat modeling**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for threat modeling. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does threat modeling solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
`,html:`<h3 id="theory-threat-modeling">Threat modeling</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand threat modeling as part of Security &amp; Secrets: security foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Identify assets, principals and trust boundaries before choosing controls. Authentication establishes identity; authorization constrains actions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Least privilege</li>
<li>Threat modeling</li>
<li>Trust boundaries</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draw the trust boundaries for a CI runner deploying an application.</p>
<p>For this topic, focus your notes on <strong>Threat modeling</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for threat modeling. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does threat modeling solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener noreferrer">Security &amp; Secrets documentation</a></p>
`,headings:[{id:"theory-threat-modeling",label:"Threat modeling",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c16_m1_l2",sourceHash:"8fff3218c49c3563012ac51bcbdb077a9d3692ea9cff0799bdf19f2c13ba0303"},"m01/p3/s1":{markdown:`# Trust boundaries

## Learning goal
Understand trust boundaries as part of Security & Secrets: security foundations.

## Core concepts
Identify assets, principals and trust boundaries before choosing controls. Authentication establishes identity; authorization constrains actions.

## Topics in this module
- Least privilege
- Threat modeling
- Trust boundaries

## Guided practice
Draw the trust boundaries for a CI runner deploying an application.

For this topic, focus your notes on **Trust boundaries**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for trust boundaries. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does trust boundaries solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
`,html:`<h3 id="theory-trust-boundaries">Trust boundaries</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand trust boundaries as part of Security &amp; Secrets: security foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Identify assets, principals and trust boundaries before choosing controls. Authentication establishes identity; authorization constrains actions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Least privilege</li>
<li>Threat modeling</li>
<li>Trust boundaries</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draw the trust boundaries for a CI runner deploying an application.</p>
<p>For this topic, focus your notes on <strong>Trust boundaries</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for trust boundaries. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does trust boundaries solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener noreferrer">Security &amp; Secrets documentation</a></p>
`,headings:[{id:"theory-trust-boundaries",label:"Trust boundaries",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c16_m1_l3",sourceHash:"a9f3c0b6fab897939a09f6697cc6beacc9e8b78205f6c96a6d1dcd640b351d5c"},"m02/p1/s1":{markdown:`# Storage & injection

## Learning goal
Understand storage & injection as part of Security & Secrets: secrets lifecycle.

## Core concepts
A secret needs an owner, controlled distribution and a tested replacement/revocation path. A masked log field is not protection for every output.

## Topics in this module
- Storage & injection
- Rotation & revocation
- Audit & leakage prevention

## Guided practice
Design a rotation procedure that avoids committing credentials or creating unnecessary long-lived access.

For this topic, focus your notes on **Storage & injection**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for storage & injection. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does storage & injection solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
`,html:`<h3 id="theory-storage-injection">Storage &amp; injection</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand storage &amp; injection as part of Security &amp; Secrets: secrets lifecycle.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A secret needs an owner, controlled distribution and a tested replacement/revocation path. A masked log field is not protection for every output.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Storage &amp; injection</li>
<li>Rotation &amp; revocation</li>
<li>Audit &amp; leakage prevention</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a rotation procedure that avoids committing credentials or creating unnecessary long-lived access.</p>
<p>For this topic, focus your notes on <strong>Storage &amp; injection</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for storage &amp; injection. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does storage &amp; injection solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener noreferrer">Security &amp; Secrets documentation</a></p>
`,headings:[{id:"theory-storage-injection",label:"Storage & injection",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c16_m2_l1",sourceHash:"767f845b9a24ad230743c173535ca2b5416020ce880dbe39e745551e07469b14"},"m02/p2/s1":{markdown:`# Rotation & revocation

## Learning goal
Understand rotation & revocation as part of Security & Secrets: secrets lifecycle.

## Core concepts
A secret needs an owner, controlled distribution and a tested replacement/revocation path. A masked log field is not protection for every output.

## Topics in this module
- Storage & injection
- Rotation & revocation
- Audit & leakage prevention

## Guided practice
Design a rotation procedure that avoids committing credentials or creating unnecessary long-lived access.

For this topic, focus your notes on **Rotation & revocation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rotation & revocation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does rotation & revocation solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
`,html:`<h3 id="theory-rotation-revocation">Rotation &amp; revocation</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand rotation &amp; revocation as part of Security &amp; Secrets: secrets lifecycle.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A secret needs an owner, controlled distribution and a tested replacement/revocation path. A masked log field is not protection for every output.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Storage &amp; injection</li>
<li>Rotation &amp; revocation</li>
<li>Audit &amp; leakage prevention</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a rotation procedure that avoids committing credentials or creating unnecessary long-lived access.</p>
<p>For this topic, focus your notes on <strong>Rotation &amp; revocation</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rotation &amp; revocation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does rotation &amp; revocation solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener noreferrer">Security &amp; Secrets documentation</a></p>
`,headings:[{id:"theory-rotation-revocation",label:"Rotation & revocation",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c16_m2_l2",sourceHash:"ece930d40c889bace1cf5db88372f69d0f4b7c4e0e600c217ac1e164ea2d8fd5"},"m02/p3/s1":{markdown:`# Audit & leakage prevention

## Learning goal
Understand audit & leakage prevention as part of Security & Secrets: secrets lifecycle.

## Core concepts
A secret needs an owner, controlled distribution and a tested replacement/revocation path. A masked log field is not protection for every output.

## Topics in this module
- Storage & injection
- Rotation & revocation
- Audit & leakage prevention

## Guided practice
Design a rotation procedure that avoids committing credentials or creating unnecessary long-lived access.

For this topic, focus your notes on **Audit & leakage prevention**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for audit & leakage prevention. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does audit & leakage prevention solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
`,html:`<h3 id="theory-audit-leakage-prevention">Audit &amp; leakage prevention</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand audit &amp; leakage prevention as part of Security &amp; Secrets: secrets lifecycle.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A secret needs an owner, controlled distribution and a tested replacement/revocation path. A masked log field is not protection for every output.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Storage &amp; injection</li>
<li>Rotation &amp; revocation</li>
<li>Audit &amp; leakage prevention</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a rotation procedure that avoids committing credentials or creating unnecessary long-lived access.</p>
<p>For this topic, focus your notes on <strong>Audit &amp; leakage prevention</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for audit &amp; leakage prevention. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does audit &amp; leakage prevention solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener noreferrer">Security &amp; Secrets documentation</a></p>
`,headings:[{id:"theory-audit-leakage-prevention",label:"Audit & leakage prevention",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c16_m2_l3",sourceHash:"00e4915090d5d91a135fbba267ec6cea1193ebb19dfbd4f2764669901a69ffed"},"m03/p1/s1":{markdown:`# Dependency & image scanning

## Learning goal
Understand dependency & image scanning as part of Security & Secrets: delivery security.

## Core concepts
Scanning reports known findings and does not alone establish artifact trust. Tie release identity to reviewed source and build evidence.

## Topics in this module
- Dependency & image scanning
- Artifact provenance
- Workload identity

## Guided practice
Create a pipeline review checklist for dependencies, artifacts and deployment identity.

For this topic, focus your notes on **Dependency & image scanning**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependency & image scanning. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does dependency & image scanning solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
`,html:`<h3 id="theory-dependency-image-scanning">Dependency &amp; image scanning</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand dependency &amp; image scanning as part of Security &amp; Secrets: delivery security.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Scanning reports known findings and does not alone establish artifact trust. Tie release identity to reviewed source and build evidence.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Dependency &amp; image scanning</li>
<li>Artifact provenance</li>
<li>Workload identity</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Create a pipeline review checklist for dependencies, artifacts and deployment identity.</p>
<p>For this topic, focus your notes on <strong>Dependency &amp; image scanning</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependency &amp; image scanning. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does dependency &amp; image scanning solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener noreferrer">Security &amp; Secrets documentation</a></p>
`,headings:[{id:"theory-dependency-image-scanning",label:"Dependency & image scanning",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c16_m3_l1",sourceHash:"586ae2c6451bde55248b2bbfc70e5198a98a44d3aacd41bda961866fae1aaa59"},"m03/p2/s1":{markdown:`# Artifact provenance

## Learning goal
Understand artifact provenance as part of Security & Secrets: delivery security.

## Core concepts
Scanning reports known findings and does not alone establish artifact trust. Tie release identity to reviewed source and build evidence.

## Topics in this module
- Dependency & image scanning
- Artifact provenance
- Workload identity

## Guided practice
Create a pipeline review checklist for dependencies, artifacts and deployment identity.

For this topic, focus your notes on **Artifact provenance**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for artifact provenance. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does artifact provenance solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
`,html:`<h3 id="theory-artifact-provenance">Artifact provenance</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand artifact provenance as part of Security &amp; Secrets: delivery security.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Scanning reports known findings and does not alone establish artifact trust. Tie release identity to reviewed source and build evidence.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Dependency &amp; image scanning</li>
<li>Artifact provenance</li>
<li>Workload identity</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Create a pipeline review checklist for dependencies, artifacts and deployment identity.</p>
<p>For this topic, focus your notes on <strong>Artifact provenance</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for artifact provenance. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does artifact provenance solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener noreferrer">Security &amp; Secrets documentation</a></p>
`,headings:[{id:"theory-artifact-provenance",label:"Artifact provenance",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c16_m3_l2",sourceHash:"73801a759be13b5f7e88ef5bc9e706ccd2dc166109595d27e744a201ea2453ae"},"m03/p3/s1":{markdown:`# Workload identity

## Learning goal
Understand workload identity as part of Security & Secrets: delivery security.

## Core concepts
Scanning reports known findings and does not alone establish artifact trust. Tie release identity to reviewed source and build evidence.

## Topics in this module
- Dependency & image scanning
- Artifact provenance
- Workload identity

## Guided practice
Create a pipeline review checklist for dependencies, artifacts and deployment identity.

For this topic, focus your notes on **Workload identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for workload identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does workload identity solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
`,html:`<h3 id="theory-workload-identity">Workload identity</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand workload identity as part of Security &amp; Secrets: delivery security.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Scanning reports known findings and does not alone establish artifact trust. Tie release identity to reviewed source and build evidence.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Dependency &amp; image scanning</li>
<li>Artifact provenance</li>
<li>Workload identity</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Create a pipeline review checklist for dependencies, artifacts and deployment identity.</p>
<p>For this topic, focus your notes on <strong>Workload identity</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for workload identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does workload identity solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener noreferrer">Security &amp; Secrets documentation</a></p>
`,headings:[{id:"theory-workload-identity",label:"Workload identity",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c16_m3_l3",sourceHash:"70dfc8e02103e13e247a376558082689cdac4243de2266551989bdbe5a5c719e"},"m04/p1/s1":{markdown:`# Incident containment

## Learning goal
Understand incident containment as part of Security & Secrets: response & resilience.

## Core concepts
Respond with scoped containment and evidence preservation while planning recovery and credential replacement.

## Topics in this module
- Incident containment
- Access review
- Security capstone

## Guided practice
Tabletop a leaked practice token without generating a real credential; identify revoke, assess, replace and verify steps.

For this topic, focus your notes on **Incident containment**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for incident containment. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does incident containment solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
`,html:`<h3 id="theory-incident-containment">Incident containment</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand incident containment as part of Security &amp; Secrets: response &amp; resilience.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Respond with scoped containment and evidence preservation while planning recovery and credential replacement.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Incident containment</li>
<li>Access review</li>
<li>Security capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Tabletop a leaked practice token without generating a real credential; identify revoke, assess, replace and verify steps.</p>
<p>For this topic, focus your notes on <strong>Incident containment</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for incident containment. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does incident containment solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener noreferrer">Security &amp; Secrets documentation</a></p>
`,headings:[{id:"theory-incident-containment",label:"Incident containment",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c16_m4_l1",sourceHash:"08002dac37ec4cf446ac2989919ea1e50e00ae0fe69497c38128678e9affcf8c"},"m04/p2/s1":{markdown:`# Access review

## Learning goal
Understand access review as part of Security & Secrets: response & resilience.

## Core concepts
Respond with scoped containment and evidence preservation while planning recovery and credential replacement.

## Topics in this module
- Incident containment
- Access review
- Security capstone

## Guided practice
Tabletop a leaked practice token without generating a real credential; identify revoke, assess, replace and verify steps.

For this topic, focus your notes on **Access review**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for access review. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does access review solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
`,html:`<h3 id="theory-access-review">Access review</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand access review as part of Security &amp; Secrets: response &amp; resilience.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Respond with scoped containment and evidence preservation while planning recovery and credential replacement.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Incident containment</li>
<li>Access review</li>
<li>Security capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Tabletop a leaked practice token without generating a real credential; identify revoke, assess, replace and verify steps.</p>
<p>For this topic, focus your notes on <strong>Access review</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for access review. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does access review solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener noreferrer">Security &amp; Secrets documentation</a></p>
`,headings:[{id:"theory-access-review",label:"Access review",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c16_m4_l2",sourceHash:"e37b0cdc8345d92552aee08063d04ca2e7b442b5ef11fd3a54ed9d0bc1b82f90"},"m04/p3/s1":{markdown:`# Security capstone

## Learning goal
Understand security capstone as part of Security & Secrets: response & resilience.

## Core concepts
Respond with scoped containment and evidence preservation while planning recovery and credential replacement.

## Topics in this module
- Incident containment
- Access review
- Security capstone

## Guided practice
Tabletop a leaked practice token without generating a real credential; identify revoke, assess, replace and verify steps.

For this topic, focus your notes on **Security capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for security capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does security capstone solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
`,html:`<h3 id="theory-security-capstone">Security capstone</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand security capstone as part of Security &amp; Secrets: response &amp; resilience.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Respond with scoped containment and evidence preservation while planning recovery and credential replacement.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Incident containment</li>
<li>Access review</li>
<li>Security capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Tabletop a leaked practice token without generating a real credential; identify revoke, assess, replace and verify steps.</p>
<p>For this topic, focus your notes on <strong>Security capstone</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for security capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does security capstone solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener noreferrer">Security &amp; Secrets documentation</a></p>
`,headings:[{id:"theory-security-capstone",label:"Security capstone",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c16_m4_l3",sourceHash:"3e42f6656aee9e7bcb2798bd65b3ba5841e3c8fc9f0a030b885675c6f3a586e7"}},n=[{route:"m01/p1/s1",title:"Least privilege",body:"# Least privilege ## Learning goal Understand least privilege as part of Security & Secrets: security foundations. ## Core concepts Identify assets, principals and trust boundaries before choosing controls. Authentication establishes identity; authorization constrains actions. ## Topics in this module - Least privilege - Threat modeling - Trust boundaries ## Guided practice Draw the trust boundaries for a CI runner deploying an application. For this topic, focus your notes on **Least privilege**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for least privilege. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does least privilege solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)"},{route:"m01/p2/s1",title:"Threat modeling",body:"# Threat modeling ## Learning goal Understand threat modeling as part of Security & Secrets: security foundations. ## Core concepts Identify assets, principals and trust boundaries before choosing controls. Authentication establishes identity; authorization constrains actions. ## Topics in this module - Least privilege - Threat modeling - Trust boundaries ## Guided practice Draw the trust boundaries for a CI runner deploying an application. For this topic, focus your notes on **Threat modeling**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for threat modeling. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does threat modeling solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)"},{route:"m01/p3/s1",title:"Trust boundaries",body:"# Trust boundaries ## Learning goal Understand trust boundaries as part of Security & Secrets: security foundations. ## Core concepts Identify assets, principals and trust boundaries before choosing controls. Authentication establishes identity; authorization constrains actions. ## Topics in this module - Least privilege - Threat modeling - Trust boundaries ## Guided practice Draw the trust boundaries for a CI runner deploying an application. For this topic, focus your notes on **Trust boundaries**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for trust boundaries. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does trust boundaries solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)"},{route:"m02/p1/s1",title:"Storage & injection",body:"# Storage & injection ## Learning goal Understand storage & injection as part of Security & Secrets: secrets lifecycle. ## Core concepts A secret needs an owner, controlled distribution and a tested replacement/revocation path. A masked log field is not protection for every output. ## Topics in this module - Storage & injection - Rotation & revocation - Audit & leakage prevention ## Guided practice Design a rotation procedure that avoids committing credentials or creating unnecessary long-lived access. For this topic, focus your notes on **Storage & injection**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for storage & injection. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does storage & injection solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)"},{route:"m02/p2/s1",title:"Rotation & revocation",body:"# Rotation & revocation ## Learning goal Understand rotation & revocation as part of Security & Secrets: secrets lifecycle. ## Core concepts A secret needs an owner, controlled distribution and a tested replacement/revocation path. A masked log field is not protection for every output. ## Topics in this module - Storage & injection - Rotation & revocation - Audit & leakage prevention ## Guided practice Design a rotation procedure that avoids committing credentials or creating unnecessary long-lived access. For this topic, focus your notes on **Rotation & revocation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rotation & revocation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does rotation & revocation solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)"},{route:"m02/p3/s1",title:"Audit & leakage prevention",body:"# Audit & leakage prevention ## Learning goal Understand audit & leakage prevention as part of Security & Secrets: secrets lifecycle. ## Core concepts A secret needs an owner, controlled distribution and a tested replacement/revocation path. A masked log field is not protection for every output. ## Topics in this module - Storage & injection - Rotation & revocation - Audit & leakage prevention ## Guided practice Design a rotation procedure that avoids committing credentials or creating unnecessary long-lived access. For this topic, focus your notes on **Audit & leakage prevention**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for audit & leakage prevention. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does audit & leakage prevention solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)"},{route:"m03/p1/s1",title:"Dependency & image scanning",body:"# Dependency & image scanning ## Learning goal Understand dependency & image scanning as part of Security & Secrets: delivery security. ## Core concepts Scanning reports known findings and does not alone establish artifact trust. Tie release identity to reviewed source and build evidence. ## Topics in this module - Dependency & image scanning - Artifact provenance - Workload identity ## Guided practice Create a pipeline review checklist for dependencies, artifacts and deployment identity. For this topic, focus your notes on **Dependency & image scanning**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependency & image scanning. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does dependency & image scanning solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)"},{route:"m03/p2/s1",title:"Artifact provenance",body:"# Artifact provenance ## Learning goal Understand artifact provenance as part of Security & Secrets: delivery security. ## Core concepts Scanning reports known findings and does not alone establish artifact trust. Tie release identity to reviewed source and build evidence. ## Topics in this module - Dependency & image scanning - Artifact provenance - Workload identity ## Guided practice Create a pipeline review checklist for dependencies, artifacts and deployment identity. For this topic, focus your notes on **Artifact provenance**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for artifact provenance. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does artifact provenance solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)"},{route:"m03/p3/s1",title:"Workload identity",body:"# Workload identity ## Learning goal Understand workload identity as part of Security & Secrets: delivery security. ## Core concepts Scanning reports known findings and does not alone establish artifact trust. Tie release identity to reviewed source and build evidence. ## Topics in this module - Dependency & image scanning - Artifact provenance - Workload identity ## Guided practice Create a pipeline review checklist for dependencies, artifacts and deployment identity. For this topic, focus your notes on **Workload identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for workload identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does workload identity solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)"},{route:"m04/p1/s1",title:"Incident containment",body:"# Incident containment ## Learning goal Understand incident containment as part of Security & Secrets: response & resilience. ## Core concepts Respond with scoped containment and evidence preservation while planning recovery and credential replacement. ## Topics in this module - Incident containment - Access review - Security capstone ## Guided practice Tabletop a leaked practice token without generating a real credential; identify revoke, assess, replace and verify steps. For this topic, focus your notes on **Incident containment**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for incident containment. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does incident containment solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)"},{route:"m04/p2/s1",title:"Access review",body:"# Access review ## Learning goal Understand access review as part of Security & Secrets: response & resilience. ## Core concepts Respond with scoped containment and evidence preservation while planning recovery and credential replacement. ## Topics in this module - Incident containment - Access review - Security capstone ## Guided practice Tabletop a leaked practice token without generating a real credential; identify revoke, assess, replace and verify steps. For this topic, focus your notes on **Access review**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for access review. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does access review solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)"},{route:"m04/p3/s1",title:"Security capstone",body:"# Security capstone ## Learning goal Understand security capstone as part of Security & Secrets: response & resilience. ## Core concepts Respond with scoped containment and evidence preservation while planning recovery and credential replacement. ## Topics in this module - Incident containment - Access review - Security capstone ## Guided practice Tabletop a leaked practice token without generating a real credential; identify revoke, assess, replace and verify steps. For this topic, focus your notes on **Security capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for security capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does security capstone solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)"}],i={modules:e,pages:t,search:n};export{i as default,e as modules,t as pages,n as search};
