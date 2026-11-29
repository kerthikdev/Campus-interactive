const e=[{id:"m01",number:1,title:"Cluster model",parts:[{id:"p1",title:"Control plane & nodes",topics:[{route:"m01/p1/s1",title:"Control plane & nodes",words:201,minutes:2}]},{id:"p2",title:"Objects & namespaces",topics:[{route:"m01/p2/s1",title:"Objects & namespaces",words:196,minutes:2}]},{id:"p3",title:"kubectl contexts",topics:[{route:"m01/p3/s1",title:"kubectl contexts",words:191,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Workloads",parts:[{id:"p1",title:"Pods & Deployments",topics:[{route:"m02/p1/s1",title:"Pods & Deployments",words:190,minutes:2}]},{id:"p2",title:"Probes & rollout",topics:[{route:"m02/p2/s1",title:"Probes & rollout",words:190,minutes:2}]},{id:"p3",title:"Requests & limits",topics:[{route:"m02/p3/s1",title:"Requests & limits",words:190,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Application platform",parts:[{id:"p1",title:"Services & discovery",topics:[{route:"m03/p1/s1",title:"Services & discovery",words:191,minutes:2}]},{id:"p2",title:"Configuration & secrets",topics:[{route:"m03/p2/s1",title:"Configuration & secrets",words:191,minutes:2}]},{id:"p3",title:"Persistent volumes",topics:[{route:"m03/p3/s1",title:"Persistent volumes",words:186,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Operations",parts:[{id:"p1",title:"RBAC & policies",topics:[{route:"m04/p1/s1",title:"RBAC & policies",words:189,minutes:2}]},{id:"p2",title:"Events & troubleshooting",topics:[{route:"m04/p2/s1",title:"Events & troubleshooting",words:189,minutes:2}]},{id:"p3",title:"Cluster application capstone",topics:[{route:"m04/p3/s1",title:"Cluster application capstone",words:189,minutes:2}]}],topics:3,minutes:4}],o={"m01/p1/s1":{markdown:`# Control plane & nodes

## Learning goal
Understand control plane & nodes as part of Kubernetes: cluster model.

## Core concepts
Kubernetes reconciles desired objects against cluster state. A context selects the cluster/user/namespace used by kubectl.

## Topics in this module
- Control plane & nodes
- Objects & namespaces
- kubectl contexts

## Guided practice
On a local training cluster, verify the current context and inventory nodes and namespaces without touching a workplace cluster.

For this topic, focus your notes on **Control plane & nodes**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for control plane & nodes. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does control plane & nodes solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Kubernetes documentation](https://kubernetes.io/docs/concepts/)
`,html:`<h3 id="theory-control-plane-nodes">Control plane &amp; nodes</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand control plane &amp; nodes as part of Kubernetes: cluster model.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Kubernetes reconciles desired objects against cluster state. A context selects the cluster/user/namespace used by kubectl.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Control plane &amp; nodes</li>
<li>Objects &amp; namespaces</li>
<li>kubectl contexts</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>On a local training cluster, verify the current context and inventory nodes and namespaces without touching a workplace cluster.</p>
<p>For this topic, focus your notes on <strong>Control plane &amp; nodes</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for control plane &amp; nodes. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does control plane &amp; nodes solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://kubernetes.io/docs/concepts/" target="_blank" rel="noopener noreferrer">Kubernetes documentation</a></p>
`,headings:[{id:"theory-control-plane-nodes",label:"Control plane & nodes",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c9_m1_l1",sourceHash:"014fdeb9368501b5fbac314cbe29204594357c23aa84e949ff4daef36b192c28"},"m01/p2/s1":{markdown:`# Objects & namespaces

## Learning goal
Understand objects & namespaces as part of Kubernetes: cluster model.

## Core concepts
Kubernetes reconciles desired objects against cluster state. A context selects the cluster/user/namespace used by kubectl.

## Topics in this module
- Control plane & nodes
- Objects & namespaces
- kubectl contexts

## Guided practice
On a local training cluster, verify the current context and inventory nodes and namespaces without touching a workplace cluster.

For this topic, focus your notes on **Objects & namespaces**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for objects & namespaces. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does objects & namespaces solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Kubernetes documentation](https://kubernetes.io/docs/concepts/)
`,html:`<h3 id="theory-objects-namespaces">Objects &amp; namespaces</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand objects &amp; namespaces as part of Kubernetes: cluster model.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Kubernetes reconciles desired objects against cluster state. A context selects the cluster/user/namespace used by kubectl.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Control plane &amp; nodes</li>
<li>Objects &amp; namespaces</li>
<li>kubectl contexts</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>On a local training cluster, verify the current context and inventory nodes and namespaces without touching a workplace cluster.</p>
<p>For this topic, focus your notes on <strong>Objects &amp; namespaces</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for objects &amp; namespaces. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does objects &amp; namespaces solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://kubernetes.io/docs/concepts/" target="_blank" rel="noopener noreferrer">Kubernetes documentation</a></p>
`,headings:[{id:"theory-objects-namespaces",label:"Objects & namespaces",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c9_m1_l2",sourceHash:"743f9cf8b28dace8353420a610f7b52180d2ae13fda7853c66a31f9f37313271"},"m01/p3/s1":{markdown:`# kubectl contexts

## Learning goal
Understand kubectl contexts as part of Kubernetes: cluster model.

## Core concepts
Kubernetes reconciles desired objects against cluster state. A context selects the cluster/user/namespace used by kubectl.

## Topics in this module
- Control plane & nodes
- Objects & namespaces
- kubectl contexts

## Guided practice
On a local training cluster, verify the current context and inventory nodes and namespaces without touching a workplace cluster.

For this topic, focus your notes on **kubectl contexts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for kubectl contexts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does kubectl contexts solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Kubernetes documentation](https://kubernetes.io/docs/concepts/)
`,html:`<h3 id="theory-kubectl-contexts">kubectl contexts</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand kubectl contexts as part of Kubernetes: cluster model.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Kubernetes reconciles desired objects against cluster state. A context selects the cluster/user/namespace used by kubectl.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Control plane &amp; nodes</li>
<li>Objects &amp; namespaces</li>
<li>kubectl contexts</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>On a local training cluster, verify the current context and inventory nodes and namespaces without touching a workplace cluster.</p>
<p>For this topic, focus your notes on <strong>kubectl contexts</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for kubectl contexts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does kubectl contexts solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://kubernetes.io/docs/concepts/" target="_blank" rel="noopener noreferrer">Kubernetes documentation</a></p>
`,headings:[{id:"theory-kubectl-contexts",label:"kubectl contexts",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c9_m1_l3",sourceHash:"120df7664ffbe0a0e3eb447d7cc5bfae75b2850405f1a524386e67c0e4e4cb11"},"m02/p1/s1":{markdown:`# Pods & Deployments

## Learning goal
Understand pods & deployments as part of Kubernetes: workloads.

## Core concepts
Controllers manage replaceable Pods. Readiness, liveness and resource declarations serve different purposes.

## Topics in this module
- Pods & Deployments
- Probes & rollout
- Requests & limits

## Guided practice
Draft a Deployment with resource requests and probes and explain what happens when one replica is replaced.

For this topic, focus your notes on **Pods & Deployments**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for pods & deployments. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does pods & deployments solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Kubernetes documentation](https://kubernetes.io/docs/concepts/)
`,html:`<h3 id="theory-pods-deployments">Pods &amp; Deployments</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand pods &amp; deployments as part of Kubernetes: workloads.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Controllers manage replaceable Pods. Readiness, liveness and resource declarations serve different purposes.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Pods &amp; Deployments</li>
<li>Probes &amp; rollout</li>
<li>Requests &amp; limits</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a Deployment with resource requests and probes and explain what happens when one replica is replaced.</p>
<p>For this topic, focus your notes on <strong>Pods &amp; Deployments</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for pods &amp; deployments. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does pods &amp; deployments solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://kubernetes.io/docs/concepts/" target="_blank" rel="noopener noreferrer">Kubernetes documentation</a></p>
`,headings:[{id:"theory-pods-deployments",label:"Pods & Deployments",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c9_m2_l1",sourceHash:"33150156cd25e7bef847b83963cf3796f03644baa9ad257a88bbf87356989798"},"m02/p2/s1":{markdown:`# Probes & rollout

## Learning goal
Understand probes & rollout as part of Kubernetes: workloads.

## Core concepts
Controllers manage replaceable Pods. Readiness, liveness and resource declarations serve different purposes.

## Topics in this module
- Pods & Deployments
- Probes & rollout
- Requests & limits

## Guided practice
Draft a Deployment with resource requests and probes and explain what happens when one replica is replaced.

For this topic, focus your notes on **Probes & rollout**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for probes & rollout. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does probes & rollout solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Kubernetes documentation](https://kubernetes.io/docs/concepts/)
`,html:`<h3 id="theory-probes-rollout">Probes &amp; rollout</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand probes &amp; rollout as part of Kubernetes: workloads.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Controllers manage replaceable Pods. Readiness, liveness and resource declarations serve different purposes.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Pods &amp; Deployments</li>
<li>Probes &amp; rollout</li>
<li>Requests &amp; limits</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a Deployment with resource requests and probes and explain what happens when one replica is replaced.</p>
<p>For this topic, focus your notes on <strong>Probes &amp; rollout</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for probes &amp; rollout. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does probes &amp; rollout solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://kubernetes.io/docs/concepts/" target="_blank" rel="noopener noreferrer">Kubernetes documentation</a></p>
`,headings:[{id:"theory-probes-rollout",label:"Probes & rollout",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c9_m2_l2",sourceHash:"f339bf017354e14e0d23fd62ca1ec163d8010e5ccb2175ae456076fd7d19dd45"},"m02/p3/s1":{markdown:`# Requests & limits

## Learning goal
Understand requests & limits as part of Kubernetes: workloads.

## Core concepts
Controllers manage replaceable Pods. Readiness, liveness and resource declarations serve different purposes.

## Topics in this module
- Pods & Deployments
- Probes & rollout
- Requests & limits

## Guided practice
Draft a Deployment with resource requests and probes and explain what happens when one replica is replaced.

For this topic, focus your notes on **Requests & limits**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for requests & limits. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does requests & limits solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Kubernetes documentation](https://kubernetes.io/docs/concepts/)
`,html:`<h3 id="theory-requests-limits">Requests &amp; limits</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand requests &amp; limits as part of Kubernetes: workloads.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Controllers manage replaceable Pods. Readiness, liveness and resource declarations serve different purposes.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Pods &amp; Deployments</li>
<li>Probes &amp; rollout</li>
<li>Requests &amp; limits</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a Deployment with resource requests and probes and explain what happens when one replica is replaced.</p>
<p>For this topic, focus your notes on <strong>Requests &amp; limits</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for requests &amp; limits. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does requests &amp; limits solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://kubernetes.io/docs/concepts/" target="_blank" rel="noopener noreferrer">Kubernetes documentation</a></p>
`,headings:[{id:"theory-requests-limits",label:"Requests & limits",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c9_m2_l3",sourceHash:"f99725c9f3e83e7af71c22f041ced4b8ed7add5ec773666e140dc6e8dc5405d5"},"m03/p1/s1":{markdown:`# Services & discovery

## Learning goal
Understand services & discovery as part of Kubernetes: application platform.

## Core concepts
Stable discovery, configuration and storage outlive individual Pods through distinct Kubernetes APIs.

## Topics in this module
- Services & discovery
- Configuration & secrets
- Persistent volumes

## Guided practice
Trace traffic from a Service to selected Pods and describe how the app gets configuration and durable data.

For this topic, focus your notes on **Services & discovery**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for services & discovery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does services & discovery solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Kubernetes documentation](https://kubernetes.io/docs/concepts/)
`,html:`<h3 id="theory-services-discovery">Services &amp; discovery</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand services &amp; discovery as part of Kubernetes: application platform.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Stable discovery, configuration and storage outlive individual Pods through distinct Kubernetes APIs.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Services &amp; discovery</li>
<li>Configuration &amp; secrets</li>
<li>Persistent volumes</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Trace traffic from a Service to selected Pods and describe how the app gets configuration and durable data.</p>
<p>For this topic, focus your notes on <strong>Services &amp; discovery</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for services &amp; discovery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does services &amp; discovery solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://kubernetes.io/docs/concepts/" target="_blank" rel="noopener noreferrer">Kubernetes documentation</a></p>
`,headings:[{id:"theory-services-discovery",label:"Services & discovery",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c9_m3_l1",sourceHash:"bbc6e562a269a43c85a19b324ff37336274b3817ca34f7d7097a492ad574918b"},"m03/p2/s1":{markdown:`# Configuration & secrets

## Learning goal
Understand configuration & secrets as part of Kubernetes: application platform.

## Core concepts
Stable discovery, configuration and storage outlive individual Pods through distinct Kubernetes APIs.

## Topics in this module
- Services & discovery
- Configuration & secrets
- Persistent volumes

## Guided practice
Trace traffic from a Service to selected Pods and describe how the app gets configuration and durable data.

For this topic, focus your notes on **Configuration & secrets**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for configuration & secrets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does configuration & secrets solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Kubernetes documentation](https://kubernetes.io/docs/concepts/)
`,html:`<h3 id="theory-configuration-secrets">Configuration &amp; secrets</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand configuration &amp; secrets as part of Kubernetes: application platform.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Stable discovery, configuration and storage outlive individual Pods through distinct Kubernetes APIs.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Services &amp; discovery</li>
<li>Configuration &amp; secrets</li>
<li>Persistent volumes</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Trace traffic from a Service to selected Pods and describe how the app gets configuration and durable data.</p>
<p>For this topic, focus your notes on <strong>Configuration &amp; secrets</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for configuration &amp; secrets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does configuration &amp; secrets solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://kubernetes.io/docs/concepts/" target="_blank" rel="noopener noreferrer">Kubernetes documentation</a></p>
`,headings:[{id:"theory-configuration-secrets",label:"Configuration & secrets",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c9_m3_l2",sourceHash:"e817f7f7675a33a74ce4563363c6ead2235200bbcdd93d541ecac208d6eb63b4"},"m03/p3/s1":{markdown:`# Persistent volumes

## Learning goal
Understand persistent volumes as part of Kubernetes: application platform.

## Core concepts
Stable discovery, configuration and storage outlive individual Pods through distinct Kubernetes APIs.

## Topics in this module
- Services & discovery
- Configuration & secrets
- Persistent volumes

## Guided practice
Trace traffic from a Service to selected Pods and describe how the app gets configuration and durable data.

For this topic, focus your notes on **Persistent volumes**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for persistent volumes. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does persistent volumes solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Kubernetes documentation](https://kubernetes.io/docs/concepts/)
`,html:`<h3 id="theory-persistent-volumes">Persistent volumes</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand persistent volumes as part of Kubernetes: application platform.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Stable discovery, configuration and storage outlive individual Pods through distinct Kubernetes APIs.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Services &amp; discovery</li>
<li>Configuration &amp; secrets</li>
<li>Persistent volumes</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Trace traffic from a Service to selected Pods and describe how the app gets configuration and durable data.</p>
<p>For this topic, focus your notes on <strong>Persistent volumes</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for persistent volumes. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does persistent volumes solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://kubernetes.io/docs/concepts/" target="_blank" rel="noopener noreferrer">Kubernetes documentation</a></p>
`,headings:[{id:"theory-persistent-volumes",label:"Persistent volumes",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c9_m3_l3",sourceHash:"2c7b83b9c121b15b2303b49d105de62a5a2102e14b089d63728d0aca71f700e3"},"m04/p1/s1":{markdown:`# RBAC & policies

## Learning goal
Understand rbac & policies as part of Kubernetes: operations.

## Core concepts
Troubleshoot desired state, scheduling, image startup, probes and service selection in order.

## Topics in this module
- RBAC & policies
- Events & troubleshooting
- Cluster application capstone

## Guided practice
Deploy a small local app and collect rollout status, events, logs and a tested rollback plan.

For this topic, focus your notes on **RBAC & policies**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rbac & policies. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does rbac & policies solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Kubernetes documentation](https://kubernetes.io/docs/concepts/)
`,html:`<h3 id="theory-rbac-policies">RBAC &amp; policies</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand rbac &amp; policies as part of Kubernetes: operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Troubleshoot desired state, scheduling, image startup, probes and service selection in order.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>RBAC &amp; policies</li>
<li>Events &amp; troubleshooting</li>
<li>Cluster application capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Deploy a small local app and collect rollout status, events, logs and a tested rollback plan.</p>
<p>For this topic, focus your notes on <strong>RBAC &amp; policies</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rbac &amp; policies. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does rbac &amp; policies solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://kubernetes.io/docs/concepts/" target="_blank" rel="noopener noreferrer">Kubernetes documentation</a></p>
`,headings:[{id:"theory-rbac-policies",label:"RBAC & policies",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c9_m4_l1",sourceHash:"a713e28ca8051f4922d6183433de2731f8a71337177e5ac2792b017a63c42c98"},"m04/p2/s1":{markdown:`# Events & troubleshooting

## Learning goal
Understand events & troubleshooting as part of Kubernetes: operations.

## Core concepts
Troubleshoot desired state, scheduling, image startup, probes and service selection in order.

## Topics in this module
- RBAC & policies
- Events & troubleshooting
- Cluster application capstone

## Guided practice
Deploy a small local app and collect rollout status, events, logs and a tested rollback plan.

For this topic, focus your notes on **Events & troubleshooting**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for events & troubleshooting. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does events & troubleshooting solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Kubernetes documentation](https://kubernetes.io/docs/concepts/)
`,html:`<h3 id="theory-events-troubleshooting">Events &amp; troubleshooting</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand events &amp; troubleshooting as part of Kubernetes: operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Troubleshoot desired state, scheduling, image startup, probes and service selection in order.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>RBAC &amp; policies</li>
<li>Events &amp; troubleshooting</li>
<li>Cluster application capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Deploy a small local app and collect rollout status, events, logs and a tested rollback plan.</p>
<p>For this topic, focus your notes on <strong>Events &amp; troubleshooting</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for events &amp; troubleshooting. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does events &amp; troubleshooting solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://kubernetes.io/docs/concepts/" target="_blank" rel="noopener noreferrer">Kubernetes documentation</a></p>
`,headings:[{id:"theory-events-troubleshooting",label:"Events & troubleshooting",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c9_m4_l2",sourceHash:"602bba3f21b42192d7d259ae7bfc727fd649bbfb90c5aa3b9bd8113e0ff131de"},"m04/p3/s1":{markdown:`# Cluster application capstone

## Learning goal
Understand cluster application capstone as part of Kubernetes: operations.

## Core concepts
Troubleshoot desired state, scheduling, image startup, probes and service selection in order.

## Topics in this module
- RBAC & policies
- Events & troubleshooting
- Cluster application capstone

## Guided practice
Deploy a small local app and collect rollout status, events, logs and a tested rollback plan.

For this topic, focus your notes on **Cluster application capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for cluster application capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does cluster application capstone solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Kubernetes documentation](https://kubernetes.io/docs/concepts/)
`,html:`<h3 id="theory-cluster-application-capstone">Cluster application capstone</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand cluster application capstone as part of Kubernetes: operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Troubleshoot desired state, scheduling, image startup, probes and service selection in order.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>RBAC &amp; policies</li>
<li>Events &amp; troubleshooting</li>
<li>Cluster application capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Deploy a small local app and collect rollout status, events, logs and a tested rollback plan.</p>
<p>For this topic, focus your notes on <strong>Cluster application capstone</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for cluster application capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does cluster application capstone solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://kubernetes.io/docs/concepts/" target="_blank" rel="noopener noreferrer">Kubernetes documentation</a></p>
`,headings:[{id:"theory-cluster-application-capstone",label:"Cluster application capstone",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c9_m4_l3",sourceHash:"46291c82296f8296a9ad2b8776df1a2cdeba6cbb2c8534bd7147d1bfe121e12a"}},n=[{route:"m01/p1/s1",title:"Control plane & nodes",body:"# Control plane & nodes ## Learning goal Understand control plane & nodes as part of Kubernetes: cluster model. ## Core concepts Kubernetes reconciles desired objects against cluster state. A context selects the cluster/user/namespace used by kubectl. ## Topics in this module - Control plane & nodes - Objects & namespaces - kubectl contexts ## Guided practice On a local training cluster, verify the current context and inventory nodes and namespaces without touching a workplace cluster. For this topic, focus your notes on **Control plane & nodes**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for control plane & nodes. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does control plane & nodes solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Kubernetes documentation](https://kubernetes.io/docs/concepts/)"},{route:"m01/p2/s1",title:"Objects & namespaces",body:"# Objects & namespaces ## Learning goal Understand objects & namespaces as part of Kubernetes: cluster model. ## Core concepts Kubernetes reconciles desired objects against cluster state. A context selects the cluster/user/namespace used by kubectl. ## Topics in this module - Control plane & nodes - Objects & namespaces - kubectl contexts ## Guided practice On a local training cluster, verify the current context and inventory nodes and namespaces without touching a workplace cluster. For this topic, focus your notes on **Objects & namespaces**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for objects & namespaces. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does objects & namespaces solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Kubernetes documentation](https://kubernetes.io/docs/concepts/)"},{route:"m01/p3/s1",title:"kubectl contexts",body:"# kubectl contexts ## Learning goal Understand kubectl contexts as part of Kubernetes: cluster model. ## Core concepts Kubernetes reconciles desired objects against cluster state. A context selects the cluster/user/namespace used by kubectl. ## Topics in this module - Control plane & nodes - Objects & namespaces - kubectl contexts ## Guided practice On a local training cluster, verify the current context and inventory nodes and namespaces without touching a workplace cluster. For this topic, focus your notes on **kubectl contexts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for kubectl contexts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does kubectl contexts solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Kubernetes documentation](https://kubernetes.io/docs/concepts/)"},{route:"m02/p1/s1",title:"Pods & Deployments",body:"# Pods & Deployments ## Learning goal Understand pods & deployments as part of Kubernetes: workloads. ## Core concepts Controllers manage replaceable Pods. Readiness, liveness and resource declarations serve different purposes. ## Topics in this module - Pods & Deployments - Probes & rollout - Requests & limits ## Guided practice Draft a Deployment with resource requests and probes and explain what happens when one replica is replaced. For this topic, focus your notes on **Pods & Deployments**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for pods & deployments. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does pods & deployments solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Kubernetes documentation](https://kubernetes.io/docs/concepts/)"},{route:"m02/p2/s1",title:"Probes & rollout",body:"# Probes & rollout ## Learning goal Understand probes & rollout as part of Kubernetes: workloads. ## Core concepts Controllers manage replaceable Pods. Readiness, liveness and resource declarations serve different purposes. ## Topics in this module - Pods & Deployments - Probes & rollout - Requests & limits ## Guided practice Draft a Deployment with resource requests and probes and explain what happens when one replica is replaced. For this topic, focus your notes on **Probes & rollout**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for probes & rollout. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does probes & rollout solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Kubernetes documentation](https://kubernetes.io/docs/concepts/)"},{route:"m02/p3/s1",title:"Requests & limits",body:"# Requests & limits ## Learning goal Understand requests & limits as part of Kubernetes: workloads. ## Core concepts Controllers manage replaceable Pods. Readiness, liveness and resource declarations serve different purposes. ## Topics in this module - Pods & Deployments - Probes & rollout - Requests & limits ## Guided practice Draft a Deployment with resource requests and probes and explain what happens when one replica is replaced. For this topic, focus your notes on **Requests & limits**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for requests & limits. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does requests & limits solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Kubernetes documentation](https://kubernetes.io/docs/concepts/)"},{route:"m03/p1/s1",title:"Services & discovery",body:"# Services & discovery ## Learning goal Understand services & discovery as part of Kubernetes: application platform. ## Core concepts Stable discovery, configuration and storage outlive individual Pods through distinct Kubernetes APIs. ## Topics in this module - Services & discovery - Configuration & secrets - Persistent volumes ## Guided practice Trace traffic from a Service to selected Pods and describe how the app gets configuration and durable data. For this topic, focus your notes on **Services & discovery**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for services & discovery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does services & discovery solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Kubernetes documentation](https://kubernetes.io/docs/concepts/)"},{route:"m03/p2/s1",title:"Configuration & secrets",body:"# Configuration & secrets ## Learning goal Understand configuration & secrets as part of Kubernetes: application platform. ## Core concepts Stable discovery, configuration and storage outlive individual Pods through distinct Kubernetes APIs. ## Topics in this module - Services & discovery - Configuration & secrets - Persistent volumes ## Guided practice Trace traffic from a Service to selected Pods and describe how the app gets configuration and durable data. For this topic, focus your notes on **Configuration & secrets**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for configuration & secrets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does configuration & secrets solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Kubernetes documentation](https://kubernetes.io/docs/concepts/)"},{route:"m03/p3/s1",title:"Persistent volumes",body:"# Persistent volumes ## Learning goal Understand persistent volumes as part of Kubernetes: application platform. ## Core concepts Stable discovery, configuration and storage outlive individual Pods through distinct Kubernetes APIs. ## Topics in this module - Services & discovery - Configuration & secrets - Persistent volumes ## Guided practice Trace traffic from a Service to selected Pods and describe how the app gets configuration and durable data. For this topic, focus your notes on **Persistent volumes**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for persistent volumes. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does persistent volumes solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Kubernetes documentation](https://kubernetes.io/docs/concepts/)"},{route:"m04/p1/s1",title:"RBAC & policies",body:"# RBAC & policies ## Learning goal Understand rbac & policies as part of Kubernetes: operations. ## Core concepts Troubleshoot desired state, scheduling, image startup, probes and service selection in order. ## Topics in this module - RBAC & policies - Events & troubleshooting - Cluster application capstone ## Guided practice Deploy a small local app and collect rollout status, events, logs and a tested rollback plan. For this topic, focus your notes on **RBAC & policies**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rbac & policies. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does rbac & policies solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Kubernetes documentation](https://kubernetes.io/docs/concepts/)"},{route:"m04/p2/s1",title:"Events & troubleshooting",body:"# Events & troubleshooting ## Learning goal Understand events & troubleshooting as part of Kubernetes: operations. ## Core concepts Troubleshoot desired state, scheduling, image startup, probes and service selection in order. ## Topics in this module - RBAC & policies - Events & troubleshooting - Cluster application capstone ## Guided practice Deploy a small local app and collect rollout status, events, logs and a tested rollback plan. For this topic, focus your notes on **Events & troubleshooting**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for events & troubleshooting. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does events & troubleshooting solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Kubernetes documentation](https://kubernetes.io/docs/concepts/)"},{route:"m04/p3/s1",title:"Cluster application capstone",body:"# Cluster application capstone ## Learning goal Understand cluster application capstone as part of Kubernetes: operations. ## Core concepts Troubleshoot desired state, scheduling, image startup, probes and service selection in order. ## Topics in this module - RBAC & policies - Events & troubleshooting - Cluster application capstone ## Guided practice Deploy a small local app and collect rollout status, events, logs and a tested rollback plan. For this topic, focus your notes on **Cluster application capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for cluster application capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does cluster application capstone solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Kubernetes documentation](https://kubernetes.io/docs/concepts/)"}],t={modules:e,pages:o,search:n};export{t as default,e as modules,o as pages,n as search};
