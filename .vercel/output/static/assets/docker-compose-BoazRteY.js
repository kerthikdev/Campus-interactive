const e=[{id:"m01",number:1,title:"Compose model",parts:[{id:"p1",title:"Services & project",topics:[{route:"m01/p1/s1",title:"Services & project",words:193,minutes:2}]},{id:"p2",title:"Compose YAML",topics:[{route:"m01/p2/s1",title:"Compose YAML",words:188,minutes:2}]},{id:"p3",title:"Environment interpolation",topics:[{route:"m01/p3/s1",title:"Environment interpolation",words:188,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Connectivity & data",parts:[{id:"p1",title:"Service DNS",topics:[{route:"m02/p1/s1",title:"Service DNS",words:194,minutes:2}]},{id:"p2",title:"Ports & private networks",topics:[{route:"m02/p2/s1",title:"Ports & private networks",words:204,minutes:2}]},{id:"p3",title:"Named volumes",topics:[{route:"m02/p3/s1",title:"Named volumes",words:194,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Lifecycle & readiness",parts:[{id:"p1",title:"Startup & shutdown",topics:[{route:"m03/p1/s1",title:"Startup & shutdown",words:193,minutes:2}]},{id:"p2",title:"Healthchecks & dependencies",topics:[{route:"m03/p2/s1",title:"Healthchecks & dependencies",words:193,minutes:2}]},{id:"p3",title:"Logs & diagnostics",topics:[{route:"m03/p3/s1",title:"Logs & diagnostics",words:193,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Local platform lab",parts:[{id:"p1",title:"Overrides & profiles",topics:[{route:"m04/p1/s1",title:"Overrides & profiles",words:187,minutes:2}]},{id:"p2",title:"Resource configuration",topics:[{route:"m04/p2/s1",title:"Resource configuration",words:182,minutes:2}]},{id:"p3",title:"Compose capstone",topics:[{route:"m04/p3/s1",title:"Compose capstone",words:182,minutes:2}]}],topics:3,minutes:4}],o={"m01/p1/s1":{markdown:`# Services & project

## Learning goal
Understand services & project as part of Docker Compose: compose model.

## Core concepts
Compose describes a multi-service application model. Values supplied to configuration interpolation are not automatically a secret store.

## Topics in this module
- Services & project
- Compose YAML
- Environment interpolation

## Guided practice
Draft a local web-and-database project and inspect its resolved model with docker compose config.

For this topic, focus your notes on **Services & project**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for services & project. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does services & project solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker Compose documentation](https://docs.docker.com/compose/)
`,html:`<h3 id="theory-services-project">Services &amp; project</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand services &amp; project as part of Docker Compose: compose model.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Compose describes a multi-service application model. Values supplied to configuration interpolation are not automatically a secret store.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Services &amp; project</li>
<li>Compose YAML</li>
<li>Environment interpolation</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a local web-and-database project and inspect its resolved model with docker compose config.</p>
<p>For this topic, focus your notes on <strong>Services &amp; project</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for services &amp; project. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does services &amp; project solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/compose/" target="_blank" rel="noopener noreferrer">Docker Compose documentation</a></p>
`,headings:[{id:"theory-services-project",label:"Services & project",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c8_m1_l1",sourceHash:"375285217cc31aa72cbde022bc55b2b9f9335464e35d2db208ea35645cf7fcac"},"m01/p2/s1":{markdown:`# Compose YAML

## Learning goal
Understand compose yaml as part of Docker Compose: compose model.

## Core concepts
Compose describes a multi-service application model. Values supplied to configuration interpolation are not automatically a secret store.

## Topics in this module
- Services & project
- Compose YAML
- Environment interpolation

## Guided practice
Draft a local web-and-database project and inspect its resolved model with docker compose config.

For this topic, focus your notes on **Compose YAML**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for compose yaml. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does compose yaml solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker Compose documentation](https://docs.docker.com/compose/)
`,html:`<h3 id="theory-compose-yaml">Compose YAML</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand compose yaml as part of Docker Compose: compose model.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Compose describes a multi-service application model. Values supplied to configuration interpolation are not automatically a secret store.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Services &amp; project</li>
<li>Compose YAML</li>
<li>Environment interpolation</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a local web-and-database project and inspect its resolved model with docker compose config.</p>
<p>For this topic, focus your notes on <strong>Compose YAML</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for compose yaml. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does compose yaml solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/compose/" target="_blank" rel="noopener noreferrer">Docker Compose documentation</a></p>
`,headings:[{id:"theory-compose-yaml",label:"Compose YAML",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c8_m1_l2",sourceHash:"9b9542a708a7d1e1802c0230529cefe7839b6b42d010e17f70bffae01ac1c285"},"m01/p3/s1":{markdown:`# Environment interpolation

## Learning goal
Understand environment interpolation as part of Docker Compose: compose model.

## Core concepts
Compose describes a multi-service application model. Values supplied to configuration interpolation are not automatically a secret store.

## Topics in this module
- Services & project
- Compose YAML
- Environment interpolation

## Guided practice
Draft a local web-and-database project and inspect its resolved model with docker compose config.

For this topic, focus your notes on **Environment interpolation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environment interpolation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does environment interpolation solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker Compose documentation](https://docs.docker.com/compose/)
`,html:`<h3 id="theory-environment-interpolation">Environment interpolation</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand environment interpolation as part of Docker Compose: compose model.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Compose describes a multi-service application model. Values supplied to configuration interpolation are not automatically a secret store.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Services &amp; project</li>
<li>Compose YAML</li>
<li>Environment interpolation</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a local web-and-database project and inspect its resolved model with docker compose config.</p>
<p>For this topic, focus your notes on <strong>Environment interpolation</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environment interpolation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does environment interpolation solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/compose/" target="_blank" rel="noopener noreferrer">Docker Compose documentation</a></p>
`,headings:[{id:"theory-environment-interpolation",label:"Environment interpolation",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c8_m1_l3",sourceHash:"d63ddaa2d6a5adde98482e1f9102939a22ce1f69ab813baf411e957b8e8f5f10"},"m02/p1/s1":{markdown:`# Service DNS

## Learning goal
Understand service dns as part of Docker Compose: connectivity & data.

## Core concepts
Services should connect using the appropriate project network and service name, while durable data lives on a planned volume.

## Topics in this module
- Service DNS
- Ports & private networks
- Named volumes

## Guided practice
Explain which ports need host publication and which should remain accessible only within the application network.

For this topic, focus your notes on **Service DNS**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for service dns. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does service dns solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker Compose documentation](https://docs.docker.com/compose/)
`,html:`<h3 id="theory-service-dns">Service DNS</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand service dns as part of Docker Compose: connectivity &amp; data.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Services should connect using the appropriate project network and service name, while durable data lives on a planned volume.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Service DNS</li>
<li>Ports &amp; private networks</li>
<li>Named volumes</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Explain which ports need host publication and which should remain accessible only within the application network.</p>
<p>For this topic, focus your notes on <strong>Service DNS</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for service dns. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does service dns solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/compose/" target="_blank" rel="noopener noreferrer">Docker Compose documentation</a></p>
`,headings:[{id:"theory-service-dns",label:"Service DNS",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c8_m2_l1",sourceHash:"a298fab664e60244d0abe77a33589908d988b459e2a5d87734266b108328ecc9"},"m02/p2/s1":{markdown:`# Ports & private networks

## Learning goal
Understand ports & private networks as part of Docker Compose: connectivity & data.

## Core concepts
Services should connect using the appropriate project network and service name, while durable data lives on a planned volume.

## Topics in this module
- Service DNS
- Ports & private networks
- Named volumes

## Guided practice
Explain which ports need host publication and which should remain accessible only within the application network.

For this topic, focus your notes on **Ports & private networks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ports & private networks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does ports & private networks solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker Compose documentation](https://docs.docker.com/compose/)
`,html:`<h3 id="theory-ports-private-networks">Ports &amp; private networks</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand ports &amp; private networks as part of Docker Compose: connectivity &amp; data.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Services should connect using the appropriate project network and service name, while durable data lives on a planned volume.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Service DNS</li>
<li>Ports &amp; private networks</li>
<li>Named volumes</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Explain which ports need host publication and which should remain accessible only within the application network.</p>
<p>For this topic, focus your notes on <strong>Ports &amp; private networks</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ports &amp; private networks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does ports &amp; private networks solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/compose/" target="_blank" rel="noopener noreferrer">Docker Compose documentation</a></p>
`,headings:[{id:"theory-ports-private-networks",label:"Ports & private networks",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c8_m2_l2",sourceHash:"dd95ab25016c8de631bc69bf042ca9d2d5710e58f695dc7dc219958199b2489e"},"m02/p3/s1":{markdown:`# Named volumes

## Learning goal
Understand named volumes as part of Docker Compose: connectivity & data.

## Core concepts
Services should connect using the appropriate project network and service name, while durable data lives on a planned volume.

## Topics in this module
- Service DNS
- Ports & private networks
- Named volumes

## Guided practice
Explain which ports need host publication and which should remain accessible only within the application network.

For this topic, focus your notes on **Named volumes**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for named volumes. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does named volumes solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker Compose documentation](https://docs.docker.com/compose/)
`,html:`<h3 id="theory-named-volumes">Named volumes</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand named volumes as part of Docker Compose: connectivity &amp; data.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Services should connect using the appropriate project network and service name, while durable data lives on a planned volume.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Service DNS</li>
<li>Ports &amp; private networks</li>
<li>Named volumes</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Explain which ports need host publication and which should remain accessible only within the application network.</p>
<p>For this topic, focus your notes on <strong>Named volumes</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for named volumes. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does named volumes solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/compose/" target="_blank" rel="noopener noreferrer">Docker Compose documentation</a></p>
`,headings:[{id:"theory-named-volumes",label:"Named volumes",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c8_m2_l3",sourceHash:"566f10cb1bed61aed3e6dc8992fbb94e69e7e119eda84f960d8cf7bd0a6aba7d"},"m03/p1/s1":{markdown:`# Startup & shutdown

## Learning goal
Understand startup & shutdown as part of Docker Compose: lifecycle & readiness.

## Core concepts
Startup order does not by itself prove a dependency is ready to serve traffic.

## Topics in this module
- Startup & shutdown
- Healthchecks & dependencies
- Logs & diagnostics

## Guided practice
Define a database healthcheck and explain the application retry policy during startup and restart.

For this topic, focus your notes on **Startup & shutdown**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for startup & shutdown. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does startup & shutdown solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker Compose documentation](https://docs.docker.com/compose/)
`,html:`<h3 id="theory-startup-shutdown">Startup &amp; shutdown</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand startup &amp; shutdown as part of Docker Compose: lifecycle &amp; readiness.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Startup order does not by itself prove a dependency is ready to serve traffic.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Startup &amp; shutdown</li>
<li>Healthchecks &amp; dependencies</li>
<li>Logs &amp; diagnostics</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Define a database healthcheck and explain the application retry policy during startup and restart.</p>
<p>For this topic, focus your notes on <strong>Startup &amp; shutdown</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for startup &amp; shutdown. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does startup &amp; shutdown solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/compose/" target="_blank" rel="noopener noreferrer">Docker Compose documentation</a></p>
`,headings:[{id:"theory-startup-shutdown",label:"Startup & shutdown",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c8_m3_l1",sourceHash:"9a480dd8a6e726024fc7822cba4b093f1bb6c282b9760814ffd01a3fb6c4830b"},"m03/p2/s1":{markdown:`# Healthchecks & dependencies

## Learning goal
Understand healthchecks & dependencies as part of Docker Compose: lifecycle & readiness.

## Core concepts
Startup order does not by itself prove a dependency is ready to serve traffic.

## Topics in this module
- Startup & shutdown
- Healthchecks & dependencies
- Logs & diagnostics

## Guided practice
Define a database healthcheck and explain the application retry policy during startup and restart.

For this topic, focus your notes on **Healthchecks & dependencies**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for healthchecks & dependencies. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does healthchecks & dependencies solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker Compose documentation](https://docs.docker.com/compose/)
`,html:`<h3 id="theory-healthchecks-dependencies">Healthchecks &amp; dependencies</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand healthchecks &amp; dependencies as part of Docker Compose: lifecycle &amp; readiness.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Startup order does not by itself prove a dependency is ready to serve traffic.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Startup &amp; shutdown</li>
<li>Healthchecks &amp; dependencies</li>
<li>Logs &amp; diagnostics</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Define a database healthcheck and explain the application retry policy during startup and restart.</p>
<p>For this topic, focus your notes on <strong>Healthchecks &amp; dependencies</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for healthchecks &amp; dependencies. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does healthchecks &amp; dependencies solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/compose/" target="_blank" rel="noopener noreferrer">Docker Compose documentation</a></p>
`,headings:[{id:"theory-healthchecks-dependencies",label:"Healthchecks & dependencies",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c8_m3_l2",sourceHash:"c5766f395de7b7b0469ab851e309fdf918b1ad0d8fcb68ee8b655a5221453940"},"m03/p3/s1":{markdown:`# Logs & diagnostics

## Learning goal
Understand logs & diagnostics as part of Docker Compose: lifecycle & readiness.

## Core concepts
Startup order does not by itself prove a dependency is ready to serve traffic.

## Topics in this module
- Startup & shutdown
- Healthchecks & dependencies
- Logs & diagnostics

## Guided practice
Define a database healthcheck and explain the application retry policy during startup and restart.

For this topic, focus your notes on **Logs & diagnostics**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for logs & diagnostics. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does logs & diagnostics solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker Compose documentation](https://docs.docker.com/compose/)
`,html:`<h3 id="theory-logs-diagnostics">Logs &amp; diagnostics</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand logs &amp; diagnostics as part of Docker Compose: lifecycle &amp; readiness.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Startup order does not by itself prove a dependency is ready to serve traffic.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Startup &amp; shutdown</li>
<li>Healthchecks &amp; dependencies</li>
<li>Logs &amp; diagnostics</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Define a database healthcheck and explain the application retry policy during startup and restart.</p>
<p>For this topic, focus your notes on <strong>Logs &amp; diagnostics</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for logs &amp; diagnostics. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does logs &amp; diagnostics solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/compose/" target="_blank" rel="noopener noreferrer">Docker Compose documentation</a></p>
`,headings:[{id:"theory-logs-diagnostics",label:"Logs & diagnostics",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c8_m3_l3",sourceHash:"265cb5997a31905c1ce23ceceb6133136e648b52593d6fa6129fbea654aa9314"},"m04/p1/s1":{markdown:`# Overrides & profiles

## Learning goal
Understand overrides & profiles as part of Docker Compose: local platform lab.

## Core concepts
Separate environment-specific configuration while keeping one understandable application model.

## Topics in this module
- Overrides & profiles
- Resource configuration
- Compose capstone

## Guided practice
Run a disposable stack, verify service communication and document teardown separately from optional volume removal.

For this topic, focus your notes on **Overrides & profiles**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for overrides & profiles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does overrides & profiles solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker Compose documentation](https://docs.docker.com/compose/)
`,html:`<h3 id="theory-overrides-profiles">Overrides &amp; profiles</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand overrides &amp; profiles as part of Docker Compose: local platform lab.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Separate environment-specific configuration while keeping one understandable application model.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Overrides &amp; profiles</li>
<li>Resource configuration</li>
<li>Compose capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Run a disposable stack, verify service communication and document teardown separately from optional volume removal.</p>
<p>For this topic, focus your notes on <strong>Overrides &amp; profiles</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for overrides &amp; profiles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does overrides &amp; profiles solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/compose/" target="_blank" rel="noopener noreferrer">Docker Compose documentation</a></p>
`,headings:[{id:"theory-overrides-profiles",label:"Overrides & profiles",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c8_m4_l1",sourceHash:"362b62276278350bfa32a32eeebce5e70c6e6bba73927355b7cb198382de9822"},"m04/p2/s1":{markdown:`# Resource configuration

## Learning goal
Understand resource configuration as part of Docker Compose: local platform lab.

## Core concepts
Separate environment-specific configuration while keeping one understandable application model.

## Topics in this module
- Overrides & profiles
- Resource configuration
- Compose capstone

## Guided practice
Run a disposable stack, verify service communication and document teardown separately from optional volume removal.

For this topic, focus your notes on **Resource configuration**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for resource configuration. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does resource configuration solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker Compose documentation](https://docs.docker.com/compose/)
`,html:`<h3 id="theory-resource-configuration">Resource configuration</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand resource configuration as part of Docker Compose: local platform lab.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Separate environment-specific configuration while keeping one understandable application model.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Overrides &amp; profiles</li>
<li>Resource configuration</li>
<li>Compose capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Run a disposable stack, verify service communication and document teardown separately from optional volume removal.</p>
<p>For this topic, focus your notes on <strong>Resource configuration</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for resource configuration. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does resource configuration solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/compose/" target="_blank" rel="noopener noreferrer">Docker Compose documentation</a></p>
`,headings:[{id:"theory-resource-configuration",label:"Resource configuration",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c8_m4_l2",sourceHash:"99b7b05edf97ef63ecf956dfd9c46251229729b712d931e9c37c1bc41a4eedf3"},"m04/p3/s1":{markdown:`# Compose capstone

## Learning goal
Understand compose capstone as part of Docker Compose: local platform lab.

## Core concepts
Separate environment-specific configuration while keeping one understandable application model.

## Topics in this module
- Overrides & profiles
- Resource configuration
- Compose capstone

## Guided practice
Run a disposable stack, verify service communication and document teardown separately from optional volume removal.

For this topic, focus your notes on **Compose capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for compose capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does compose capstone solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Docker Compose documentation](https://docs.docker.com/compose/)
`,html:`<h3 id="theory-compose-capstone">Compose capstone</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand compose capstone as part of Docker Compose: local platform lab.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Separate environment-specific configuration while keeping one understandable application model.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Overrides &amp; profiles</li>
<li>Resource configuration</li>
<li>Compose capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Run a disposable stack, verify service communication and document teardown separately from optional volume removal.</p>
<p>For this topic, focus your notes on <strong>Compose capstone</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for compose capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does compose capstone solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.docker.com/compose/" target="_blank" rel="noopener noreferrer">Docker Compose documentation</a></p>
`,headings:[{id:"theory-compose-capstone",label:"Compose capstone",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c8_m4_l3",sourceHash:"86f9f3325cf8d12d29bbfb28a62b2a4597b1edd9079b25e4a0cd08db81b16d22"}},n=[{route:"m01/p1/s1",title:"Services & project",body:"# Services & project ## Learning goal Understand services & project as part of Docker Compose: compose model. ## Core concepts Compose describes a multi-service application model. Values supplied to configuration interpolation are not automatically a secret store. ## Topics in this module - Services & project - Compose YAML - Environment interpolation ## Guided practice Draft a local web-and-database project and inspect its resolved model with docker compose config. For this topic, focus your notes on **Services & project**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for services & project. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does services & project solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker Compose documentation](https://docs.docker.com/compose/)"},{route:"m01/p2/s1",title:"Compose YAML",body:"# Compose YAML ## Learning goal Understand compose yaml as part of Docker Compose: compose model. ## Core concepts Compose describes a multi-service application model. Values supplied to configuration interpolation are not automatically a secret store. ## Topics in this module - Services & project - Compose YAML - Environment interpolation ## Guided practice Draft a local web-and-database project and inspect its resolved model with docker compose config. For this topic, focus your notes on **Compose YAML**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for compose yaml. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does compose yaml solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker Compose documentation](https://docs.docker.com/compose/)"},{route:"m01/p3/s1",title:"Environment interpolation",body:"# Environment interpolation ## Learning goal Understand environment interpolation as part of Docker Compose: compose model. ## Core concepts Compose describes a multi-service application model. Values supplied to configuration interpolation are not automatically a secret store. ## Topics in this module - Services & project - Compose YAML - Environment interpolation ## Guided practice Draft a local web-and-database project and inspect its resolved model with docker compose config. For this topic, focus your notes on **Environment interpolation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environment interpolation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does environment interpolation solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker Compose documentation](https://docs.docker.com/compose/)"},{route:"m02/p1/s1",title:"Service DNS",body:"# Service DNS ## Learning goal Understand service dns as part of Docker Compose: connectivity & data. ## Core concepts Services should connect using the appropriate project network and service name, while durable data lives on a planned volume. ## Topics in this module - Service DNS - Ports & private networks - Named volumes ## Guided practice Explain which ports need host publication and which should remain accessible only within the application network. For this topic, focus your notes on **Service DNS**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for service dns. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does service dns solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker Compose documentation](https://docs.docker.com/compose/)"},{route:"m02/p2/s1",title:"Ports & private networks",body:"# Ports & private networks ## Learning goal Understand ports & private networks as part of Docker Compose: connectivity & data. ## Core concepts Services should connect using the appropriate project network and service name, while durable data lives on a planned volume. ## Topics in this module - Service DNS - Ports & private networks - Named volumes ## Guided practice Explain which ports need host publication and which should remain accessible only within the application network. For this topic, focus your notes on **Ports & private networks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ports & private networks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does ports & private networks solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker Compose documentation](https://docs.docker.com/compose/)"},{route:"m02/p3/s1",title:"Named volumes",body:"# Named volumes ## Learning goal Understand named volumes as part of Docker Compose: connectivity & data. ## Core concepts Services should connect using the appropriate project network and service name, while durable data lives on a planned volume. ## Topics in this module - Service DNS - Ports & private networks - Named volumes ## Guided practice Explain which ports need host publication and which should remain accessible only within the application network. For this topic, focus your notes on **Named volumes**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for named volumes. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does named volumes solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker Compose documentation](https://docs.docker.com/compose/)"},{route:"m03/p1/s1",title:"Startup & shutdown",body:"# Startup & shutdown ## Learning goal Understand startup & shutdown as part of Docker Compose: lifecycle & readiness. ## Core concepts Startup order does not by itself prove a dependency is ready to serve traffic. ## Topics in this module - Startup & shutdown - Healthchecks & dependencies - Logs & diagnostics ## Guided practice Define a database healthcheck and explain the application retry policy during startup and restart. For this topic, focus your notes on **Startup & shutdown**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for startup & shutdown. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does startup & shutdown solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker Compose documentation](https://docs.docker.com/compose/)"},{route:"m03/p2/s1",title:"Healthchecks & dependencies",body:"# Healthchecks & dependencies ## Learning goal Understand healthchecks & dependencies as part of Docker Compose: lifecycle & readiness. ## Core concepts Startup order does not by itself prove a dependency is ready to serve traffic. ## Topics in this module - Startup & shutdown - Healthchecks & dependencies - Logs & diagnostics ## Guided practice Define a database healthcheck and explain the application retry policy during startup and restart. For this topic, focus your notes on **Healthchecks & dependencies**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for healthchecks & dependencies. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does healthchecks & dependencies solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker Compose documentation](https://docs.docker.com/compose/)"},{route:"m03/p3/s1",title:"Logs & diagnostics",body:"# Logs & diagnostics ## Learning goal Understand logs & diagnostics as part of Docker Compose: lifecycle & readiness. ## Core concepts Startup order does not by itself prove a dependency is ready to serve traffic. ## Topics in this module - Startup & shutdown - Healthchecks & dependencies - Logs & diagnostics ## Guided practice Define a database healthcheck and explain the application retry policy during startup and restart. For this topic, focus your notes on **Logs & diagnostics**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for logs & diagnostics. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does logs & diagnostics solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker Compose documentation](https://docs.docker.com/compose/)"},{route:"m04/p1/s1",title:"Overrides & profiles",body:"# Overrides & profiles ## Learning goal Understand overrides & profiles as part of Docker Compose: local platform lab. ## Core concepts Separate environment-specific configuration while keeping one understandable application model. ## Topics in this module - Overrides & profiles - Resource configuration - Compose capstone ## Guided practice Run a disposable stack, verify service communication and document teardown separately from optional volume removal. For this topic, focus your notes on **Overrides & profiles**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for overrides & profiles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does overrides & profiles solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker Compose documentation](https://docs.docker.com/compose/)"},{route:"m04/p2/s1",title:"Resource configuration",body:"# Resource configuration ## Learning goal Understand resource configuration as part of Docker Compose: local platform lab. ## Core concepts Separate environment-specific configuration while keeping one understandable application model. ## Topics in this module - Overrides & profiles - Resource configuration - Compose capstone ## Guided practice Run a disposable stack, verify service communication and document teardown separately from optional volume removal. For this topic, focus your notes on **Resource configuration**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for resource configuration. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does resource configuration solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker Compose documentation](https://docs.docker.com/compose/)"},{route:"m04/p3/s1",title:"Compose capstone",body:"# Compose capstone ## Learning goal Understand compose capstone as part of Docker Compose: local platform lab. ## Core concepts Separate environment-specific configuration while keeping one understandable application model. ## Topics in this module - Overrides & profiles - Resource configuration - Compose capstone ## Guided practice Run a disposable stack, verify service communication and document teardown separately from optional volume removal. For this topic, focus your notes on **Compose capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for compose capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does compose capstone solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Docker Compose documentation](https://docs.docker.com/compose/)"}],i={modules:e,pages:o,search:n};export{i as default,e as modules,o as pages,n as search};
