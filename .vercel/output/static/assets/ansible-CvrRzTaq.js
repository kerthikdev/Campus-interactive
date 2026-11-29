const e=[{id:"m01",number:1,title:"Ansible foundations",parts:[{id:"p1",title:"Inventory & connection",topics:[{route:"m01/p1/s1",title:"Inventory & connection",words:190,minutes:2}]},{id:"p2",title:"Modules & facts",topics:[{route:"m01/p2/s1",title:"Modules & facts",words:190,minutes:2}]},{id:"p3",title:"Playbooks & tasks",topics:[{route:"m01/p3/s1",title:"Playbooks & tasks",words:190,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Configuration patterns",parts:[{id:"p1",title:"Variables & precedence",topics:[{route:"m02/p1/s1",title:"Variables & precedence",words:193,minutes:2}]},{id:"p2",title:"Templates & files",topics:[{route:"m02/p2/s1",title:"Templates & files",words:193,minutes:2}]},{id:"p3",title:"Handlers & notifications",topics:[{route:"m02/p3/s1",title:"Handlers & notifications",words:193,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Reusable automation",parts:[{id:"p1",title:"Roles & collections",topics:[{route:"m03/p1/s1",title:"Roles & collections",words:198,minutes:2}]},{id:"p2",title:"Idempotence & checks",topics:[{route:"m03/p2/s1",title:"Idempotence & checks",words:198,minutes:2}]},{id:"p3",title:"Vault & secret boundaries",topics:[{route:"m03/p3/s1",title:"Vault & secret boundaries",words:203,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Operations",parts:[{id:"p1",title:"Limits & serial rollout",topics:[{route:"m04/p1/s1",title:"Limits & serial rollout",words:201,minutes:2}]},{id:"p2",title:"Failure recovery",topics:[{route:"m04/p2/s1",title:"Failure recovery",words:191,minutes:2}]},{id:"p3",title:"Configuration capstone",topics:[{route:"m04/p3/s1",title:"Configuration capstone",words:191,minutes:2}]}],topics:3,minutes:4}],o={"m01/p1/s1":{markdown:`# Inventory & connection

## Learning goal
Understand inventory & connection as part of Ansible: ansible foundations.

## Core concepts
Ansible applies tasks to selected inventory hosts. Confirm target scope and connection identity before making changes.

## Topics in this module
- Inventory & connection
- Modules & facts
- Playbooks & tasks

## Guided practice
Create a lab-only inventory and inspect how a play selects its hosts.

For this topic, focus your notes on **Inventory & connection**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for inventory & connection. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does inventory & connection solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Ansible documentation](https://docs.ansible.com/)
`,html:`<h3 id="theory-inventory-connection">Inventory &amp; connection</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand inventory &amp; connection as part of Ansible: ansible foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Ansible applies tasks to selected inventory hosts. Confirm target scope and connection identity before making changes.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Inventory &amp; connection</li>
<li>Modules &amp; facts</li>
<li>Playbooks &amp; tasks</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Create a lab-only inventory and inspect how a play selects its hosts.</p>
<p>For this topic, focus your notes on <strong>Inventory &amp; connection</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for inventory &amp; connection. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does inventory &amp; connection solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.ansible.com/" target="_blank" rel="noopener noreferrer">Ansible documentation</a></p>
`,headings:[{id:"theory-inventory-connection",label:"Inventory & connection",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c13_m1_l1",sourceHash:"98e1c9942dda679904786ebf2ec7594145bd97bcbe5d557ef0255b70e61a2765"},"m01/p2/s1":{markdown:`# Modules & facts

## Learning goal
Understand modules & facts as part of Ansible: ansible foundations.

## Core concepts
Ansible applies tasks to selected inventory hosts. Confirm target scope and connection identity before making changes.

## Topics in this module
- Inventory & connection
- Modules & facts
- Playbooks & tasks

## Guided practice
Create a lab-only inventory and inspect how a play selects its hosts.

For this topic, focus your notes on **Modules & facts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for modules & facts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does modules & facts solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Ansible documentation](https://docs.ansible.com/)
`,html:`<h3 id="theory-modules-facts">Modules &amp; facts</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand modules &amp; facts as part of Ansible: ansible foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Ansible applies tasks to selected inventory hosts. Confirm target scope and connection identity before making changes.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Inventory &amp; connection</li>
<li>Modules &amp; facts</li>
<li>Playbooks &amp; tasks</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Create a lab-only inventory and inspect how a play selects its hosts.</p>
<p>For this topic, focus your notes on <strong>Modules &amp; facts</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for modules &amp; facts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does modules &amp; facts solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.ansible.com/" target="_blank" rel="noopener noreferrer">Ansible documentation</a></p>
`,headings:[{id:"theory-modules-facts",label:"Modules & facts",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c13_m1_l2",sourceHash:"0ba513cec75072e15fe11a0b8becfaea51bb6d6b5ae7f0ae99f175b8144da7e0"},"m01/p3/s1":{markdown:`# Playbooks & tasks

## Learning goal
Understand playbooks & tasks as part of Ansible: ansible foundations.

## Core concepts
Ansible applies tasks to selected inventory hosts. Confirm target scope and connection identity before making changes.

## Topics in this module
- Inventory & connection
- Modules & facts
- Playbooks & tasks

## Guided practice
Create a lab-only inventory and inspect how a play selects its hosts.

For this topic, focus your notes on **Playbooks & tasks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for playbooks & tasks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does playbooks & tasks solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Ansible documentation](https://docs.ansible.com/)
`,html:`<h3 id="theory-playbooks-tasks">Playbooks &amp; tasks</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand playbooks &amp; tasks as part of Ansible: ansible foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Ansible applies tasks to selected inventory hosts. Confirm target scope and connection identity before making changes.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Inventory &amp; connection</li>
<li>Modules &amp; facts</li>
<li>Playbooks &amp; tasks</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Create a lab-only inventory and inspect how a play selects its hosts.</p>
<p>For this topic, focus your notes on <strong>Playbooks &amp; tasks</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for playbooks &amp; tasks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does playbooks &amp; tasks solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.ansible.com/" target="_blank" rel="noopener noreferrer">Ansible documentation</a></p>
`,headings:[{id:"theory-playbooks-tasks",label:"Playbooks & tasks",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c13_m1_l3",sourceHash:"b80a0186d51d843e45191a371c384c0e22c20597309f5118514ad7281e9bb967"},"m02/p1/s1":{markdown:`# Variables & precedence

## Learning goal
Understand variables & precedence as part of Ansible: configuration patterns.

## Core concepts
Use modules and templates to describe intended state; handlers react to notified changes rather than restarting services unconditionally.

## Topics in this module
- Variables & precedence
- Templates & files
- Handlers & notifications

## Guided practice
Draft a config template and a notified handler for a disposable sample service.

For this topic, focus your notes on **Variables & precedence**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for variables & precedence. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does variables & precedence solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Ansible documentation](https://docs.ansible.com/)
`,html:`<h3 id="theory-variables-precedence">Variables &amp; precedence</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand variables &amp; precedence as part of Ansible: configuration patterns.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Use modules and templates to describe intended state; handlers react to notified changes rather than restarting services unconditionally.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Variables &amp; precedence</li>
<li>Templates &amp; files</li>
<li>Handlers &amp; notifications</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a config template and a notified handler for a disposable sample service.</p>
<p>For this topic, focus your notes on <strong>Variables &amp; precedence</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for variables &amp; precedence. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does variables &amp; precedence solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.ansible.com/" target="_blank" rel="noopener noreferrer">Ansible documentation</a></p>
`,headings:[{id:"theory-variables-precedence",label:"Variables & precedence",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c13_m2_l1",sourceHash:"916b790bc55eea78a26d0780fd7b1d5743afa1e12d9874dd3195701b745c7dd7"},"m02/p2/s1":{markdown:`# Templates & files

## Learning goal
Understand templates & files as part of Ansible: configuration patterns.

## Core concepts
Use modules and templates to describe intended state; handlers react to notified changes rather than restarting services unconditionally.

## Topics in this module
- Variables & precedence
- Templates & files
- Handlers & notifications

## Guided practice
Draft a config template and a notified handler for a disposable sample service.

For this topic, focus your notes on **Templates & files**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for templates & files. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does templates & files solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Ansible documentation](https://docs.ansible.com/)
`,html:`<h3 id="theory-templates-files">Templates &amp; files</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand templates &amp; files as part of Ansible: configuration patterns.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Use modules and templates to describe intended state; handlers react to notified changes rather than restarting services unconditionally.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Variables &amp; precedence</li>
<li>Templates &amp; files</li>
<li>Handlers &amp; notifications</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a config template and a notified handler for a disposable sample service.</p>
<p>For this topic, focus your notes on <strong>Templates &amp; files</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for templates &amp; files. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does templates &amp; files solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.ansible.com/" target="_blank" rel="noopener noreferrer">Ansible documentation</a></p>
`,headings:[{id:"theory-templates-files",label:"Templates & files",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c13_m2_l2",sourceHash:"05a17bc0087bf4f79e5415eb13716fbfbac33c861cbc0696e9610218bc0467c5"},"m02/p3/s1":{markdown:`# Handlers & notifications

## Learning goal
Understand handlers & notifications as part of Ansible: configuration patterns.

## Core concepts
Use modules and templates to describe intended state; handlers react to notified changes rather than restarting services unconditionally.

## Topics in this module
- Variables & precedence
- Templates & files
- Handlers & notifications

## Guided practice
Draft a config template and a notified handler for a disposable sample service.

For this topic, focus your notes on **Handlers & notifications**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for handlers & notifications. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does handlers & notifications solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Ansible documentation](https://docs.ansible.com/)
`,html:`<h3 id="theory-handlers-notifications">Handlers &amp; notifications</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand handlers &amp; notifications as part of Ansible: configuration patterns.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Use modules and templates to describe intended state; handlers react to notified changes rather than restarting services unconditionally.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Variables &amp; precedence</li>
<li>Templates &amp; files</li>
<li>Handlers &amp; notifications</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a config template and a notified handler for a disposable sample service.</p>
<p>For this topic, focus your notes on <strong>Handlers &amp; notifications</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for handlers &amp; notifications. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does handlers &amp; notifications solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.ansible.com/" target="_blank" rel="noopener noreferrer">Ansible documentation</a></p>
`,headings:[{id:"theory-handlers-notifications",label:"Handlers & notifications",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c13_m2_l3",sourceHash:"68afd9b94fcb13c8b40d9b495f8bd20cae0120dacbc60ce4284e331a8a03c182"},"m03/p1/s1":{markdown:`# Roles & collections

## Learning goal
Understand roles & collections as part of Ansible: reusable automation.

## Core concepts
Repeatable plays should avoid unnecessary changes. Check mode coverage depends on modules and does not prove every live action is safe.

## Topics in this module
- Roles & collections
- Idempotence & checks
- Vault & secret boundaries

## Guided practice
Explain a role layout and test the expected second-run behavior against a lab fixture.

For this topic, focus your notes on **Roles & collections**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for roles & collections. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does roles & collections solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Ansible documentation](https://docs.ansible.com/)
`,html:`<h3 id="theory-roles-collections">Roles &amp; collections</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand roles &amp; collections as part of Ansible: reusable automation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Repeatable plays should avoid unnecessary changes. Check mode coverage depends on modules and does not prove every live action is safe.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Roles &amp; collections</li>
<li>Idempotence &amp; checks</li>
<li>Vault &amp; secret boundaries</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Explain a role layout and test the expected second-run behavior against a lab fixture.</p>
<p>For this topic, focus your notes on <strong>Roles &amp; collections</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for roles &amp; collections. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does roles &amp; collections solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.ansible.com/" target="_blank" rel="noopener noreferrer">Ansible documentation</a></p>
`,headings:[{id:"theory-roles-collections",label:"Roles & collections",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c13_m3_l1",sourceHash:"864fa9f01868437fc57abefdeb89d581c47f25b8076a8d3bf6f72bff7a1d28d6"},"m03/p2/s1":{markdown:`# Idempotence & checks

## Learning goal
Understand idempotence & checks as part of Ansible: reusable automation.

## Core concepts
Repeatable plays should avoid unnecessary changes. Check mode coverage depends on modules and does not prove every live action is safe.

## Topics in this module
- Roles & collections
- Idempotence & checks
- Vault & secret boundaries

## Guided practice
Explain a role layout and test the expected second-run behavior against a lab fixture.

For this topic, focus your notes on **Idempotence & checks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for idempotence & checks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does idempotence & checks solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Ansible documentation](https://docs.ansible.com/)
`,html:`<h3 id="theory-idempotence-checks">Idempotence &amp; checks</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand idempotence &amp; checks as part of Ansible: reusable automation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Repeatable plays should avoid unnecessary changes. Check mode coverage depends on modules and does not prove every live action is safe.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Roles &amp; collections</li>
<li>Idempotence &amp; checks</li>
<li>Vault &amp; secret boundaries</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Explain a role layout and test the expected second-run behavior against a lab fixture.</p>
<p>For this topic, focus your notes on <strong>Idempotence &amp; checks</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for idempotence &amp; checks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does idempotence &amp; checks solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.ansible.com/" target="_blank" rel="noopener noreferrer">Ansible documentation</a></p>
`,headings:[{id:"theory-idempotence-checks",label:"Idempotence & checks",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c13_m3_l2",sourceHash:"35e317b505b8cb03bee26415900d3f12b6511e7df50fd25ddeeb9af5df953e36"},"m03/p3/s1":{markdown:`# Vault & secret boundaries

## Learning goal
Understand vault & secret boundaries as part of Ansible: reusable automation.

## Core concepts
Repeatable plays should avoid unnecessary changes. Check mode coverage depends on modules and does not prove every live action is safe.

## Topics in this module
- Roles & collections
- Idempotence & checks
- Vault & secret boundaries

## Guided practice
Explain a role layout and test the expected second-run behavior against a lab fixture.

For this topic, focus your notes on **Vault & secret boundaries**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for vault & secret boundaries. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does vault & secret boundaries solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Ansible documentation](https://docs.ansible.com/)
`,html:`<h3 id="theory-vault-secret-boundaries">Vault &amp; secret boundaries</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand vault &amp; secret boundaries as part of Ansible: reusable automation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Repeatable plays should avoid unnecessary changes. Check mode coverage depends on modules and does not prove every live action is safe.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Roles &amp; collections</li>
<li>Idempotence &amp; checks</li>
<li>Vault &amp; secret boundaries</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Explain a role layout and test the expected second-run behavior against a lab fixture.</p>
<p>For this topic, focus your notes on <strong>Vault &amp; secret boundaries</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for vault &amp; secret boundaries. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does vault &amp; secret boundaries solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.ansible.com/" target="_blank" rel="noopener noreferrer">Ansible documentation</a></p>
`,headings:[{id:"theory-vault-secret-boundaries",label:"Vault & secret boundaries",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c13_m3_l3",sourceHash:"739a1718979fe79b1804812b217209ff9c6a7289baec6fddfa1a69863f73d81f"},"m04/p1/s1":{markdown:`# Limits & serial rollout

## Learning goal
Understand limits & serial rollout as part of Ansible: operations.

## Core concepts
Roll out to verified target groups with bounded concurrency and evidence of result, rather than treating all hosts as interchangeable.

## Topics in this module
- Limits & serial rollout
- Failure recovery
- Configuration capstone

## Guided practice
Prepare a lab rollout plan with --limit, validation, a small first batch and a rollback procedure.

For this topic, focus your notes on **Limits & serial rollout**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for limits & serial rollout. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does limits & serial rollout solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Ansible documentation](https://docs.ansible.com/)
`,html:`<h3 id="theory-limits-serial-rollout">Limits &amp; serial rollout</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand limits &amp; serial rollout as part of Ansible: operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Roll out to verified target groups with bounded concurrency and evidence of result, rather than treating all hosts as interchangeable.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Limits &amp; serial rollout</li>
<li>Failure recovery</li>
<li>Configuration capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Prepare a lab rollout plan with --limit, validation, a small first batch and a rollback procedure.</p>
<p>For this topic, focus your notes on <strong>Limits &amp; serial rollout</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for limits &amp; serial rollout. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does limits &amp; serial rollout solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.ansible.com/" target="_blank" rel="noopener noreferrer">Ansible documentation</a></p>
`,headings:[{id:"theory-limits-serial-rollout",label:"Limits & serial rollout",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c13_m4_l1",sourceHash:"f3551bb1294e9d1a638700405a00c628b5a2accecce37914778dff3800370a63"},"m04/p2/s1":{markdown:`# Failure recovery

## Learning goal
Understand failure recovery as part of Ansible: operations.

## Core concepts
Roll out to verified target groups with bounded concurrency and evidence of result, rather than treating all hosts as interchangeable.

## Topics in this module
- Limits & serial rollout
- Failure recovery
- Configuration capstone

## Guided practice
Prepare a lab rollout plan with --limit, validation, a small first batch and a rollback procedure.

For this topic, focus your notes on **Failure recovery**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for failure recovery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does failure recovery solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Ansible documentation](https://docs.ansible.com/)
`,html:`<h3 id="theory-failure-recovery">Failure recovery</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand failure recovery as part of Ansible: operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Roll out to verified target groups with bounded concurrency and evidence of result, rather than treating all hosts as interchangeable.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Limits &amp; serial rollout</li>
<li>Failure recovery</li>
<li>Configuration capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Prepare a lab rollout plan with --limit, validation, a small first batch and a rollback procedure.</p>
<p>For this topic, focus your notes on <strong>Failure recovery</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for failure recovery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does failure recovery solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.ansible.com/" target="_blank" rel="noopener noreferrer">Ansible documentation</a></p>
`,headings:[{id:"theory-failure-recovery",label:"Failure recovery",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c13_m4_l2",sourceHash:"9f2e9f0fcfada8105744bdaaa7d7953ae580b2d4e3407729bcf41e4707455b2c"},"m04/p3/s1":{markdown:`# Configuration capstone

## Learning goal
Understand configuration capstone as part of Ansible: operations.

## Core concepts
Roll out to verified target groups with bounded concurrency and evidence of result, rather than treating all hosts as interchangeable.

## Topics in this module
- Limits & serial rollout
- Failure recovery
- Configuration capstone

## Guided practice
Prepare a lab rollout plan with --limit, validation, a small first batch and a rollback procedure.

For this topic, focus your notes on **Configuration capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for configuration capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does configuration capstone solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Ansible documentation](https://docs.ansible.com/)
`,html:`<h3 id="theory-configuration-capstone">Configuration capstone</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand configuration capstone as part of Ansible: operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Roll out to verified target groups with bounded concurrency and evidence of result, rather than treating all hosts as interchangeable.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Limits &amp; serial rollout</li>
<li>Failure recovery</li>
<li>Configuration capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Prepare a lab rollout plan with --limit, validation, a small first batch and a rollback procedure.</p>
<p>For this topic, focus your notes on <strong>Configuration capstone</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for configuration capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does configuration capstone solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.ansible.com/" target="_blank" rel="noopener noreferrer">Ansible documentation</a></p>
`,headings:[{id:"theory-configuration-capstone",label:"Configuration capstone",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c13_m4_l3",sourceHash:"fe7869a38d8b8a507462d84bab069b20b2f71cfd181270f60cc2eda5a95674cd"}},n=[{route:"m01/p1/s1",title:"Inventory & connection",body:"# Inventory & connection ## Learning goal Understand inventory & connection as part of Ansible: ansible foundations. ## Core concepts Ansible applies tasks to selected inventory hosts. Confirm target scope and connection identity before making changes. ## Topics in this module - Inventory & connection - Modules & facts - Playbooks & tasks ## Guided practice Create a lab-only inventory and inspect how a play selects its hosts. For this topic, focus your notes on **Inventory & connection**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for inventory & connection. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does inventory & connection solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Ansible documentation](https://docs.ansible.com/)"},{route:"m01/p2/s1",title:"Modules & facts",body:"# Modules & facts ## Learning goal Understand modules & facts as part of Ansible: ansible foundations. ## Core concepts Ansible applies tasks to selected inventory hosts. Confirm target scope and connection identity before making changes. ## Topics in this module - Inventory & connection - Modules & facts - Playbooks & tasks ## Guided practice Create a lab-only inventory and inspect how a play selects its hosts. For this topic, focus your notes on **Modules & facts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for modules & facts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does modules & facts solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Ansible documentation](https://docs.ansible.com/)"},{route:"m01/p3/s1",title:"Playbooks & tasks",body:"# Playbooks & tasks ## Learning goal Understand playbooks & tasks as part of Ansible: ansible foundations. ## Core concepts Ansible applies tasks to selected inventory hosts. Confirm target scope and connection identity before making changes. ## Topics in this module - Inventory & connection - Modules & facts - Playbooks & tasks ## Guided practice Create a lab-only inventory and inspect how a play selects its hosts. For this topic, focus your notes on **Playbooks & tasks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for playbooks & tasks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does playbooks & tasks solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Ansible documentation](https://docs.ansible.com/)"},{route:"m02/p1/s1",title:"Variables & precedence",body:"# Variables & precedence ## Learning goal Understand variables & precedence as part of Ansible: configuration patterns. ## Core concepts Use modules and templates to describe intended state; handlers react to notified changes rather than restarting services unconditionally. ## Topics in this module - Variables & precedence - Templates & files - Handlers & notifications ## Guided practice Draft a config template and a notified handler for a disposable sample service. For this topic, focus your notes on **Variables & precedence**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for variables & precedence. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does variables & precedence solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Ansible documentation](https://docs.ansible.com/)"},{route:"m02/p2/s1",title:"Templates & files",body:"# Templates & files ## Learning goal Understand templates & files as part of Ansible: configuration patterns. ## Core concepts Use modules and templates to describe intended state; handlers react to notified changes rather than restarting services unconditionally. ## Topics in this module - Variables & precedence - Templates & files - Handlers & notifications ## Guided practice Draft a config template and a notified handler for a disposable sample service. For this topic, focus your notes on **Templates & files**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for templates & files. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does templates & files solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Ansible documentation](https://docs.ansible.com/)"},{route:"m02/p3/s1",title:"Handlers & notifications",body:"# Handlers & notifications ## Learning goal Understand handlers & notifications as part of Ansible: configuration patterns. ## Core concepts Use modules and templates to describe intended state; handlers react to notified changes rather than restarting services unconditionally. ## Topics in this module - Variables & precedence - Templates & files - Handlers & notifications ## Guided practice Draft a config template and a notified handler for a disposable sample service. For this topic, focus your notes on **Handlers & notifications**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for handlers & notifications. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does handlers & notifications solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Ansible documentation](https://docs.ansible.com/)"},{route:"m03/p1/s1",title:"Roles & collections",body:"# Roles & collections ## Learning goal Understand roles & collections as part of Ansible: reusable automation. ## Core concepts Repeatable plays should avoid unnecessary changes. Check mode coverage depends on modules and does not prove every live action is safe. ## Topics in this module - Roles & collections - Idempotence & checks - Vault & secret boundaries ## Guided practice Explain a role layout and test the expected second-run behavior against a lab fixture. For this topic, focus your notes on **Roles & collections**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for roles & collections. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does roles & collections solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Ansible documentation](https://docs.ansible.com/)"},{route:"m03/p2/s1",title:"Idempotence & checks",body:"# Idempotence & checks ## Learning goal Understand idempotence & checks as part of Ansible: reusable automation. ## Core concepts Repeatable plays should avoid unnecessary changes. Check mode coverage depends on modules and does not prove every live action is safe. ## Topics in this module - Roles & collections - Idempotence & checks - Vault & secret boundaries ## Guided practice Explain a role layout and test the expected second-run behavior against a lab fixture. For this topic, focus your notes on **Idempotence & checks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for idempotence & checks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does idempotence & checks solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Ansible documentation](https://docs.ansible.com/)"},{route:"m03/p3/s1",title:"Vault & secret boundaries",body:"# Vault & secret boundaries ## Learning goal Understand vault & secret boundaries as part of Ansible: reusable automation. ## Core concepts Repeatable plays should avoid unnecessary changes. Check mode coverage depends on modules and does not prove every live action is safe. ## Topics in this module - Roles & collections - Idempotence & checks - Vault & secret boundaries ## Guided practice Explain a role layout and test the expected second-run behavior against a lab fixture. For this topic, focus your notes on **Vault & secret boundaries**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for vault & secret boundaries. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does vault & secret boundaries solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Ansible documentation](https://docs.ansible.com/)"},{route:"m04/p1/s1",title:"Limits & serial rollout",body:"# Limits & serial rollout ## Learning goal Understand limits & serial rollout as part of Ansible: operations. ## Core concepts Roll out to verified target groups with bounded concurrency and evidence of result, rather than treating all hosts as interchangeable. ## Topics in this module - Limits & serial rollout - Failure recovery - Configuration capstone ## Guided practice Prepare a lab rollout plan with --limit, validation, a small first batch and a rollback procedure. For this topic, focus your notes on **Limits & serial rollout**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for limits & serial rollout. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does limits & serial rollout solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Ansible documentation](https://docs.ansible.com/)"},{route:"m04/p2/s1",title:"Failure recovery",body:"# Failure recovery ## Learning goal Understand failure recovery as part of Ansible: operations. ## Core concepts Roll out to verified target groups with bounded concurrency and evidence of result, rather than treating all hosts as interchangeable. ## Topics in this module - Limits & serial rollout - Failure recovery - Configuration capstone ## Guided practice Prepare a lab rollout plan with --limit, validation, a small first batch and a rollback procedure. For this topic, focus your notes on **Failure recovery**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for failure recovery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does failure recovery solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Ansible documentation](https://docs.ansible.com/)"},{route:"m04/p3/s1",title:"Configuration capstone",body:"# Configuration capstone ## Learning goal Understand configuration capstone as part of Ansible: operations. ## Core concepts Roll out to verified target groups with bounded concurrency and evidence of result, rather than treating all hosts as interchangeable. ## Topics in this module - Limits & serial rollout - Failure recovery - Configuration capstone ## Guided practice Prepare a lab rollout plan with --limit, validation, a small first batch and a rollback procedure. For this topic, focus your notes on **Configuration capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for configuration capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does configuration capstone solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Ansible documentation](https://docs.ansible.com/)"}],i={modules:e,pages:o,search:n};export{i as default,e as modules,o as pages,n as search};
