const e=[{id:"m01",number:1,title:"Bash essentials",parts:[{id:"p1",title:"Arguments & quoting",topics:[{route:"m01/p1/s1",title:"Arguments & quoting",words:198,minutes:2}]},{id:"p2",title:"Variables & expansion",topics:[{route:"m01/p2/s1",title:"Variables & expansion",words:198,minutes:2}]},{id:"p3",title:"Exit status & pipelines",topics:[{route:"m01/p3/s1",title:"Exit status & pipelines",words:203,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Program structure",parts:[{id:"p1",title:"Conditions & case",topics:[{route:"m02/p1/s1",title:"Conditions & case",words:200,minutes:2}]},{id:"p2",title:"Functions & scope",topics:[{route:"m02/p2/s1",title:"Functions & scope",words:200,minutes:2}]},{id:"p3",title:"Loops & input",topics:[{route:"m02/p3/s1",title:"Loops & input",words:200,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Defensive automation",parts:[{id:"p1",title:"Validation & failure paths",topics:[{route:"m03/p1/s1",title:"Validation & failure paths",words:208,minutes:2}]},{id:"p2",title:"Temporary files & traps",topics:[{route:"m03/p2/s1",title:"Temporary files & traps",words:208,minutes:2}]},{id:"p3",title:"Locks & idempotence",topics:[{route:"m03/p3/s1",title:"Locks & idempotence",words:203,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Operations scripts",parts:[{id:"p1",title:"Health report",topics:[{route:"m04/p1/s1",title:"Health report",words:189,minutes:2}]},{id:"p2",title:"Backup verification",topics:[{route:"m04/p2/s1",title:"Backup verification",words:189,minutes:2}]},{id:"p3",title:"Scheduling & diagnostics",topics:[{route:"m04/p3/s1",title:"Scheduling & diagnostics",words:194,minutes:2}]}],topics:3,minutes:4}],i={"m01/p1/s1":{markdown:`# Arguments & quoting

## Learning goal
Understand arguments & quoting as part of Shell Scripting: bash essentials.

## Core concepts
Quoted expansions preserve argument boundaries. Exit status is a program contract; errexit is not a replacement for deliberate error handling.

## Topics in this module
- Arguments & quoting
- Variables & expansion
- Exit status & pipelines

## Guided practice
Write a script that prints each supplied argument without splitting names containing spaces.

For this topic, focus your notes on **Arguments & quoting**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for arguments & quoting. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does arguments & quoting solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)
`,html:`<h3 id="theory-arguments-quoting">Arguments &amp; quoting</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand arguments &amp; quoting as part of Shell Scripting: bash essentials.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Quoted expansions preserve argument boundaries. Exit status is a program contract; errexit is not a replacement for deliberate error handling.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Arguments &amp; quoting</li>
<li>Variables &amp; expansion</li>
<li>Exit status &amp; pipelines</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a script that prints each supplied argument without splitting names containing spaces.</p>
<p>For this topic, focus your notes on <strong>Arguments &amp; quoting</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for arguments &amp; quoting. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does arguments &amp; quoting solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener noreferrer">Shell Scripting documentation</a></p>
`,headings:[{id:"theory-arguments-quoting",label:"Arguments & quoting",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c4_m1_l1",sourceHash:"91ee5db46d9a387a4c26627b64406f8e1f2cab834148231a67db4fbd753c2119"},"m01/p2/s1":{markdown:`# Variables & expansion

## Learning goal
Understand variables & expansion as part of Shell Scripting: bash essentials.

## Core concepts
Quoted expansions preserve argument boundaries. Exit status is a program contract; errexit is not a replacement for deliberate error handling.

## Topics in this module
- Arguments & quoting
- Variables & expansion
- Exit status & pipelines

## Guided practice
Write a script that prints each supplied argument without splitting names containing spaces.

For this topic, focus your notes on **Variables & expansion**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for variables & expansion. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does variables & expansion solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)
`,html:`<h3 id="theory-variables-expansion">Variables &amp; expansion</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand variables &amp; expansion as part of Shell Scripting: bash essentials.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Quoted expansions preserve argument boundaries. Exit status is a program contract; errexit is not a replacement for deliberate error handling.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Arguments &amp; quoting</li>
<li>Variables &amp; expansion</li>
<li>Exit status &amp; pipelines</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a script that prints each supplied argument without splitting names containing spaces.</p>
<p>For this topic, focus your notes on <strong>Variables &amp; expansion</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for variables &amp; expansion. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does variables &amp; expansion solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener noreferrer">Shell Scripting documentation</a></p>
`,headings:[{id:"theory-variables-expansion",label:"Variables & expansion",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c4_m1_l2",sourceHash:"a83e189bae1882d60bd5a1f6621890a630c58bc83ebd853398259ff2382030a5"},"m01/p3/s1":{markdown:`# Exit status & pipelines

## Learning goal
Understand exit status & pipelines as part of Shell Scripting: bash essentials.

## Core concepts
Quoted expansions preserve argument boundaries. Exit status is a program contract; errexit is not a replacement for deliberate error handling.

## Topics in this module
- Arguments & quoting
- Variables & expansion
- Exit status & pipelines

## Guided practice
Write a script that prints each supplied argument without splitting names containing spaces.

For this topic, focus your notes on **Exit status & pipelines**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for exit status & pipelines. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does exit status & pipelines solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)
`,html:`<h3 id="theory-exit-status-pipelines">Exit status &amp; pipelines</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand exit status &amp; pipelines as part of Shell Scripting: bash essentials.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Quoted expansions preserve argument boundaries. Exit status is a program contract; errexit is not a replacement for deliberate error handling.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Arguments &amp; quoting</li>
<li>Variables &amp; expansion</li>
<li>Exit status &amp; pipelines</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a script that prints each supplied argument without splitting names containing spaces.</p>
<p>For this topic, focus your notes on <strong>Exit status &amp; pipelines</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for exit status &amp; pipelines. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does exit status &amp; pipelines solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener noreferrer">Shell Scripting documentation</a></p>
`,headings:[{id:"theory-exit-status-pipelines",label:"Exit status & pipelines",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c4_m1_l3",sourceHash:"6389cb17bc4bb1b9408d61763576f2a4b7cafae63f27727ea15ca9c849b02af4"},"m02/p1/s1":{markdown:`# Conditions & case

## Learning goal
Understand conditions & case as part of Shell Scripting: program structure.

## Core concepts
Functions have their own positional parameters. Read input without executing it as code; bound retry loops.

## Topics in this module
- Conditions & case
- Functions & scope
- Loops & input

## Guided practice
Read a fixture line by line with IFS= read -r and count records, including a final line without a newline.

For this topic, focus your notes on **Conditions & case**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for conditions & case. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does conditions & case solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)
`,html:`<h3 id="theory-conditions-case">Conditions &amp; case</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand conditions &amp; case as part of Shell Scripting: program structure.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Functions have their own positional parameters. Read input without executing it as code; bound retry loops.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Conditions &amp; case</li>
<li>Functions &amp; scope</li>
<li>Loops &amp; input</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Read a fixture line by line with IFS= read -r and count records, including a final line without a newline.</p>
<p>For this topic, focus your notes on <strong>Conditions &amp; case</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for conditions &amp; case. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does conditions &amp; case solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener noreferrer">Shell Scripting documentation</a></p>
`,headings:[{id:"theory-conditions-case",label:"Conditions & case",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c4_m2_l1",sourceHash:"5a7572bac7912728fc5b55d10194cb669d3bdba0845e288c14792e374de41eec"},"m02/p2/s1":{markdown:`# Functions & scope

## Learning goal
Understand functions & scope as part of Shell Scripting: program structure.

## Core concepts
Functions have their own positional parameters. Read input without executing it as code; bound retry loops.

## Topics in this module
- Conditions & case
- Functions & scope
- Loops & input

## Guided practice
Read a fixture line by line with IFS= read -r and count records, including a final line without a newline.

For this topic, focus your notes on **Functions & scope**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for functions & scope. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does functions & scope solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)
`,html:`<h3 id="theory-functions-scope">Functions &amp; scope</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand functions &amp; scope as part of Shell Scripting: program structure.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Functions have their own positional parameters. Read input without executing it as code; bound retry loops.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Conditions &amp; case</li>
<li>Functions &amp; scope</li>
<li>Loops &amp; input</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Read a fixture line by line with IFS= read -r and count records, including a final line without a newline.</p>
<p>For this topic, focus your notes on <strong>Functions &amp; scope</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for functions &amp; scope. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does functions &amp; scope solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener noreferrer">Shell Scripting documentation</a></p>
`,headings:[{id:"theory-functions-scope",label:"Functions & scope",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c4_m2_l2",sourceHash:"810b92f1d294000c4ed24ab229b73aa8100c523f116603cb90f443e48596e802"},"m02/p3/s1":{markdown:`# Loops & input

## Learning goal
Understand loops & input as part of Shell Scripting: program structure.

## Core concepts
Functions have their own positional parameters. Read input without executing it as code; bound retry loops.

## Topics in this module
- Conditions & case
- Functions & scope
- Loops & input

## Guided practice
Read a fixture line by line with IFS= read -r and count records, including a final line without a newline.

For this topic, focus your notes on **Loops & input**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for loops & input. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does loops & input solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)
`,html:`<h3 id="theory-loops-input">Loops &amp; input</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand loops &amp; input as part of Shell Scripting: program structure.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Functions have their own positional parameters. Read input without executing it as code; bound retry loops.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Conditions &amp; case</li>
<li>Functions &amp; scope</li>
<li>Loops &amp; input</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Read a fixture line by line with IFS= read -r and count records, including a final line without a newline.</p>
<p>For this topic, focus your notes on <strong>Loops &amp; input</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for loops &amp; input. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does loops &amp; input solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener noreferrer">Shell Scripting documentation</a></p>
`,headings:[{id:"theory-loops-input",label:"Loops & input",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c4_m2_l3",sourceHash:"fe8cdf307ed14a3d91c4628ef8716167ed5ca7064e251f818bd3d0477526a0ec"},"m03/p1/s1":{markdown:`# Validation & failure paths

## Learning goal
Understand validation & failure paths as part of Shell Scripting: defensive automation.

## Core concepts
Automation needs controlled inputs, scoped cleanup and a policy for overlapping runs. Traps cannot run after every form of termination.

## Topics in this module
- Validation & failure paths
- Temporary files & traps
- Locks & idempotence

## Guided practice
Design a report generator with a private output directory and tests for missing arguments and repeat execution.

For this topic, focus your notes on **Validation & failure paths**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for validation & failure paths. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does validation & failure paths solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)
`,html:`<h3 id="theory-validation-failure-paths">Validation &amp; failure paths</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand validation &amp; failure paths as part of Shell Scripting: defensive automation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Automation needs controlled inputs, scoped cleanup and a policy for overlapping runs. Traps cannot run after every form of termination.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Validation &amp; failure paths</li>
<li>Temporary files &amp; traps</li>
<li>Locks &amp; idempotence</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a report generator with a private output directory and tests for missing arguments and repeat execution.</p>
<p>For this topic, focus your notes on <strong>Validation &amp; failure paths</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for validation &amp; failure paths. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does validation &amp; failure paths solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener noreferrer">Shell Scripting documentation</a></p>
`,headings:[{id:"theory-validation-failure-paths",label:"Validation & failure paths",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c4_m3_l1",sourceHash:"291985c453e56a11d22adc8fe19e0568f91731d45c3b7f9959388b87895f580c"},"m03/p2/s1":{markdown:`# Temporary files & traps

## Learning goal
Understand temporary files & traps as part of Shell Scripting: defensive automation.

## Core concepts
Automation needs controlled inputs, scoped cleanup and a policy for overlapping runs. Traps cannot run after every form of termination.

## Topics in this module
- Validation & failure paths
- Temporary files & traps
- Locks & idempotence

## Guided practice
Design a report generator with a private output directory and tests for missing arguments and repeat execution.

For this topic, focus your notes on **Temporary files & traps**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for temporary files & traps. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does temporary files & traps solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)
`,html:`<h3 id="theory-temporary-files-traps">Temporary files &amp; traps</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand temporary files &amp; traps as part of Shell Scripting: defensive automation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Automation needs controlled inputs, scoped cleanup and a policy for overlapping runs. Traps cannot run after every form of termination.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Validation &amp; failure paths</li>
<li>Temporary files &amp; traps</li>
<li>Locks &amp; idempotence</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a report generator with a private output directory and tests for missing arguments and repeat execution.</p>
<p>For this topic, focus your notes on <strong>Temporary files &amp; traps</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for temporary files &amp; traps. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does temporary files &amp; traps solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener noreferrer">Shell Scripting documentation</a></p>
`,headings:[{id:"theory-temporary-files-traps",label:"Temporary files & traps",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c4_m3_l2",sourceHash:"7054b9ce5cc965b6f6d06545c782c5f801b38582beaf71eeca1e4d87dedcc5f1"},"m03/p3/s1":{markdown:`# Locks & idempotence

## Learning goal
Understand locks & idempotence as part of Shell Scripting: defensive automation.

## Core concepts
Automation needs controlled inputs, scoped cleanup and a policy for overlapping runs. Traps cannot run after every form of termination.

## Topics in this module
- Validation & failure paths
- Temporary files & traps
- Locks & idempotence

## Guided practice
Design a report generator with a private output directory and tests for missing arguments and repeat execution.

For this topic, focus your notes on **Locks & idempotence**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for locks & idempotence. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does locks & idempotence solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)
`,html:`<h3 id="theory-locks-idempotence">Locks &amp; idempotence</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand locks &amp; idempotence as part of Shell Scripting: defensive automation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Automation needs controlled inputs, scoped cleanup and a policy for overlapping runs. Traps cannot run after every form of termination.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Validation &amp; failure paths</li>
<li>Temporary files &amp; traps</li>
<li>Locks &amp; idempotence</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a report generator with a private output directory and tests for missing arguments and repeat execution.</p>
<p>For this topic, focus your notes on <strong>Locks &amp; idempotence</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for locks &amp; idempotence. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does locks &amp; idempotence solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener noreferrer">Shell Scripting documentation</a></p>
`,headings:[{id:"theory-locks-idempotence",label:"Locks & idempotence",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c4_m3_l3",sourceHash:"7a46a80c00a87fdf89d178c8ddaa56fa3bcd29c168b2800f0e01cd43117f6c7a"},"m04/p1/s1":{markdown:`# Health report

## Learning goal
Understand health report as part of Shell Scripting: operations scripts.

## Core concepts
A successful command is not proof of a healthy service or restorable backup. Record checks and relevant exit status.

## Topics in this module
- Health report
- Backup verification
- Scheduling & diagnostics

## Guided practice
Build a read-only system report and document its environment, output and scheduler requirements.

For this topic, focus your notes on **Health report**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for health report. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does health report solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)
`,html:`<h3 id="theory-health-report">Health report</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand health report as part of Shell Scripting: operations scripts.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A successful command is not proof of a healthy service or restorable backup. Record checks and relevant exit status.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Health report</li>
<li>Backup verification</li>
<li>Scheduling &amp; diagnostics</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Build a read-only system report and document its environment, output and scheduler requirements.</p>
<p>For this topic, focus your notes on <strong>Health report</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for health report. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does health report solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener noreferrer">Shell Scripting documentation</a></p>
`,headings:[{id:"theory-health-report",label:"Health report",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c4_m4_l1",sourceHash:"cbe7a67274bd6e58b994b07e53ef05cb99fe2f89f6ba5b2a01ed02aa49358ef2"},"m04/p2/s1":{markdown:`# Backup verification

## Learning goal
Understand backup verification as part of Shell Scripting: operations scripts.

## Core concepts
A successful command is not proof of a healthy service or restorable backup. Record checks and relevant exit status.

## Topics in this module
- Health report
- Backup verification
- Scheduling & diagnostics

## Guided practice
Build a read-only system report and document its environment, output and scheduler requirements.

For this topic, focus your notes on **Backup verification**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for backup verification. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does backup verification solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)
`,html:`<h3 id="theory-backup-verification">Backup verification</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand backup verification as part of Shell Scripting: operations scripts.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A successful command is not proof of a healthy service or restorable backup. Record checks and relevant exit status.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Health report</li>
<li>Backup verification</li>
<li>Scheduling &amp; diagnostics</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Build a read-only system report and document its environment, output and scheduler requirements.</p>
<p>For this topic, focus your notes on <strong>Backup verification</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for backup verification. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does backup verification solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener noreferrer">Shell Scripting documentation</a></p>
`,headings:[{id:"theory-backup-verification",label:"Backup verification",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c4_m4_l2",sourceHash:"92268cfac73ae4a74033d5dbeac7ef91c97576b8003c645eb63b5562e4495b31"},"m04/p3/s1":{markdown:`# Scheduling & diagnostics

## Learning goal
Understand scheduling & diagnostics as part of Shell Scripting: operations scripts.

## Core concepts
A successful command is not proof of a healthy service or restorable backup. Record checks and relevant exit status.

## Topics in this module
- Health report
- Backup verification
- Scheduling & diagnostics

## Guided practice
Build a read-only system report and document its environment, output and scheduler requirements.

For this topic, focus your notes on **Scheduling & diagnostics**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for scheduling & diagnostics. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does scheduling & diagnostics solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)
`,html:`<h3 id="theory-scheduling-diagnostics">Scheduling &amp; diagnostics</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand scheduling &amp; diagnostics as part of Shell Scripting: operations scripts.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A successful command is not proof of a healthy service or restorable backup. Record checks and relevant exit status.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Health report</li>
<li>Backup verification</li>
<li>Scheduling &amp; diagnostics</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Build a read-only system report and document its environment, output and scheduler requirements.</p>
<p>For this topic, focus your notes on <strong>Scheduling &amp; diagnostics</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for scheduling &amp; diagnostics. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does scheduling &amp; diagnostics solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener noreferrer">Shell Scripting documentation</a></p>
`,headings:[{id:"theory-scheduling-diagnostics",label:"Scheduling & diagnostics",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c4_m4_l3",sourceHash:"93afd0cf13e8a0c414812be1a2c0c029cb6102990235bc83fbfe21f562f4323c"}},n=[{route:"m01/p1/s1",title:"Arguments & quoting",body:"# Arguments & quoting ## Learning goal Understand arguments & quoting as part of Shell Scripting: bash essentials. ## Core concepts Quoted expansions preserve argument boundaries. Exit status is a program contract; errexit is not a replacement for deliberate error handling. ## Topics in this module - Arguments & quoting - Variables & expansion - Exit status & pipelines ## Guided practice Write a script that prints each supplied argument without splitting names containing spaces. For this topic, focus your notes on **Arguments & quoting**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for arguments & quoting. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does arguments & quoting solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)"},{route:"m01/p2/s1",title:"Variables & expansion",body:"# Variables & expansion ## Learning goal Understand variables & expansion as part of Shell Scripting: bash essentials. ## Core concepts Quoted expansions preserve argument boundaries. Exit status is a program contract; errexit is not a replacement for deliberate error handling. ## Topics in this module - Arguments & quoting - Variables & expansion - Exit status & pipelines ## Guided practice Write a script that prints each supplied argument without splitting names containing spaces. For this topic, focus your notes on **Variables & expansion**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for variables & expansion. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does variables & expansion solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)"},{route:"m01/p3/s1",title:"Exit status & pipelines",body:"# Exit status & pipelines ## Learning goal Understand exit status & pipelines as part of Shell Scripting: bash essentials. ## Core concepts Quoted expansions preserve argument boundaries. Exit status is a program contract; errexit is not a replacement for deliberate error handling. ## Topics in this module - Arguments & quoting - Variables & expansion - Exit status & pipelines ## Guided practice Write a script that prints each supplied argument without splitting names containing spaces. For this topic, focus your notes on **Exit status & pipelines**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for exit status & pipelines. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does exit status & pipelines solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)"},{route:"m02/p1/s1",title:"Conditions & case",body:"# Conditions & case ## Learning goal Understand conditions & case as part of Shell Scripting: program structure. ## Core concepts Functions have their own positional parameters. Read input without executing it as code; bound retry loops. ## Topics in this module - Conditions & case - Functions & scope - Loops & input ## Guided practice Read a fixture line by line with IFS= read -r and count records, including a final line without a newline. For this topic, focus your notes on **Conditions & case**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for conditions & case. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does conditions & case solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)"},{route:"m02/p2/s1",title:"Functions & scope",body:"# Functions & scope ## Learning goal Understand functions & scope as part of Shell Scripting: program structure. ## Core concepts Functions have their own positional parameters. Read input without executing it as code; bound retry loops. ## Topics in this module - Conditions & case - Functions & scope - Loops & input ## Guided practice Read a fixture line by line with IFS= read -r and count records, including a final line without a newline. For this topic, focus your notes on **Functions & scope**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for functions & scope. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does functions & scope solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)"},{route:"m02/p3/s1",title:"Loops & input",body:"# Loops & input ## Learning goal Understand loops & input as part of Shell Scripting: program structure. ## Core concepts Functions have their own positional parameters. Read input without executing it as code; bound retry loops. ## Topics in this module - Conditions & case - Functions & scope - Loops & input ## Guided practice Read a fixture line by line with IFS= read -r and count records, including a final line without a newline. For this topic, focus your notes on **Loops & input**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for loops & input. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does loops & input solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)"},{route:"m03/p1/s1",title:"Validation & failure paths",body:"# Validation & failure paths ## Learning goal Understand validation & failure paths as part of Shell Scripting: defensive automation. ## Core concepts Automation needs controlled inputs, scoped cleanup and a policy for overlapping runs. Traps cannot run after every form of termination. ## Topics in this module - Validation & failure paths - Temporary files & traps - Locks & idempotence ## Guided practice Design a report generator with a private output directory and tests for missing arguments and repeat execution. For this topic, focus your notes on **Validation & failure paths**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for validation & failure paths. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does validation & failure paths solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)"},{route:"m03/p2/s1",title:"Temporary files & traps",body:"# Temporary files & traps ## Learning goal Understand temporary files & traps as part of Shell Scripting: defensive automation. ## Core concepts Automation needs controlled inputs, scoped cleanup and a policy for overlapping runs. Traps cannot run after every form of termination. ## Topics in this module - Validation & failure paths - Temporary files & traps - Locks & idempotence ## Guided practice Design a report generator with a private output directory and tests for missing arguments and repeat execution. For this topic, focus your notes on **Temporary files & traps**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for temporary files & traps. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does temporary files & traps solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)"},{route:"m03/p3/s1",title:"Locks & idempotence",body:"# Locks & idempotence ## Learning goal Understand locks & idempotence as part of Shell Scripting: defensive automation. ## Core concepts Automation needs controlled inputs, scoped cleanup and a policy for overlapping runs. Traps cannot run after every form of termination. ## Topics in this module - Validation & failure paths - Temporary files & traps - Locks & idempotence ## Guided practice Design a report generator with a private output directory and tests for missing arguments and repeat execution. For this topic, focus your notes on **Locks & idempotence**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for locks & idempotence. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does locks & idempotence solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)"},{route:"m04/p1/s1",title:"Health report",body:"# Health report ## Learning goal Understand health report as part of Shell Scripting: operations scripts. ## Core concepts A successful command is not proof of a healthy service or restorable backup. Record checks and relevant exit status. ## Topics in this module - Health report - Backup verification - Scheduling & diagnostics ## Guided practice Build a read-only system report and document its environment, output and scheduler requirements. For this topic, focus your notes on **Health report**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for health report. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does health report solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)"},{route:"m04/p2/s1",title:"Backup verification",body:"# Backup verification ## Learning goal Understand backup verification as part of Shell Scripting: operations scripts. ## Core concepts A successful command is not proof of a healthy service or restorable backup. Record checks and relevant exit status. ## Topics in this module - Health report - Backup verification - Scheduling & diagnostics ## Guided practice Build a read-only system report and document its environment, output and scheduler requirements. For this topic, focus your notes on **Backup verification**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for backup verification. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does backup verification solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)"},{route:"m04/p3/s1",title:"Scheduling & diagnostics",body:"# Scheduling & diagnostics ## Learning goal Understand scheduling & diagnostics as part of Shell Scripting: operations scripts. ## Core concepts A successful command is not proof of a healthy service or restorable backup. Record checks and relevant exit status. ## Topics in this module - Health report - Backup verification - Scheduling & diagnostics ## Guided practice Build a read-only system report and document its environment, output and scheduler requirements. For this topic, focus your notes on **Scheduling & diagnostics**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for scheduling & diagnostics. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does scheduling & diagnostics solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)"}],o={modules:e,pages:i,search:n};export{o as default,e as modules,i as pages,n as search};
