const e=[{id:"m01",number:1,title:"GitOps principles",parts:[{id:"p1",title:"Desired state in Git",topics:[{route:"m01/p1/s1",title:"Desired state in Git",words:201,minutes:2}]},{id:"p2",title:"Reconciliation & drift",topics:[{route:"m01/p2/s1",title:"Reconciliation & drift",words:196,minutes:2}]},{id:"p3",title:"Pull-based delivery",topics:[{route:"m01/p3/s1",title:"Pull-based delivery",words:191,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Argo CD model",parts:[{id:"p1",title:"Applications & projects",topics:[{route:"m02/p1/s1",title:"Applications & projects",words:191,minutes:2}]},{id:"p2",title:"Sources & destinations",topics:[{route:"m02/p2/s1",title:"Sources & destinations",words:191,minutes:2}]},{id:"p3",title:"Sync & health",topics:[{route:"m02/p3/s1",title:"Sync & health",words:191,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Controlled reconciliation",parts:[{id:"p1",title:"Manual versus auto sync",topics:[{route:"m03/p1/s1",title:"Manual versus auto sync",words:199,minutes:2}]},{id:"p2",title:"Pruning & self-heal",topics:[{route:"m03/p2/s1",title:"Pruning & self-heal",words:194,minutes:2}]},{id:"p3",title:"Secrets & access",topics:[{route:"m03/p3/s1",title:"Secrets & access",words:194,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Promotion workflow",parts:[{id:"p1",title:"Environment overlays",topics:[{route:"m04/p1/s1",title:"Environment overlays",words:181,minutes:2}]},{id:"p2",title:"Progressive delivery concepts",topics:[{route:"m04/p2/s1",title:"Progressive delivery concepts",words:186,minutes:2}]},{id:"p3",title:"GitOps capstone",topics:[{route:"m04/p3/s1",title:"GitOps capstone",words:181,minutes:2}]}],topics:3,minutes:4}],o={"m01/p1/s1":{markdown:`# Desired state in Git

## Learning goal
Understand desired state in git as part of GitOps (ArgoCD): gitops principles.

## Core concepts
A controller compares declared state with actual state. Git review and cluster reconciliation are separate parts of delivery.

## Topics in this module
- Desired state in Git
- Reconciliation & drift
- Pull-based delivery

## Guided practice
Draw a path from reviewed manifest commit to reconciled workload in a training cluster.

For this topic, focus your notes on **Desired state in Git**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for desired state in git. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does desired state in git solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)
`,html:`<h3 id="theory-desired-state-in-git">Desired state in Git</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand desired state in git as part of GitOps (ArgoCD): gitops principles.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A controller compares declared state with actual state. Git review and cluster reconciliation are separate parts of delivery.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Desired state in Git</li>
<li>Reconciliation &amp; drift</li>
<li>Pull-based delivery</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draw a path from reviewed manifest commit to reconciled workload in a training cluster.</p>
<p>For this topic, focus your notes on <strong>Desired state in Git</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for desired state in git. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does desired state in git solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener noreferrer">GitOps (ArgoCD) documentation</a></p>
`,headings:[{id:"theory-desired-state-in-git",label:"Desired state in Git",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c18_m1_l1",sourceHash:"57c0a2e14725a710892f8f654b3b9ccdfeb3e66567742e63d9da95019194b742"},"m01/p2/s1":{markdown:`# Reconciliation & drift

## Learning goal
Understand reconciliation & drift as part of GitOps (ArgoCD): gitops principles.

## Core concepts
A controller compares declared state with actual state. Git review and cluster reconciliation are separate parts of delivery.

## Topics in this module
- Desired state in Git
- Reconciliation & drift
- Pull-based delivery

## Guided practice
Draw a path from reviewed manifest commit to reconciled workload in a training cluster.

For this topic, focus your notes on **Reconciliation & drift**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for reconciliation & drift. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does reconciliation & drift solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)
`,html:`<h3 id="theory-reconciliation-drift">Reconciliation &amp; drift</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand reconciliation &amp; drift as part of GitOps (ArgoCD): gitops principles.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A controller compares declared state with actual state. Git review and cluster reconciliation are separate parts of delivery.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Desired state in Git</li>
<li>Reconciliation &amp; drift</li>
<li>Pull-based delivery</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draw a path from reviewed manifest commit to reconciled workload in a training cluster.</p>
<p>For this topic, focus your notes on <strong>Reconciliation &amp; drift</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for reconciliation &amp; drift. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does reconciliation &amp; drift solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener noreferrer">GitOps (ArgoCD) documentation</a></p>
`,headings:[{id:"theory-reconciliation-drift",label:"Reconciliation & drift",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c18_m1_l2",sourceHash:"7d4b2408517cfb77cfe697b4d7686c39a020182366bef306456483f040229bce"},"m01/p3/s1":{markdown:`# Pull-based delivery

## Learning goal
Understand pull-based delivery as part of GitOps (ArgoCD): gitops principles.

## Core concepts
A controller compares declared state with actual state. Git review and cluster reconciliation are separate parts of delivery.

## Topics in this module
- Desired state in Git
- Reconciliation & drift
- Pull-based delivery

## Guided practice
Draw a path from reviewed manifest commit to reconciled workload in a training cluster.

For this topic, focus your notes on **Pull-based delivery**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for pull-based delivery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does pull-based delivery solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)
`,html:`<h3 id="theory-pull-based-delivery">Pull-based delivery</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand pull-based delivery as part of GitOps (ArgoCD): gitops principles.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A controller compares declared state with actual state. Git review and cluster reconciliation are separate parts of delivery.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Desired state in Git</li>
<li>Reconciliation &amp; drift</li>
<li>Pull-based delivery</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draw a path from reviewed manifest commit to reconciled workload in a training cluster.</p>
<p>For this topic, focus your notes on <strong>Pull-based delivery</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for pull-based delivery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does pull-based delivery solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener noreferrer">GitOps (ArgoCD) documentation</a></p>
`,headings:[{id:"theory-pull-based-delivery",label:"Pull-based delivery",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c18_m1_l3",sourceHash:"e65632c45ee529f74f1f52512b3aa46db624b11839923768c14bbf07ef3c7f3f"},"m02/p1/s1":{markdown:`# Applications & projects

## Learning goal
Understand applications & projects as part of GitOps (ArgoCD): argo cd model.

## Core concepts
Application configuration selects a source and destination; sync status and resource health answer different questions.

## Topics in this module
- Applications & projects
- Sources & destinations
- Sync & health

## Guided practice
Draft a training Application and explain its repository, path and namespace.

For this topic, focus your notes on **Applications & projects**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for applications & projects. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does applications & projects solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)
`,html:`<h3 id="theory-applications-projects">Applications &amp; projects</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand applications &amp; projects as part of GitOps (ArgoCD): argo cd model.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Application configuration selects a source and destination; sync status and resource health answer different questions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Applications &amp; projects</li>
<li>Sources &amp; destinations</li>
<li>Sync &amp; health</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a training Application and explain its repository, path and namespace.</p>
<p>For this topic, focus your notes on <strong>Applications &amp; projects</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for applications &amp; projects. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does applications &amp; projects solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener noreferrer">GitOps (ArgoCD) documentation</a></p>
`,headings:[{id:"theory-applications-projects",label:"Applications & projects",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c18_m2_l1",sourceHash:"82d7300bb8f84b143fbc8b201f013fb9740db57618ebd3b9fcd26e68bee8412f"},"m02/p2/s1":{markdown:`# Sources & destinations

## Learning goal
Understand sources & destinations as part of GitOps (ArgoCD): argo cd model.

## Core concepts
Application configuration selects a source and destination; sync status and resource health answer different questions.

## Topics in this module
- Applications & projects
- Sources & destinations
- Sync & health

## Guided practice
Draft a training Application and explain its repository, path and namespace.

For this topic, focus your notes on **Sources & destinations**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sources & destinations. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does sources & destinations solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)
`,html:`<h3 id="theory-sources-destinations">Sources &amp; destinations</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand sources &amp; destinations as part of GitOps (ArgoCD): argo cd model.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Application configuration selects a source and destination; sync status and resource health answer different questions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Applications &amp; projects</li>
<li>Sources &amp; destinations</li>
<li>Sync &amp; health</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a training Application and explain its repository, path and namespace.</p>
<p>For this topic, focus your notes on <strong>Sources &amp; destinations</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sources &amp; destinations. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does sources &amp; destinations solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener noreferrer">GitOps (ArgoCD) documentation</a></p>
`,headings:[{id:"theory-sources-destinations",label:"Sources & destinations",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c18_m2_l2",sourceHash:"a780bca5213eca36dd2118650fbdf878e4ad6e439d7d2616b184858a21c8e682"},"m02/p3/s1":{markdown:`# Sync & health

## Learning goal
Understand sync & health as part of GitOps (ArgoCD): argo cd model.

## Core concepts
Application configuration selects a source and destination; sync status and resource health answer different questions.

## Topics in this module
- Applications & projects
- Sources & destinations
- Sync & health

## Guided practice
Draft a training Application and explain its repository, path and namespace.

For this topic, focus your notes on **Sync & health**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sync & health. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does sync & health solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)
`,html:`<h3 id="theory-sync-health">Sync &amp; health</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand sync &amp; health as part of GitOps (ArgoCD): argo cd model.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Application configuration selects a source and destination; sync status and resource health answer different questions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Applications &amp; projects</li>
<li>Sources &amp; destinations</li>
<li>Sync &amp; health</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a training Application and explain its repository, path and namespace.</p>
<p>For this topic, focus your notes on <strong>Sync &amp; health</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sync &amp; health. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does sync &amp; health solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener noreferrer">GitOps (ArgoCD) documentation</a></p>
`,headings:[{id:"theory-sync-health",label:"Sync & health",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c18_m2_l3",sourceHash:"c2f9aa0ff4060f8fe915bf4a95592f5bc8bd92fc0336ff171a19cfa721ff27d0"},"m03/p1/s1":{markdown:`# Manual versus auto sync

## Learning goal
Understand manual versus auto sync as part of GitOps (ArgoCD): controlled reconciliation.

## Core concepts
Automated reconciliation and pruning can change or remove resources, so scope permissions and review ownership.

## Topics in this module
- Manual versus auto sync
- Pruning & self-heal
- Secrets & access

## Guided practice
Review a drift scenario and state which changes should be reconciled or investigated first.

For this topic, focus your notes on **Manual versus auto sync**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for manual versus auto sync. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does manual versus auto sync solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)
`,html:`<h3 id="theory-manual-versus-auto-sync">Manual versus auto sync</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand manual versus auto sync as part of GitOps (ArgoCD): controlled reconciliation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Automated reconciliation and pruning can change or remove resources, so scope permissions and review ownership.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Manual versus auto sync</li>
<li>Pruning &amp; self-heal</li>
<li>Secrets &amp; access</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Review a drift scenario and state which changes should be reconciled or investigated first.</p>
<p>For this topic, focus your notes on <strong>Manual versus auto sync</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for manual versus auto sync. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does manual versus auto sync solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener noreferrer">GitOps (ArgoCD) documentation</a></p>
`,headings:[{id:"theory-manual-versus-auto-sync",label:"Manual versus auto sync",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c18_m3_l1",sourceHash:"12f9afa74ee47a80cb65f5d20580068e4c2353568e0ee9176c728071e4d061ea"},"m03/p2/s1":{markdown:`# Pruning & self-heal

## Learning goal
Understand pruning & self-heal as part of GitOps (ArgoCD): controlled reconciliation.

## Core concepts
Automated reconciliation and pruning can change or remove resources, so scope permissions and review ownership.

## Topics in this module
- Manual versus auto sync
- Pruning & self-heal
- Secrets & access

## Guided practice
Review a drift scenario and state which changes should be reconciled or investigated first.

For this topic, focus your notes on **Pruning & self-heal**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for pruning & self-heal. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does pruning & self-heal solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)
`,html:`<h3 id="theory-pruning-self-heal">Pruning &amp; self-heal</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand pruning &amp; self-heal as part of GitOps (ArgoCD): controlled reconciliation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Automated reconciliation and pruning can change or remove resources, so scope permissions and review ownership.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Manual versus auto sync</li>
<li>Pruning &amp; self-heal</li>
<li>Secrets &amp; access</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Review a drift scenario and state which changes should be reconciled or investigated first.</p>
<p>For this topic, focus your notes on <strong>Pruning &amp; self-heal</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for pruning &amp; self-heal. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does pruning &amp; self-heal solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener noreferrer">GitOps (ArgoCD) documentation</a></p>
`,headings:[{id:"theory-pruning-self-heal",label:"Pruning & self-heal",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c18_m3_l2",sourceHash:"484c328cce4aa04afd44e538b7665a8f2ae6090f270b1cba38fbb518c543e5df"},"m03/p3/s1":{markdown:`# Secrets & access

## Learning goal
Understand secrets & access as part of GitOps (ArgoCD): controlled reconciliation.

## Core concepts
Automated reconciliation and pruning can change or remove resources, so scope permissions and review ownership.

## Topics in this module
- Manual versus auto sync
- Pruning & self-heal
- Secrets & access

## Guided practice
Review a drift scenario and state which changes should be reconciled or investigated first.

For this topic, focus your notes on **Secrets & access**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for secrets & access. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does secrets & access solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)
`,html:`<h3 id="theory-secrets-access">Secrets &amp; access</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand secrets &amp; access as part of GitOps (ArgoCD): controlled reconciliation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Automated reconciliation and pruning can change or remove resources, so scope permissions and review ownership.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Manual versus auto sync</li>
<li>Pruning &amp; self-heal</li>
<li>Secrets &amp; access</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Review a drift scenario and state which changes should be reconciled or investigated first.</p>
<p>For this topic, focus your notes on <strong>Secrets &amp; access</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for secrets &amp; access. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does secrets &amp; access solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener noreferrer">GitOps (ArgoCD) documentation</a></p>
`,headings:[{id:"theory-secrets-access",label:"Secrets & access",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c18_m3_l3",sourceHash:"aeea59308f810c4e8db00f44d25c647fa89bfed5bc8ce80b42c61c96c09a8f96"},"m04/p1/s1":{markdown:`# Environment overlays

## Learning goal
Understand environment overlays as part of GitOps (ArgoCD): promotion workflow.

## Core concepts
Promote reviewed desired state while maintaining clear environment boundaries and recovery options.

## Topics in this module
- Environment overlays
- Progressive delivery concepts
- GitOps capstone

## Guided practice
Prepare a local promotion/rollback runbook using manifests, controller status and workload verification.

For this topic, focus your notes on **Environment overlays**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environment overlays. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does environment overlays solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)
`,html:`<h3 id="theory-environment-overlays">Environment overlays</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand environment overlays as part of GitOps (ArgoCD): promotion workflow.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Promote reviewed desired state while maintaining clear environment boundaries and recovery options.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Environment overlays</li>
<li>Progressive delivery concepts</li>
<li>GitOps capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Prepare a local promotion/rollback runbook using manifests, controller status and workload verification.</p>
<p>For this topic, focus your notes on <strong>Environment overlays</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environment overlays. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does environment overlays solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener noreferrer">GitOps (ArgoCD) documentation</a></p>
`,headings:[{id:"theory-environment-overlays",label:"Environment overlays",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c18_m4_l1",sourceHash:"e0a89259fe665dbbb5561647d5d61b986001f576ea90c970c8018212b2c541c6"},"m04/p2/s1":{markdown:`# Progressive delivery concepts

## Learning goal
Understand progressive delivery concepts as part of GitOps (ArgoCD): promotion workflow.

## Core concepts
Promote reviewed desired state while maintaining clear environment boundaries and recovery options.

## Topics in this module
- Environment overlays
- Progressive delivery concepts
- GitOps capstone

## Guided practice
Prepare a local promotion/rollback runbook using manifests, controller status and workload verification.

For this topic, focus your notes on **Progressive delivery concepts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for progressive delivery concepts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does progressive delivery concepts solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)
`,html:`<h3 id="theory-progressive-delivery-concepts">Progressive delivery concepts</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand progressive delivery concepts as part of GitOps (ArgoCD): promotion workflow.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Promote reviewed desired state while maintaining clear environment boundaries and recovery options.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Environment overlays</li>
<li>Progressive delivery concepts</li>
<li>GitOps capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Prepare a local promotion/rollback runbook using manifests, controller status and workload verification.</p>
<p>For this topic, focus your notes on <strong>Progressive delivery concepts</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for progressive delivery concepts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does progressive delivery concepts solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener noreferrer">GitOps (ArgoCD) documentation</a></p>
`,headings:[{id:"theory-progressive-delivery-concepts",label:"Progressive delivery concepts",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c18_m4_l2",sourceHash:"7b1faaea7110f26f20a4291a510d2aa1b91e745d79d8d016269f86e840c6602f"},"m04/p3/s1":{markdown:`# GitOps capstone

## Learning goal
Understand gitops capstone as part of GitOps (ArgoCD): promotion workflow.

## Core concepts
Promote reviewed desired state while maintaining clear environment boundaries and recovery options.

## Topics in this module
- Environment overlays
- Progressive delivery concepts
- GitOps capstone

## Guided practice
Prepare a local promotion/rollback runbook using manifests, controller status and workload verification.

For this topic, focus your notes on **GitOps capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for gitops capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does gitops capstone solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)
`,html:`<h3 id="theory-gitops-capstone">GitOps capstone</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand gitops capstone as part of GitOps (ArgoCD): promotion workflow.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Promote reviewed desired state while maintaining clear environment boundaries and recovery options.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Environment overlays</li>
<li>Progressive delivery concepts</li>
<li>GitOps capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Prepare a local promotion/rollback runbook using manifests, controller status and workload verification.</p>
<p>For this topic, focus your notes on <strong>GitOps capstone</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for gitops capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does gitops capstone solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener noreferrer">GitOps (ArgoCD) documentation</a></p>
`,headings:[{id:"theory-gitops-capstone",label:"GitOps capstone",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c18_m4_l3",sourceHash:"98ac236ba6bfa3c4497fac24df7f5c3e734fd27542f8eef223cf2135766b7297"}},i=[{route:"m01/p1/s1",title:"Desired state in Git",body:"# Desired state in Git ## Learning goal Understand desired state in git as part of GitOps (ArgoCD): gitops principles. ## Core concepts A controller compares declared state with actual state. Git review and cluster reconciliation are separate parts of delivery. ## Topics in this module - Desired state in Git - Reconciliation & drift - Pull-based delivery ## Guided practice Draw a path from reviewed manifest commit to reconciled workload in a training cluster. For this topic, focus your notes on **Desired state in Git**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for desired state in git. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does desired state in git solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)"},{route:"m01/p2/s1",title:"Reconciliation & drift",body:"# Reconciliation & drift ## Learning goal Understand reconciliation & drift as part of GitOps (ArgoCD): gitops principles. ## Core concepts A controller compares declared state with actual state. Git review and cluster reconciliation are separate parts of delivery. ## Topics in this module - Desired state in Git - Reconciliation & drift - Pull-based delivery ## Guided practice Draw a path from reviewed manifest commit to reconciled workload in a training cluster. For this topic, focus your notes on **Reconciliation & drift**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for reconciliation & drift. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does reconciliation & drift solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)"},{route:"m01/p3/s1",title:"Pull-based delivery",body:"# Pull-based delivery ## Learning goal Understand pull-based delivery as part of GitOps (ArgoCD): gitops principles. ## Core concepts A controller compares declared state with actual state. Git review and cluster reconciliation are separate parts of delivery. ## Topics in this module - Desired state in Git - Reconciliation & drift - Pull-based delivery ## Guided practice Draw a path from reviewed manifest commit to reconciled workload in a training cluster. For this topic, focus your notes on **Pull-based delivery**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for pull-based delivery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does pull-based delivery solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)"},{route:"m02/p1/s1",title:"Applications & projects",body:"# Applications & projects ## Learning goal Understand applications & projects as part of GitOps (ArgoCD): argo cd model. ## Core concepts Application configuration selects a source and destination; sync status and resource health answer different questions. ## Topics in this module - Applications & projects - Sources & destinations - Sync & health ## Guided practice Draft a training Application and explain its repository, path and namespace. For this topic, focus your notes on **Applications & projects**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for applications & projects. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does applications & projects solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)"},{route:"m02/p2/s1",title:"Sources & destinations",body:"# Sources & destinations ## Learning goal Understand sources & destinations as part of GitOps (ArgoCD): argo cd model. ## Core concepts Application configuration selects a source and destination; sync status and resource health answer different questions. ## Topics in this module - Applications & projects - Sources & destinations - Sync & health ## Guided practice Draft a training Application and explain its repository, path and namespace. For this topic, focus your notes on **Sources & destinations**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sources & destinations. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does sources & destinations solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)"},{route:"m02/p3/s1",title:"Sync & health",body:"# Sync & health ## Learning goal Understand sync & health as part of GitOps (ArgoCD): argo cd model. ## Core concepts Application configuration selects a source and destination; sync status and resource health answer different questions. ## Topics in this module - Applications & projects - Sources & destinations - Sync & health ## Guided practice Draft a training Application and explain its repository, path and namespace. For this topic, focus your notes on **Sync & health**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sync & health. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does sync & health solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)"},{route:"m03/p1/s1",title:"Manual versus auto sync",body:"# Manual versus auto sync ## Learning goal Understand manual versus auto sync as part of GitOps (ArgoCD): controlled reconciliation. ## Core concepts Automated reconciliation and pruning can change or remove resources, so scope permissions and review ownership. ## Topics in this module - Manual versus auto sync - Pruning & self-heal - Secrets & access ## Guided practice Review a drift scenario and state which changes should be reconciled or investigated first. For this topic, focus your notes on **Manual versus auto sync**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for manual versus auto sync. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does manual versus auto sync solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)"},{route:"m03/p2/s1",title:"Pruning & self-heal",body:"# Pruning & self-heal ## Learning goal Understand pruning & self-heal as part of GitOps (ArgoCD): controlled reconciliation. ## Core concepts Automated reconciliation and pruning can change or remove resources, so scope permissions and review ownership. ## Topics in this module - Manual versus auto sync - Pruning & self-heal - Secrets & access ## Guided practice Review a drift scenario and state which changes should be reconciled or investigated first. For this topic, focus your notes on **Pruning & self-heal**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for pruning & self-heal. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does pruning & self-heal solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)"},{route:"m03/p3/s1",title:"Secrets & access",body:"# Secrets & access ## Learning goal Understand secrets & access as part of GitOps (ArgoCD): controlled reconciliation. ## Core concepts Automated reconciliation and pruning can change or remove resources, so scope permissions and review ownership. ## Topics in this module - Manual versus auto sync - Pruning & self-heal - Secrets & access ## Guided practice Review a drift scenario and state which changes should be reconciled or investigated first. For this topic, focus your notes on **Secrets & access**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for secrets & access. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does secrets & access solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)"},{route:"m04/p1/s1",title:"Environment overlays",body:"# Environment overlays ## Learning goal Understand environment overlays as part of GitOps (ArgoCD): promotion workflow. ## Core concepts Promote reviewed desired state while maintaining clear environment boundaries and recovery options. ## Topics in this module - Environment overlays - Progressive delivery concepts - GitOps capstone ## Guided practice Prepare a local promotion/rollback runbook using manifests, controller status and workload verification. For this topic, focus your notes on **Environment overlays**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environment overlays. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does environment overlays solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)"},{route:"m04/p2/s1",title:"Progressive delivery concepts",body:"# Progressive delivery concepts ## Learning goal Understand progressive delivery concepts as part of GitOps (ArgoCD): promotion workflow. ## Core concepts Promote reviewed desired state while maintaining clear environment boundaries and recovery options. ## Topics in this module - Environment overlays - Progressive delivery concepts - GitOps capstone ## Guided practice Prepare a local promotion/rollback runbook using manifests, controller status and workload verification. For this topic, focus your notes on **Progressive delivery concepts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for progressive delivery concepts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does progressive delivery concepts solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)"},{route:"m04/p3/s1",title:"GitOps capstone",body:"# GitOps capstone ## Learning goal Understand gitops capstone as part of GitOps (ArgoCD): promotion workflow. ## Core concepts Promote reviewed desired state while maintaining clear environment boundaries and recovery options. ## Topics in this module - Environment overlays - Progressive delivery concepts - GitOps capstone ## Guided practice Prepare a local promotion/rollback runbook using manifests, controller status and workload verification. For this topic, focus your notes on **GitOps capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for gitops capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does gitops capstone solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)"}],n={modules:e,pages:o,search:i};export{n as default,e as modules,o as pages,i as search};
