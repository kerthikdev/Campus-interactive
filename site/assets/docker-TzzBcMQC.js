const e=[{id:"m01",number:1,title:"Container foundations",parts:[{id:"p1",title:"Images versus containers",topics:[{route:"m01/p1/s1",title:"Images versus containers",words:191,minutes:2}]},{id:"p2",title:"Runtime lifecycle",topics:[{route:"m01/p2/s1",title:"Runtime lifecycle",words:186,minutes:2}]},{id:"p3",title:"Ports & logs",topics:[{route:"m01/p3/s1",title:"Ports & logs",words:191,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Building images",parts:[{id:"p1",title:"Dockerfile layers",topics:[{route:"m02/p1/s1",title:"Dockerfile layers",words:187,minutes:2}]},{id:"p2",title:"Build context & ignores",topics:[{route:"m02/p2/s1",title:"Build context & ignores",words:197,minutes:2}]},{id:"p3",title:"Multi-stage builds",topics:[{route:"m02/p3/s1",title:"Multi-stage builds",words:187,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Data & isolation",parts:[{id:"p1",title:"Volumes & bind mounts",topics:[{route:"m03/p1/s1",title:"Volumes & bind mounts",words:198,minutes:2}]},{id:"p2",title:"Container networks",topics:[{route:"m03/p2/s1",title:"Container networks",words:188,minutes:2}]},{id:"p3",title:"Users & resource limits",topics:[{route:"m03/p3/s1",title:"Users & resource limits",words:198,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Container operations",parts:[{id:"p1",title:"Image tags & digests",topics:[{route:"m04/p1/s1",title:"Image tags & digests",words:200,minutes:2}]},{id:"p2",title:"Health & debugging",topics:[{route:"m04/p2/s1",title:"Health & debugging",words:195,minutes:2}]},{id:"p3",title:"Containerization capstone",topics:[{route:"m04/p3/s1",title:"Containerization capstone",words:190,minutes:2}]}],topics:3,minutes:4}],o={"m01/p1/s1":{markdown:`# Images versus containers

## Learning goal
Understand images versus containers as part of Docker: container foundations.

## Core concepts
Images define packaged application content; containers are runtime instances with their own lifecycle.

## Topics in this module
- Images versus containers
- Runtime lifecycle
- Ports & logs

## Guided practice
Use a disposable local container to inspect lifecycle, published port and logs, following the official getting-started lab.

For this topic, focus your notes on **Images versus containers**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for images versus containers. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does images versus containers solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker documentation](https://docs.docker.com/get-started/)
`,html:`<h3 id="theory-images-versus-containers">Images versus containers</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand images versus containers as part of Docker: container foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Images define packaged application content; containers are runtime instances with their own lifecycle.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Images versus containers</li>
<li>Runtime lifecycle</li>
<li>Ports &amp; logs</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Use a disposable local container to inspect lifecycle, published port and logs, following the official getting-started lab.</p>
<p>For this topic, focus your notes on <strong>Images versus containers</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for images versus containers. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does images versus containers solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Docker documentation</a></p>
`,headings:[{id:"theory-images-versus-containers",label:"Images versus containers",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c7_m1_l1",sourceHash:"2cf0d7210921b4e2035537a103019aa262d396ea6ffd2fcd0a43bda9f9ee30bf"},"m01/p2/s1":{markdown:`# Runtime lifecycle

## Learning goal
Understand runtime lifecycle as part of Docker: container foundations.

## Core concepts
Images define packaged application content; containers are runtime instances with their own lifecycle.

## Topics in this module
- Images versus containers
- Runtime lifecycle
- Ports & logs

## Guided practice
Use a disposable local container to inspect lifecycle, published port and logs, following the official getting-started lab.

For this topic, focus your notes on **Runtime lifecycle**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for runtime lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does runtime lifecycle solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker documentation](https://docs.docker.com/get-started/)
`,html:`<h3 id="theory-runtime-lifecycle">Runtime lifecycle</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand runtime lifecycle as part of Docker: container foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Images define packaged application content; containers are runtime instances with their own lifecycle.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Images versus containers</li>
<li>Runtime lifecycle</li>
<li>Ports &amp; logs</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Use a disposable local container to inspect lifecycle, published port and logs, following the official getting-started lab.</p>
<p>For this topic, focus your notes on <strong>Runtime lifecycle</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for runtime lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does runtime lifecycle solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Docker documentation</a></p>
`,headings:[{id:"theory-runtime-lifecycle",label:"Runtime lifecycle",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c7_m1_l2",sourceHash:"bb5ed5ee8a2b7ce6da6d2bd69b25e514cef4774ddab0c02a5a04a8c03ac83d97"},"m01/p3/s1":{markdown:`# Ports & logs

## Learning goal
Understand ports & logs as part of Docker: container foundations.

## Core concepts
Images define packaged application content; containers are runtime instances with their own lifecycle.

## Topics in this module
- Images versus containers
- Runtime lifecycle
- Ports & logs

## Guided practice
Use a disposable local container to inspect lifecycle, published port and logs, following the official getting-started lab.

For this topic, focus your notes on **Ports & logs**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ports & logs. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does ports & logs solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker documentation](https://docs.docker.com/get-started/)
`,html:`<h3 id="theory-ports-logs">Ports &amp; logs</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand ports &amp; logs as part of Docker: container foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Images define packaged application content; containers are runtime instances with their own lifecycle.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Images versus containers</li>
<li>Runtime lifecycle</li>
<li>Ports &amp; logs</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Use a disposable local container to inspect lifecycle, published port and logs, following the official getting-started lab.</p>
<p>For this topic, focus your notes on <strong>Ports &amp; logs</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ports &amp; logs. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does ports &amp; logs solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Docker documentation</a></p>
`,headings:[{id:"theory-ports-logs",label:"Ports & logs",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c7_m1_l3",sourceHash:"63adb646993f96553c5943306c752ceb026a9d0f6d99fdeae599f6d47dcea7fb"},"m02/p1/s1":{markdown:`# Dockerfile layers

## Learning goal
Understand dockerfile layers as part of Docker: building images.

## Core concepts
Build context determines available input files. Smaller runtime stages can separate build tools from application artifacts.

## Topics in this module
- Dockerfile layers
- Build context & ignores
- Multi-stage builds

## Guided practice
Draft a Dockerfile and .dockerignore for a small application; explain each layer and excluded file.

For this topic, focus your notes on **Dockerfile layers**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dockerfile layers. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does dockerfile layers solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker documentation](https://docs.docker.com/get-started/)
`,html:`<h3 id="theory-dockerfile-layers">Dockerfile layers</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand dockerfile layers as part of Docker: building images.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Build context determines available input files. Smaller runtime stages can separate build tools from application artifacts.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Dockerfile layers</li>
<li>Build context &amp; ignores</li>
<li>Multi-stage builds</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a Dockerfile and .dockerignore for a small application; explain each layer and excluded file.</p>
<p>For this topic, focus your notes on <strong>Dockerfile layers</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dockerfile layers. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does dockerfile layers solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Docker documentation</a></p>
`,headings:[{id:"theory-dockerfile-layers",label:"Dockerfile layers",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c7_m2_l1",sourceHash:"c2e981690398a7bb2dafc70c1f78fe55d29fe05e4f41f96d26c47c9832eaf7fb"},"m02/p2/s1":{markdown:`# Build context & ignores

## Learning goal
Understand build context & ignores as part of Docker: building images.

## Core concepts
Build context determines available input files. Smaller runtime stages can separate build tools from application artifacts.

## Topics in this module
- Dockerfile layers
- Build context & ignores
- Multi-stage builds

## Guided practice
Draft a Dockerfile and .dockerignore for a small application; explain each layer and excluded file.

For this topic, focus your notes on **Build context & ignores**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for build context & ignores. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does build context & ignores solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker documentation](https://docs.docker.com/get-started/)
`,html:`<h3 id="theory-build-context-ignores">Build context &amp; ignores</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand build context &amp; ignores as part of Docker: building images.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Build context determines available input files. Smaller runtime stages can separate build tools from application artifacts.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Dockerfile layers</li>
<li>Build context &amp; ignores</li>
<li>Multi-stage builds</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a Dockerfile and .dockerignore for a small application; explain each layer and excluded file.</p>
<p>For this topic, focus your notes on <strong>Build context &amp; ignores</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for build context &amp; ignores. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does build context &amp; ignores solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Docker documentation</a></p>
`,headings:[{id:"theory-build-context-ignores",label:"Build context & ignores",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c7_m2_l2",sourceHash:"56cd23ee7ea3ce23e0fec1c3f2b31b0757efcc4479f222cc0c32ba160b4c42d7"},"m02/p3/s1":{markdown:`# Multi-stage builds

## Learning goal
Understand multi-stage builds as part of Docker: building images.

## Core concepts
Build context determines available input files. Smaller runtime stages can separate build tools from application artifacts.

## Topics in this module
- Dockerfile layers
- Build context & ignores
- Multi-stage builds

## Guided practice
Draft a Dockerfile and .dockerignore for a small application; explain each layer and excluded file.

For this topic, focus your notes on **Multi-stage builds**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for multi-stage builds. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does multi-stage builds solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker documentation](https://docs.docker.com/get-started/)
`,html:`<h3 id="theory-multi-stage-builds">Multi-stage builds</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand multi-stage builds as part of Docker: building images.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Build context determines available input files. Smaller runtime stages can separate build tools from application artifacts.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Dockerfile layers</li>
<li>Build context &amp; ignores</li>
<li>Multi-stage builds</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a Dockerfile and .dockerignore for a small application; explain each layer and excluded file.</p>
<p>For this topic, focus your notes on <strong>Multi-stage builds</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for multi-stage builds. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does multi-stage builds solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Docker documentation</a></p>
`,headings:[{id:"theory-multi-stage-builds",label:"Multi-stage builds",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c7_m2_l3",sourceHash:"2a61b369bf4158d91706757c79e86cd4cb022ecfac8a7dc3157ab316b5904f65"},"m03/p1/s1":{markdown:`# Volumes & bind mounts

## Learning goal
Understand volumes & bind mounts as part of Docker: data & isolation.

## Core concepts
Container writable layers are not a durable-data plan. Choose storage and network boundaries deliberately.

## Topics in this module
- Volumes & bind mounts
- Container networks
- Users & resource limits

## Guided practice
Compare a disposable container with and without a named-volume data path and explain cleanup ownership.

For this topic, focus your notes on **Volumes & bind mounts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for volumes & bind mounts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does volumes & bind mounts solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker documentation](https://docs.docker.com/get-started/)
`,html:`<h3 id="theory-volumes-bind-mounts">Volumes &amp; bind mounts</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand volumes &amp; bind mounts as part of Docker: data &amp; isolation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Container writable layers are not a durable-data plan. Choose storage and network boundaries deliberately.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Volumes &amp; bind mounts</li>
<li>Container networks</li>
<li>Users &amp; resource limits</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Compare a disposable container with and without a named-volume data path and explain cleanup ownership.</p>
<p>For this topic, focus your notes on <strong>Volumes &amp; bind mounts</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for volumes &amp; bind mounts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does volumes &amp; bind mounts solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Docker documentation</a></p>
`,headings:[{id:"theory-volumes-bind-mounts",label:"Volumes & bind mounts",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c7_m3_l1",sourceHash:"f8bb91066dbab5fbcbebd4aa583fb03324f7acf457cb59ccec300b6e2cc28fb0"},"m03/p2/s1":{markdown:`# Container networks

## Learning goal
Understand container networks as part of Docker: data & isolation.

## Core concepts
Container writable layers are not a durable-data plan. Choose storage and network boundaries deliberately.

## Topics in this module
- Volumes & bind mounts
- Container networks
- Users & resource limits

## Guided practice
Compare a disposable container with and without a named-volume data path and explain cleanup ownership.

For this topic, focus your notes on **Container networks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for container networks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does container networks solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker documentation](https://docs.docker.com/get-started/)
`,html:`<h3 id="theory-container-networks">Container networks</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand container networks as part of Docker: data &amp; isolation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Container writable layers are not a durable-data plan. Choose storage and network boundaries deliberately.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Volumes &amp; bind mounts</li>
<li>Container networks</li>
<li>Users &amp; resource limits</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Compare a disposable container with and without a named-volume data path and explain cleanup ownership.</p>
<p>For this topic, focus your notes on <strong>Container networks</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for container networks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does container networks solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Docker documentation</a></p>
`,headings:[{id:"theory-container-networks",label:"Container networks",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c7_m3_l2",sourceHash:"bfbe46328b7f8549ac05989aadd35d6711def88722845872b01b45f0574e42b4"},"m03/p3/s1":{markdown:`# Users & resource limits

## Learning goal
Understand users & resource limits as part of Docker: data & isolation.

## Core concepts
Container writable layers are not a durable-data plan. Choose storage and network boundaries deliberately.

## Topics in this module
- Volumes & bind mounts
- Container networks
- Users & resource limits

## Guided practice
Compare a disposable container with and without a named-volume data path and explain cleanup ownership.

For this topic, focus your notes on **Users & resource limits**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for users & resource limits. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does users & resource limits solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker documentation](https://docs.docker.com/get-started/)
`,html:`<h3 id="theory-users-resource-limits">Users &amp; resource limits</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand users &amp; resource limits as part of Docker: data &amp; isolation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Container writable layers are not a durable-data plan. Choose storage and network boundaries deliberately.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Volumes &amp; bind mounts</li>
<li>Container networks</li>
<li>Users &amp; resource limits</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Compare a disposable container with and without a named-volume data path and explain cleanup ownership.</p>
<p>For this topic, focus your notes on <strong>Users &amp; resource limits</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for users &amp; resource limits. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does users &amp; resource limits solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Docker documentation</a></p>
`,headings:[{id:"theory-users-resource-limits",label:"Users & resource limits",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c7_m3_l3",sourceHash:"057a130387d4ef2f099d9284c2cbb7923fbab4af1c35f32057d8fb6dcdb28a79"},"m04/p1/s1":{markdown:`# Image tags & digests

## Learning goal
Understand image tags & digests as part of Docker: container operations.

## Core concepts
A tag can move; a digest identifies content. A running process and application health are different checks.

## Topics in this module
- Image tags & digests
- Health & debugging
- Containerization capstone

## Guided practice
Package a practice app, record its image identity and verify startup, logs and a clean shutdown.

For this topic, focus your notes on **Image tags & digests**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for image tags & digests. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does image tags & digests solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker documentation](https://docs.docker.com/get-started/)
`,html:`<h3 id="theory-image-tags-digests">Image tags &amp; digests</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand image tags &amp; digests as part of Docker: container operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A tag can move; a digest identifies content. A running process and application health are different checks.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Image tags &amp; digests</li>
<li>Health &amp; debugging</li>
<li>Containerization capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Package a practice app, record its image identity and verify startup, logs and a clean shutdown.</p>
<p>For this topic, focus your notes on <strong>Image tags &amp; digests</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for image tags &amp; digests. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does image tags &amp; digests solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Docker documentation</a></p>
`,headings:[{id:"theory-image-tags-digests",label:"Image tags & digests",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c7_m4_l1",sourceHash:"03524b339f4c74c3db64b42c0e46d5b8c34d6a23a67f8204801b2d5471ac1484"},"m04/p2/s1":{markdown:`# Health & debugging

## Learning goal
Understand health & debugging as part of Docker: container operations.

## Core concepts
A tag can move; a digest identifies content. A running process and application health are different checks.

## Topics in this module
- Image tags & digests
- Health & debugging
- Containerization capstone

## Guided practice
Package a practice app, record its image identity and verify startup, logs and a clean shutdown.

For this topic, focus your notes on **Health & debugging**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for health & debugging. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does health & debugging solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker documentation](https://docs.docker.com/get-started/)
`,html:`<h3 id="theory-health-debugging">Health &amp; debugging</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand health &amp; debugging as part of Docker: container operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A tag can move; a digest identifies content. A running process and application health are different checks.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Image tags &amp; digests</li>
<li>Health &amp; debugging</li>
<li>Containerization capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Package a practice app, record its image identity and verify startup, logs and a clean shutdown.</p>
<p>For this topic, focus your notes on <strong>Health &amp; debugging</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for health &amp; debugging. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does health &amp; debugging solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Docker documentation</a></p>
`,headings:[{id:"theory-health-debugging",label:"Health & debugging",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c7_m4_l2",sourceHash:"41969cfc993ba812258e5b0e146473a42e5ea7827f5527856245857ba2b63ffc"},"m04/p3/s1":{markdown:`# Containerization capstone

## Learning goal
Understand containerization capstone as part of Docker: container operations.

## Core concepts
A tag can move; a digest identifies content. A running process and application health are different checks.

## Topics in this module
- Image tags & digests
- Health & debugging
- Containerization capstone

## Guided practice
Package a practice app, record its image identity and verify startup, logs and a clean shutdown.

For this topic, focus your notes on **Containerization capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for containerization capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does containerization capstone solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker documentation](https://docs.docker.com/get-started/)
`,html:`<h3 id="theory-containerization-capstone">Containerization capstone</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand containerization capstone as part of Docker: container operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A tag can move; a digest identifies content. A running process and application health are different checks.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Image tags &amp; digests</li>
<li>Health &amp; debugging</li>
<li>Containerization capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Package a practice app, record its image identity and verify startup, logs and a clean shutdown.</p>
<p>For this topic, focus your notes on <strong>Containerization capstone</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for containerization capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does containerization capstone solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Docker documentation</a></p>
`,headings:[{id:"theory-containerization-capstone",label:"Containerization capstone",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c7_m4_l3",sourceHash:"68e81e64c2412039249baa3e23513356ed542bce9fa65bbc340c6c4025de23b8"}},i=[{route:"m01/p1/s1",title:"Images versus containers",body:"# Images versus containers ## Learning goal Understand images versus containers as part of Docker: container foundations. ## Core concepts Images define packaged application content; containers are runtime instances with their own lifecycle. ## Topics in this module - Images versus containers - Runtime lifecycle - Ports & logs ## Guided practice Use a disposable local container to inspect lifecycle, published port and logs, following the official getting-started lab. For this topic, focus your notes on **Images versus containers**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for images versus containers. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does images versus containers solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker documentation](https://docs.docker.com/get-started/)"},{route:"m01/p2/s1",title:"Runtime lifecycle",body:"# Runtime lifecycle ## Learning goal Understand runtime lifecycle as part of Docker: container foundations. ## Core concepts Images define packaged application content; containers are runtime instances with their own lifecycle. ## Topics in this module - Images versus containers - Runtime lifecycle - Ports & logs ## Guided practice Use a disposable local container to inspect lifecycle, published port and logs, following the official getting-started lab. For this topic, focus your notes on **Runtime lifecycle**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for runtime lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does runtime lifecycle solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker documentation](https://docs.docker.com/get-started/)"},{route:"m01/p3/s1",title:"Ports & logs",body:"# Ports & logs ## Learning goal Understand ports & logs as part of Docker: container foundations. ## Core concepts Images define packaged application content; containers are runtime instances with their own lifecycle. ## Topics in this module - Images versus containers - Runtime lifecycle - Ports & logs ## Guided practice Use a disposable local container to inspect lifecycle, published port and logs, following the official getting-started lab. For this topic, focus your notes on **Ports & logs**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ports & logs. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does ports & logs solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker documentation](https://docs.docker.com/get-started/)"},{route:"m02/p1/s1",title:"Dockerfile layers",body:"# Dockerfile layers ## Learning goal Understand dockerfile layers as part of Docker: building images. ## Core concepts Build context determines available input files. Smaller runtime stages can separate build tools from application artifacts. ## Topics in this module - Dockerfile layers - Build context & ignores - Multi-stage builds ## Guided practice Draft a Dockerfile and .dockerignore for a small application; explain each layer and excluded file. For this topic, focus your notes on **Dockerfile layers**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dockerfile layers. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does dockerfile layers solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker documentation](https://docs.docker.com/get-started/)"},{route:"m02/p2/s1",title:"Build context & ignores",body:"# Build context & ignores ## Learning goal Understand build context & ignores as part of Docker: building images. ## Core concepts Build context determines available input files. Smaller runtime stages can separate build tools from application artifacts. ## Topics in this module - Dockerfile layers - Build context & ignores - Multi-stage builds ## Guided practice Draft a Dockerfile and .dockerignore for a small application; explain each layer and excluded file. For this topic, focus your notes on **Build context & ignores**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for build context & ignores. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does build context & ignores solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker documentation](https://docs.docker.com/get-started/)"},{route:"m02/p3/s1",title:"Multi-stage builds",body:"# Multi-stage builds ## Learning goal Understand multi-stage builds as part of Docker: building images. ## Core concepts Build context determines available input files. Smaller runtime stages can separate build tools from application artifacts. ## Topics in this module - Dockerfile layers - Build context & ignores - Multi-stage builds ## Guided practice Draft a Dockerfile and .dockerignore for a small application; explain each layer and excluded file. For this topic, focus your notes on **Multi-stage builds**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for multi-stage builds. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does multi-stage builds solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker documentation](https://docs.docker.com/get-started/)"},{route:"m03/p1/s1",title:"Volumes & bind mounts",body:"# Volumes & bind mounts ## Learning goal Understand volumes & bind mounts as part of Docker: data & isolation. ## Core concepts Container writable layers are not a durable-data plan. Choose storage and network boundaries deliberately. ## Topics in this module - Volumes & bind mounts - Container networks - Users & resource limits ## Guided practice Compare a disposable container with and without a named-volume data path and explain cleanup ownership. For this topic, focus your notes on **Volumes & bind mounts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for volumes & bind mounts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does volumes & bind mounts solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker documentation](https://docs.docker.com/get-started/)"},{route:"m03/p2/s1",title:"Container networks",body:"# Container networks ## Learning goal Understand container networks as part of Docker: data & isolation. ## Core concepts Container writable layers are not a durable-data plan. Choose storage and network boundaries deliberately. ## Topics in this module - Volumes & bind mounts - Container networks - Users & resource limits ## Guided practice Compare a disposable container with and without a named-volume data path and explain cleanup ownership. For this topic, focus your notes on **Container networks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for container networks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does container networks solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker documentation](https://docs.docker.com/get-started/)"},{route:"m03/p3/s1",title:"Users & resource limits",body:"# Users & resource limits ## Learning goal Understand users & resource limits as part of Docker: data & isolation. ## Core concepts Container writable layers are not a durable-data plan. Choose storage and network boundaries deliberately. ## Topics in this module - Volumes & bind mounts - Container networks - Users & resource limits ## Guided practice Compare a disposable container with and without a named-volume data path and explain cleanup ownership. For this topic, focus your notes on **Users & resource limits**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for users & resource limits. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does users & resource limits solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker documentation](https://docs.docker.com/get-started/)"},{route:"m04/p1/s1",title:"Image tags & digests",body:"# Image tags & digests ## Learning goal Understand image tags & digests as part of Docker: container operations. ## Core concepts A tag can move; a digest identifies content. A running process and application health are different checks. ## Topics in this module - Image tags & digests - Health & debugging - Containerization capstone ## Guided practice Package a practice app, record its image identity and verify startup, logs and a clean shutdown. For this topic, focus your notes on **Image tags & digests**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for image tags & digests. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does image tags & digests solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker documentation](https://docs.docker.com/get-started/)"},{route:"m04/p2/s1",title:"Health & debugging",body:"# Health & debugging ## Learning goal Understand health & debugging as part of Docker: container operations. ## Core concepts A tag can move; a digest identifies content. A running process and application health are different checks. ## Topics in this module - Image tags & digests - Health & debugging - Containerization capstone ## Guided practice Package a practice app, record its image identity and verify startup, logs and a clean shutdown. For this topic, focus your notes on **Health & debugging**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for health & debugging. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does health & debugging solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker documentation](https://docs.docker.com/get-started/)"},{route:"m04/p3/s1",title:"Containerization capstone",body:"# Containerization capstone ## Learning goal Understand containerization capstone as part of Docker: container operations. ## Core concepts A tag can move; a digest identifies content. A running process and application health are different checks. ## Topics in this module - Image tags & digests - Health & debugging - Containerization capstone ## Guided practice Package a practice app, record its image identity and verify startup, logs and a clean shutdown. For this topic, focus your notes on **Containerization capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for containerization capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does containerization capstone solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker documentation](https://docs.docker.com/get-started/)"}],n={modules:e,pages:o,search:i};export{n as default,e as modules,o as pages,i as search};
