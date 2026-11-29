const e=[{id:"m01",number:1,title:"Reliability objectives",parts:[{id:"p1",title:"SLIs & SLOs",topics:[{route:"m01/p1/s1",title:"SLIs & SLOs",words:197,minutes:2}]},{id:"p2",title:"Error budgets",topics:[{route:"m01/p2/s1",title:"Error budgets",words:192,minutes:2}]},{id:"p3",title:"User journeys",topics:[{route:"m01/p3/s1",title:"User journeys",words:192,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Operational readiness",parts:[{id:"p1",title:"On-call & escalation",topics:[{route:"m02/p1/s1",title:"On-call & escalation",words:196,minutes:2}]},{id:"p2",title:"Runbooks & incident roles",topics:[{route:"m02/p2/s1",title:"Runbooks & incident roles",words:201,minutes:2}]},{id:"p3",title:"Alert quality",topics:[{route:"m02/p3/s1",title:"Alert quality",words:191,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Learning & automation",parts:[{id:"p1",title:"Toil reduction",topics:[{route:"m03/p1/s1",title:"Toil reduction",words:188,minutes:2}]},{id:"p2",title:"Blameless postmortems",topics:[{route:"m03/p2/s1",title:"Blameless postmortems",words:188,minutes:2}]},{id:"p3",title:"Capacity & resilience",topics:[{route:"m03/p3/s1",title:"Capacity & resilience",words:193,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Reliability engineering",parts:[{id:"p1",title:"Change risk & rollback",topics:[{route:"m04/p1/s1",title:"Change risk & rollback",words:196,minutes:2}]},{id:"p2",title:"Recovery exercises",topics:[{route:"m04/p2/s1",title:"Recovery exercises",words:186,minutes:2}]},{id:"p3",title:"SRE capstone",topics:[{route:"m04/p3/s1",title:"SRE capstone",words:186,minutes:2}]}],topics:3,minutes:4}],o={"m01/p1/s1":{markdown:`# SLIs & SLOs

## Learning goal
Understand slis & slos as part of SRE Concepts: reliability objectives.

## Core concepts
Choose indicators that represent user outcomes and define a measurable objective over a stated window. Reliability targets are deliberate tradeoffs.

## Topics in this module
- SLIs & SLOs
- Error budgets
- User journeys

## Guided practice
Define a request-success SLI and SLO for a sample user journey, including good/total event definitions.

For this topic, focus your notes on **SLIs & SLOs**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for slis & slos. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does slis & slos solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)
`,html:`<h3 id="theory-slis-slos">SLIs &amp; SLOs</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand slis &amp; slos as part of SRE Concepts: reliability objectives.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Choose indicators that represent user outcomes and define a measurable objective over a stated window. Reliability targets are deliberate tradeoffs.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>SLIs &amp; SLOs</li>
<li>Error budgets</li>
<li>User journeys</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Define a request-success SLI and SLO for a sample user journey, including good/total event definitions.</p>
<p>For this topic, focus your notes on <strong>SLIs &amp; SLOs</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for slis &amp; slos. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does slis &amp; slos solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener noreferrer">SRE Concepts documentation</a></p>
`,headings:[{id:"theory-slis-slos",label:"SLIs & SLOs",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c20_m1_l1",sourceHash:"a335c72d9d42189c20eb4ff656b628be2ea2a1b1c66f36dc58325f6f29131659"},"m01/p2/s1":{markdown:`# Error budgets

## Learning goal
Understand error budgets as part of SRE Concepts: reliability objectives.

## Core concepts
Choose indicators that represent user outcomes and define a measurable objective over a stated window. Reliability targets are deliberate tradeoffs.

## Topics in this module
- SLIs & SLOs
- Error budgets
- User journeys

## Guided practice
Define a request-success SLI and SLO for a sample user journey, including good/total event definitions.

For this topic, focus your notes on **Error budgets**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for error budgets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does error budgets solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)
`,html:`<h3 id="theory-error-budgets">Error budgets</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand error budgets as part of SRE Concepts: reliability objectives.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Choose indicators that represent user outcomes and define a measurable objective over a stated window. Reliability targets are deliberate tradeoffs.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>SLIs &amp; SLOs</li>
<li>Error budgets</li>
<li>User journeys</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Define a request-success SLI and SLO for a sample user journey, including good/total event definitions.</p>
<p>For this topic, focus your notes on <strong>Error budgets</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for error budgets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does error budgets solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener noreferrer">SRE Concepts documentation</a></p>
`,headings:[{id:"theory-error-budgets",label:"Error budgets",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c20_m1_l2",sourceHash:"222c93ae06542af2356741e194bb79e35d8fff3307dcec0967bb7d3065aa728e"},"m01/p3/s1":{markdown:`# User journeys

## Learning goal
Understand user journeys as part of SRE Concepts: reliability objectives.

## Core concepts
Choose indicators that represent user outcomes and define a measurable objective over a stated window. Reliability targets are deliberate tradeoffs.

## Topics in this module
- SLIs & SLOs
- Error budgets
- User journeys

## Guided practice
Define a request-success SLI and SLO for a sample user journey, including good/total event definitions.

For this topic, focus your notes on **User journeys**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for user journeys. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does user journeys solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)
`,html:`<h3 id="theory-user-journeys">User journeys</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand user journeys as part of SRE Concepts: reliability objectives.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Choose indicators that represent user outcomes and define a measurable objective over a stated window. Reliability targets are deliberate tradeoffs.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>SLIs &amp; SLOs</li>
<li>Error budgets</li>
<li>User journeys</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Define a request-success SLI and SLO for a sample user journey, including good/total event definitions.</p>
<p>For this topic, focus your notes on <strong>User journeys</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for user journeys. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does user journeys solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener noreferrer">SRE Concepts documentation</a></p>
`,headings:[{id:"theory-user-journeys",label:"User journeys",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c20_m1_l3",sourceHash:"0ab367a36cddd104adf3e32cb3489c5af5068cff14c9558cc9f1e3ce17dee15f"},"m02/p1/s1":{markdown:`# On-call & escalation

## Learning goal
Understand on-call & escalation as part of SRE Concepts: operational readiness.

## Core concepts
An operational plan needs ownership, communication paths and actions supported by evidence. Not every warning deserves a page.

## Topics in this module
- On-call & escalation
- Runbooks & incident roles
- Alert quality

## Guided practice
Write a small incident response plan with incident lead, communications and technical investigation roles.

For this topic, focus your notes on **On-call & escalation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for on-call & escalation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does on-call & escalation solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)
`,html:`<h3 id="theory-on-call-escalation">On-call &amp; escalation</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand on-call &amp; escalation as part of SRE Concepts: operational readiness.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>An operational plan needs ownership, communication paths and actions supported by evidence. Not every warning deserves a page.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>On-call &amp; escalation</li>
<li>Runbooks &amp; incident roles</li>
<li>Alert quality</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a small incident response plan with incident lead, communications and technical investigation roles.</p>
<p>For this topic, focus your notes on <strong>On-call &amp; escalation</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for on-call &amp; escalation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does on-call &amp; escalation solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener noreferrer">SRE Concepts documentation</a></p>
`,headings:[{id:"theory-on-call-escalation",label:"On-call & escalation",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c20_m2_l1",sourceHash:"54ff5c9606ef6b94a28118b86c80410f0158a814b4ca5d08fcddc851fd1472d4"},"m02/p2/s1":{markdown:`# Runbooks & incident roles

## Learning goal
Understand runbooks & incident roles as part of SRE Concepts: operational readiness.

## Core concepts
An operational plan needs ownership, communication paths and actions supported by evidence. Not every warning deserves a page.

## Topics in this module
- On-call & escalation
- Runbooks & incident roles
- Alert quality

## Guided practice
Write a small incident response plan with incident lead, communications and technical investigation roles.

For this topic, focus your notes on **Runbooks & incident roles**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for runbooks & incident roles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does runbooks & incident roles solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)
`,html:`<h3 id="theory-runbooks-incident-roles">Runbooks &amp; incident roles</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand runbooks &amp; incident roles as part of SRE Concepts: operational readiness.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>An operational plan needs ownership, communication paths and actions supported by evidence. Not every warning deserves a page.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>On-call &amp; escalation</li>
<li>Runbooks &amp; incident roles</li>
<li>Alert quality</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a small incident response plan with incident lead, communications and technical investigation roles.</p>
<p>For this topic, focus your notes on <strong>Runbooks &amp; incident roles</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for runbooks &amp; incident roles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does runbooks &amp; incident roles solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener noreferrer">SRE Concepts documentation</a></p>
`,headings:[{id:"theory-runbooks-incident-roles",label:"Runbooks & incident roles",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c20_m2_l2",sourceHash:"5464b5201cba696880ae03689738bf662cd501fd743915f21666bda2223583b4"},"m02/p3/s1":{markdown:`# Alert quality

## Learning goal
Understand alert quality as part of SRE Concepts: operational readiness.

## Core concepts
An operational plan needs ownership, communication paths and actions supported by evidence. Not every warning deserves a page.

## Topics in this module
- On-call & escalation
- Runbooks & incident roles
- Alert quality

## Guided practice
Write a small incident response plan with incident lead, communications and technical investigation roles.

For this topic, focus your notes on **Alert quality**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for alert quality. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does alert quality solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)
`,html:`<h3 id="theory-alert-quality">Alert quality</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand alert quality as part of SRE Concepts: operational readiness.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>An operational plan needs ownership, communication paths and actions supported by evidence. Not every warning deserves a page.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>On-call &amp; escalation</li>
<li>Runbooks &amp; incident roles</li>
<li>Alert quality</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a small incident response plan with incident lead, communications and technical investigation roles.</p>
<p>For this topic, focus your notes on <strong>Alert quality</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for alert quality. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does alert quality solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener noreferrer">SRE Concepts documentation</a></p>
`,headings:[{id:"theory-alert-quality",label:"Alert quality",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c20_m2_l3",sourceHash:"5db2f56e09e1bbea19440a3941f65525c75c1f2bdf0ffe9a9b85c1c91b57d6aa"},"m03/p1/s1":{markdown:`# Toil reduction

## Learning goal
Understand toil reduction as part of SRE Concepts: learning & automation.

## Core concepts
Reduce repetitive manual work while preserving reliability. Learn from incidents through contributing factors and verified follow-up actions.

## Topics in this module
- Toil reduction
- Blameless postmortems
- Capacity & resilience

## Guided practice
Draft a postmortem from a synthetic outage and choose one measurable toil-reduction improvement.

For this topic, focus your notes on **Toil reduction**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for toil reduction. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does toil reduction solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)
`,html:`<h3 id="theory-toil-reduction">Toil reduction</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand toil reduction as part of SRE Concepts: learning &amp; automation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Reduce repetitive manual work while preserving reliability. Learn from incidents through contributing factors and verified follow-up actions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Toil reduction</li>
<li>Blameless postmortems</li>
<li>Capacity &amp; resilience</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a postmortem from a synthetic outage and choose one measurable toil-reduction improvement.</p>
<p>For this topic, focus your notes on <strong>Toil reduction</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for toil reduction. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does toil reduction solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener noreferrer">SRE Concepts documentation</a></p>
`,headings:[{id:"theory-toil-reduction",label:"Toil reduction",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c20_m3_l1",sourceHash:"3c4e57d04efb7282b41c36613a6517836a942e273cb05512b7d8f6337d892a5c"},"m03/p2/s1":{markdown:`# Blameless postmortems

## Learning goal
Understand blameless postmortems as part of SRE Concepts: learning & automation.

## Core concepts
Reduce repetitive manual work while preserving reliability. Learn from incidents through contributing factors and verified follow-up actions.

## Topics in this module
- Toil reduction
- Blameless postmortems
- Capacity & resilience

## Guided practice
Draft a postmortem from a synthetic outage and choose one measurable toil-reduction improvement.

For this topic, focus your notes on **Blameless postmortems**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for blameless postmortems. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does blameless postmortems solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)
`,html:`<h3 id="theory-blameless-postmortems">Blameless postmortems</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand blameless postmortems as part of SRE Concepts: learning &amp; automation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Reduce repetitive manual work while preserving reliability. Learn from incidents through contributing factors and verified follow-up actions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Toil reduction</li>
<li>Blameless postmortems</li>
<li>Capacity &amp; resilience</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a postmortem from a synthetic outage and choose one measurable toil-reduction improvement.</p>
<p>For this topic, focus your notes on <strong>Blameless postmortems</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for blameless postmortems. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does blameless postmortems solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener noreferrer">SRE Concepts documentation</a></p>
`,headings:[{id:"theory-blameless-postmortems",label:"Blameless postmortems",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c20_m3_l2",sourceHash:"4ae44424628bb94e9ca718b77f0756f585ad394af8a080d68f643f3b0a73e776"},"m03/p3/s1":{markdown:`# Capacity & resilience

## Learning goal
Understand capacity & resilience as part of SRE Concepts: learning & automation.

## Core concepts
Reduce repetitive manual work while preserving reliability. Learn from incidents through contributing factors and verified follow-up actions.

## Topics in this module
- Toil reduction
- Blameless postmortems
- Capacity & resilience

## Guided practice
Draft a postmortem from a synthetic outage and choose one measurable toil-reduction improvement.

For this topic, focus your notes on **Capacity & resilience**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for capacity & resilience. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does capacity & resilience solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)
`,html:`<h3 id="theory-capacity-resilience">Capacity &amp; resilience</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand capacity &amp; resilience as part of SRE Concepts: learning &amp; automation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Reduce repetitive manual work while preserving reliability. Learn from incidents through contributing factors and verified follow-up actions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Toil reduction</li>
<li>Blameless postmortems</li>
<li>Capacity &amp; resilience</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a postmortem from a synthetic outage and choose one measurable toil-reduction improvement.</p>
<p>For this topic, focus your notes on <strong>Capacity &amp; resilience</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for capacity &amp; resilience. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does capacity &amp; resilience solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener noreferrer">SRE Concepts documentation</a></p>
`,headings:[{id:"theory-capacity-resilience",label:"Capacity & resilience",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c20_m3_l3",sourceHash:"143cb5f861252c7131080029c8554159fea9d9cdf132d2261ead2391f9d471bb"},"m04/p1/s1":{markdown:`# Change risk & rollback

## Learning goal
Understand change risk & rollback as part of SRE Concepts: reliability engineering.

## Core concepts
Release risk, capacity, recovery and dependency behavior shape reliability beyond a single uptime number.

## Topics in this module
- Change risk & rollback
- Recovery exercises
- SRE capstone

## Guided practice
Tabletop an outage with a stated SLO, evidence timeline, mitigation, rollback and recovery validation.

For this topic, focus your notes on **Change risk & rollback**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for change risk & rollback. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does change risk & rollback solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)
`,html:`<h3 id="theory-change-risk-rollback">Change risk &amp; rollback</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand change risk &amp; rollback as part of SRE Concepts: reliability engineering.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Release risk, capacity, recovery and dependency behavior shape reliability beyond a single uptime number.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Change risk &amp; rollback</li>
<li>Recovery exercises</li>
<li>SRE capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Tabletop an outage with a stated SLO, evidence timeline, mitigation, rollback and recovery validation.</p>
<p>For this topic, focus your notes on <strong>Change risk &amp; rollback</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for change risk &amp; rollback. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does change risk &amp; rollback solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener noreferrer">SRE Concepts documentation</a></p>
`,headings:[{id:"theory-change-risk-rollback",label:"Change risk & rollback",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c20_m4_l1",sourceHash:"0988706a11ff6aa5e1d2665e721ba7f4a8655650f9e50f7f2dd198bda86cba81"},"m04/p2/s1":{markdown:`# Recovery exercises

## Learning goal
Understand recovery exercises as part of SRE Concepts: reliability engineering.

## Core concepts
Release risk, capacity, recovery and dependency behavior shape reliability beyond a single uptime number.

## Topics in this module
- Change risk & rollback
- Recovery exercises
- SRE capstone

## Guided practice
Tabletop an outage with a stated SLO, evidence timeline, mitigation, rollback and recovery validation.

For this topic, focus your notes on **Recovery exercises**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for recovery exercises. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does recovery exercises solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)
`,html:`<h3 id="theory-recovery-exercises">Recovery exercises</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand recovery exercises as part of SRE Concepts: reliability engineering.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Release risk, capacity, recovery and dependency behavior shape reliability beyond a single uptime number.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Change risk &amp; rollback</li>
<li>Recovery exercises</li>
<li>SRE capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Tabletop an outage with a stated SLO, evidence timeline, mitigation, rollback and recovery validation.</p>
<p>For this topic, focus your notes on <strong>Recovery exercises</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for recovery exercises. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does recovery exercises solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener noreferrer">SRE Concepts documentation</a></p>
`,headings:[{id:"theory-recovery-exercises",label:"Recovery exercises",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c20_m4_l2",sourceHash:"a3c37855188ea946cce17549902d01da25daddec6a3d07ba38c74752fd8d5921"},"m04/p3/s1":{markdown:`# SRE capstone

## Learning goal
Understand sre capstone as part of SRE Concepts: reliability engineering.

## Core concepts
Release risk, capacity, recovery and dependency behavior shape reliability beyond a single uptime number.

## Topics in this module
- Change risk & rollback
- Recovery exercises
- SRE capstone

## Guided practice
Tabletop an outage with a stated SLO, evidence timeline, mitigation, rollback and recovery validation.

For this topic, focus your notes on **SRE capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sre capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does sre capstone solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)
`,html:`<h3 id="theory-sre-capstone">SRE capstone</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand sre capstone as part of SRE Concepts: reliability engineering.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Release risk, capacity, recovery and dependency behavior shape reliability beyond a single uptime number.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Change risk &amp; rollback</li>
<li>Recovery exercises</li>
<li>SRE capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Tabletop an outage with a stated SLO, evidence timeline, mitigation, rollback and recovery validation.</p>
<p>For this topic, focus your notes on <strong>SRE capstone</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sre capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does sre capstone solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener noreferrer">SRE Concepts documentation</a></p>
`,headings:[{id:"theory-sre-capstone",label:"SRE capstone",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c20_m4_l3",sourceHash:"a68d778f42e9545ef5410ce633884e3fff6d20994c71ac957cfe8f4f6a262d1a"}},n=[{route:"m01/p1/s1",title:"SLIs & SLOs",body:"# SLIs & SLOs ## Learning goal Understand slis & slos as part of SRE Concepts: reliability objectives. ## Core concepts Choose indicators that represent user outcomes and define a measurable objective over a stated window. Reliability targets are deliberate tradeoffs. ## Topics in this module - SLIs & SLOs - Error budgets - User journeys ## Guided practice Define a request-success SLI and SLO for a sample user journey, including good/total event definitions. For this topic, focus your notes on **SLIs & SLOs**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for slis & slos. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does slis & slos solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)"},{route:"m01/p2/s1",title:"Error budgets",body:"# Error budgets ## Learning goal Understand error budgets as part of SRE Concepts: reliability objectives. ## Core concepts Choose indicators that represent user outcomes and define a measurable objective over a stated window. Reliability targets are deliberate tradeoffs. ## Topics in this module - SLIs & SLOs - Error budgets - User journeys ## Guided practice Define a request-success SLI and SLO for a sample user journey, including good/total event definitions. For this topic, focus your notes on **Error budgets**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for error budgets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does error budgets solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)"},{route:"m01/p3/s1",title:"User journeys",body:"# User journeys ## Learning goal Understand user journeys as part of SRE Concepts: reliability objectives. ## Core concepts Choose indicators that represent user outcomes and define a measurable objective over a stated window. Reliability targets are deliberate tradeoffs. ## Topics in this module - SLIs & SLOs - Error budgets - User journeys ## Guided practice Define a request-success SLI and SLO for a sample user journey, including good/total event definitions. For this topic, focus your notes on **User journeys**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for user journeys. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does user journeys solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)"},{route:"m02/p1/s1",title:"On-call & escalation",body:"# On-call & escalation ## Learning goal Understand on-call & escalation as part of SRE Concepts: operational readiness. ## Core concepts An operational plan needs ownership, communication paths and actions supported by evidence. Not every warning deserves a page. ## Topics in this module - On-call & escalation - Runbooks & incident roles - Alert quality ## Guided practice Write a small incident response plan with incident lead, communications and technical investigation roles. For this topic, focus your notes on **On-call & escalation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for on-call & escalation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does on-call & escalation solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)"},{route:"m02/p2/s1",title:"Runbooks & incident roles",body:"# Runbooks & incident roles ## Learning goal Understand runbooks & incident roles as part of SRE Concepts: operational readiness. ## Core concepts An operational plan needs ownership, communication paths and actions supported by evidence. Not every warning deserves a page. ## Topics in this module - On-call & escalation - Runbooks & incident roles - Alert quality ## Guided practice Write a small incident response plan with incident lead, communications and technical investigation roles. For this topic, focus your notes on **Runbooks & incident roles**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for runbooks & incident roles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does runbooks & incident roles solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)"},{route:"m02/p3/s1",title:"Alert quality",body:"# Alert quality ## Learning goal Understand alert quality as part of SRE Concepts: operational readiness. ## Core concepts An operational plan needs ownership, communication paths and actions supported by evidence. Not every warning deserves a page. ## Topics in this module - On-call & escalation - Runbooks & incident roles - Alert quality ## Guided practice Write a small incident response plan with incident lead, communications and technical investigation roles. For this topic, focus your notes on **Alert quality**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for alert quality. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does alert quality solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)"},{route:"m03/p1/s1",title:"Toil reduction",body:"# Toil reduction ## Learning goal Understand toil reduction as part of SRE Concepts: learning & automation. ## Core concepts Reduce repetitive manual work while preserving reliability. Learn from incidents through contributing factors and verified follow-up actions. ## Topics in this module - Toil reduction - Blameless postmortems - Capacity & resilience ## Guided practice Draft a postmortem from a synthetic outage and choose one measurable toil-reduction improvement. For this topic, focus your notes on **Toil reduction**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for toil reduction. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does toil reduction solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)"},{route:"m03/p2/s1",title:"Blameless postmortems",body:"# Blameless postmortems ## Learning goal Understand blameless postmortems as part of SRE Concepts: learning & automation. ## Core concepts Reduce repetitive manual work while preserving reliability. Learn from incidents through contributing factors and verified follow-up actions. ## Topics in this module - Toil reduction - Blameless postmortems - Capacity & resilience ## Guided practice Draft a postmortem from a synthetic outage and choose one measurable toil-reduction improvement. For this topic, focus your notes on **Blameless postmortems**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for blameless postmortems. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does blameless postmortems solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)"},{route:"m03/p3/s1",title:"Capacity & resilience",body:"# Capacity & resilience ## Learning goal Understand capacity & resilience as part of SRE Concepts: learning & automation. ## Core concepts Reduce repetitive manual work while preserving reliability. Learn from incidents through contributing factors and verified follow-up actions. ## Topics in this module - Toil reduction - Blameless postmortems - Capacity & resilience ## Guided practice Draft a postmortem from a synthetic outage and choose one measurable toil-reduction improvement. For this topic, focus your notes on **Capacity & resilience**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for capacity & resilience. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does capacity & resilience solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)"},{route:"m04/p1/s1",title:"Change risk & rollback",body:"# Change risk & rollback ## Learning goal Understand change risk & rollback as part of SRE Concepts: reliability engineering. ## Core concepts Release risk, capacity, recovery and dependency behavior shape reliability beyond a single uptime number. ## Topics in this module - Change risk & rollback - Recovery exercises - SRE capstone ## Guided practice Tabletop an outage with a stated SLO, evidence timeline, mitigation, rollback and recovery validation. For this topic, focus your notes on **Change risk & rollback**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for change risk & rollback. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does change risk & rollback solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)"},{route:"m04/p2/s1",title:"Recovery exercises",body:"# Recovery exercises ## Learning goal Understand recovery exercises as part of SRE Concepts: reliability engineering. ## Core concepts Release risk, capacity, recovery and dependency behavior shape reliability beyond a single uptime number. ## Topics in this module - Change risk & rollback - Recovery exercises - SRE capstone ## Guided practice Tabletop an outage with a stated SLO, evidence timeline, mitigation, rollback and recovery validation. For this topic, focus your notes on **Recovery exercises**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for recovery exercises. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does recovery exercises solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)"},{route:"m04/p3/s1",title:"SRE capstone",body:"# SRE capstone ## Learning goal Understand sre capstone as part of SRE Concepts: reliability engineering. ## Core concepts Release risk, capacity, recovery and dependency behavior shape reliability beyond a single uptime number. ## Topics in this module - Change risk & rollback - Recovery exercises - SRE capstone ## Guided practice Tabletop an outage with a stated SLO, evidence timeline, mitigation, rollback and recovery validation. For this topic, focus your notes on **SRE capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sre capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does sre capstone solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)"}],i={modules:e,pages:o,search:n};export{i as default,e as modules,o as pages,n as search};
