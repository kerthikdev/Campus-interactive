const e=[{id:"m01",number:1,title:"Mesh foundations",parts:[{id:"p1",title:"Data and control plane",topics:[{route:"m01/p1/s1",title:"Data and control plane",words:199,minutes:2}]},{id:"p2",title:"Proxies & identity",topics:[{route:"m01/p2/s1",title:"Proxies & identity",words:194,minutes:2}]},{id:"p3",title:"When a mesh helps",topics:[{route:"m01/p3/s1",title:"When a mesh helps",words:199,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Traffic management",parts:[{id:"p1",title:"Routing & subsets",topics:[{route:"m02/p1/s1",title:"Routing & subsets",words:191,minutes:2}]},{id:"p2",title:"Timeouts & retries",topics:[{route:"m02/p2/s1",title:"Timeouts & retries",words:191,minutes:2}]},{id:"p3",title:"Progressive traffic",topics:[{route:"m02/p3/s1",title:"Progressive traffic",words:186,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Service security",parts:[{id:"p1",title:"mTLS identity",topics:[{route:"m03/p1/s1",title:"mTLS identity",words:188,minutes:2}]},{id:"p2",title:"Authorization policies",topics:[{route:"m03/p2/s1",title:"Authorization policies",words:188,minutes:2}]},{id:"p3",title:"Certificate lifecycle",topics:[{route:"m03/p3/s1",title:"Certificate lifecycle",words:188,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Mesh operations",parts:[{id:"p1",title:"Telemetry & overhead",topics:[{route:"m04/p1/s1",title:"Telemetry & overhead",words:198,minutes:2}]},{id:"p2",title:"Failure isolation",topics:[{route:"m04/p2/s1",title:"Failure isolation",words:193,minutes:2}]},{id:"p3",title:"Mesh capstone",topics:[{route:"m04/p3/s1",title:"Mesh capstone",words:193,minutes:2}]}],topics:3,minutes:4}],i={"m01/p1/s1":{markdown:`# Data and control plane

## Learning goal
Understand data and control plane as part of Service Mesh: mesh foundations.

## Core concepts
A mesh provides service-to-service capabilities through its selected data-plane architecture. Benefits must justify resource and operational overhead.

## Topics in this module
- Data and control plane
- Proxies & identity
- When a mesh helps

## Guided practice
Explain the difference between ingress, service networking and an application-layer mesh.

For this topic, focus your notes on **Data and control plane**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for data and control plane. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does data and control plane solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Service Mesh documentation](https://istio.io/latest/docs/concepts/)
`,html:`<h3 id="theory-data-and-control-plane">Data and control plane</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand data and control plane as part of Service Mesh: mesh foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A mesh provides service-to-service capabilities through its selected data-plane architecture. Benefits must justify resource and operational overhead.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Data and control plane</li>
<li>Proxies &amp; identity</li>
<li>When a mesh helps</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Explain the difference between ingress, service networking and an application-layer mesh.</p>
<p>For this topic, focus your notes on <strong>Data and control plane</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for data and control plane. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does data and control plane solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://istio.io/latest/docs/concepts/" target="_blank" rel="noopener noreferrer">Service Mesh documentation</a></p>
`,headings:[{id:"theory-data-and-control-plane",label:"Data and control plane",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c19_m1_l1",sourceHash:"d7ee1d315512e88ff930bf38c21b13d2ee577e6de12d9a2945aa64c69d808a06"},"m01/p2/s1":{markdown:`# Proxies & identity

## Learning goal
Understand proxies & identity as part of Service Mesh: mesh foundations.

## Core concepts
A mesh provides service-to-service capabilities through its selected data-plane architecture. Benefits must justify resource and operational overhead.

## Topics in this module
- Data and control plane
- Proxies & identity
- When a mesh helps

## Guided practice
Explain the difference between ingress, service networking and an application-layer mesh.

For this topic, focus your notes on **Proxies & identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for proxies & identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does proxies & identity solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Service Mesh documentation](https://istio.io/latest/docs/concepts/)
`,html:`<h3 id="theory-proxies-identity">Proxies &amp; identity</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand proxies &amp; identity as part of Service Mesh: mesh foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A mesh provides service-to-service capabilities through its selected data-plane architecture. Benefits must justify resource and operational overhead.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Data and control plane</li>
<li>Proxies &amp; identity</li>
<li>When a mesh helps</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Explain the difference between ingress, service networking and an application-layer mesh.</p>
<p>For this topic, focus your notes on <strong>Proxies &amp; identity</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for proxies &amp; identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does proxies &amp; identity solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://istio.io/latest/docs/concepts/" target="_blank" rel="noopener noreferrer">Service Mesh documentation</a></p>
`,headings:[{id:"theory-proxies-identity",label:"Proxies & identity",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c19_m1_l2",sourceHash:"f6db38606947bcb005476c46b47afd9ce490ae8759bc10bfe38569391d3ec502"},"m01/p3/s1":{markdown:`# When a mesh helps

## Learning goal
Understand when a mesh helps as part of Service Mesh: mesh foundations.

## Core concepts
A mesh provides service-to-service capabilities through its selected data-plane architecture. Benefits must justify resource and operational overhead.

## Topics in this module
- Data and control plane
- Proxies & identity
- When a mesh helps

## Guided practice
Explain the difference between ingress, service networking and an application-layer mesh.

For this topic, focus your notes on **When a mesh helps**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for when a mesh helps. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does when a mesh helps solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Service Mesh documentation](https://istio.io/latest/docs/concepts/)
`,html:`<h3 id="theory-when-a-mesh-helps">When a mesh helps</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand when a mesh helps as part of Service Mesh: mesh foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A mesh provides service-to-service capabilities through its selected data-plane architecture. Benefits must justify resource and operational overhead.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Data and control plane</li>
<li>Proxies &amp; identity</li>
<li>When a mesh helps</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Explain the difference between ingress, service networking and an application-layer mesh.</p>
<p>For this topic, focus your notes on <strong>When a mesh helps</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for when a mesh helps. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does when a mesh helps solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://istio.io/latest/docs/concepts/" target="_blank" rel="noopener noreferrer">Service Mesh documentation</a></p>
`,headings:[{id:"theory-when-a-mesh-helps",label:"When a mesh helps",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c19_m1_l3",sourceHash:"9550b0f8362b078aa209842930be413ca6659dee3ee1c5d073ddc7d5b71ac4be"},"m02/p1/s1":{markdown:`# Routing & subsets

## Learning goal
Understand routing & subsets as part of Service Mesh: traffic management.

## Core concepts
Timeout and retry policy must fit application behavior; retries can amplify load and duplicate effects.

## Topics in this module
- Routing & subsets
- Timeouts & retries
- Progressive traffic

## Guided practice
Design a canary routing plan with success criteria and a clearly bounded rollback.

For this topic, focus your notes on **Routing & subsets**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for routing & subsets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does routing & subsets solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Service Mesh documentation](https://istio.io/latest/docs/concepts/)
`,html:`<h3 id="theory-routing-subsets">Routing &amp; subsets</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand routing &amp; subsets as part of Service Mesh: traffic management.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Timeout and retry policy must fit application behavior; retries can amplify load and duplicate effects.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Routing &amp; subsets</li>
<li>Timeouts &amp; retries</li>
<li>Progressive traffic</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a canary routing plan with success criteria and a clearly bounded rollback.</p>
<p>For this topic, focus your notes on <strong>Routing &amp; subsets</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for routing &amp; subsets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does routing &amp; subsets solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://istio.io/latest/docs/concepts/" target="_blank" rel="noopener noreferrer">Service Mesh documentation</a></p>
`,headings:[{id:"theory-routing-subsets",label:"Routing & subsets",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c19_m2_l1",sourceHash:"95a26a19f555d767e25747a18e998c48ea015bb9b741d96d33faa0275e6f2dad"},"m02/p2/s1":{markdown:`# Timeouts & retries

## Learning goal
Understand timeouts & retries as part of Service Mesh: traffic management.

## Core concepts
Timeout and retry policy must fit application behavior; retries can amplify load and duplicate effects.

## Topics in this module
- Routing & subsets
- Timeouts & retries
- Progressive traffic

## Guided practice
Design a canary routing plan with success criteria and a clearly bounded rollback.

For this topic, focus your notes on **Timeouts & retries**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for timeouts & retries. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does timeouts & retries solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Service Mesh documentation](https://istio.io/latest/docs/concepts/)
`,html:`<h3 id="theory-timeouts-retries">Timeouts &amp; retries</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand timeouts &amp; retries as part of Service Mesh: traffic management.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Timeout and retry policy must fit application behavior; retries can amplify load and duplicate effects.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Routing &amp; subsets</li>
<li>Timeouts &amp; retries</li>
<li>Progressive traffic</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a canary routing plan with success criteria and a clearly bounded rollback.</p>
<p>For this topic, focus your notes on <strong>Timeouts &amp; retries</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for timeouts &amp; retries. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does timeouts &amp; retries solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://istio.io/latest/docs/concepts/" target="_blank" rel="noopener noreferrer">Service Mesh documentation</a></p>
`,headings:[{id:"theory-timeouts-retries",label:"Timeouts & retries",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c19_m2_l2",sourceHash:"834bc769c5e7e9e6660aabd46167c0e02ad6ddaf6b18402455c8470f61035945"},"m02/p3/s1":{markdown:`# Progressive traffic

## Learning goal
Understand progressive traffic as part of Service Mesh: traffic management.

## Core concepts
Timeout and retry policy must fit application behavior; retries can amplify load and duplicate effects.

## Topics in this module
- Routing & subsets
- Timeouts & retries
- Progressive traffic

## Guided practice
Design a canary routing plan with success criteria and a clearly bounded rollback.

For this topic, focus your notes on **Progressive traffic**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for progressive traffic. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does progressive traffic solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Service Mesh documentation](https://istio.io/latest/docs/concepts/)
`,html:`<h3 id="theory-progressive-traffic">Progressive traffic</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand progressive traffic as part of Service Mesh: traffic management.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Timeout and retry policy must fit application behavior; retries can amplify load and duplicate effects.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Routing &amp; subsets</li>
<li>Timeouts &amp; retries</li>
<li>Progressive traffic</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a canary routing plan with success criteria and a clearly bounded rollback.</p>
<p>For this topic, focus your notes on <strong>Progressive traffic</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for progressive traffic. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does progressive traffic solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://istio.io/latest/docs/concepts/" target="_blank" rel="noopener noreferrer">Service Mesh documentation</a></p>
`,headings:[{id:"theory-progressive-traffic",label:"Progressive traffic",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c19_m2_l3",sourceHash:"bc303e1766ae64d1920abd8a164a7e79c3aad1789650930b3c44a6266a1d01f3"},"m03/p1/s1":{markdown:`# mTLS identity

## Learning goal
Understand mtls identity as part of Service Mesh: service security.

## Core concepts
Transport identity and authorization are distinct. Verify enforcement and certificate lifecycle rather than assuming encryption implies permission.

## Topics in this module
- mTLS identity
- Authorization policies
- Certificate lifecycle

## Guided practice
Describe which service identity may call a private endpoint and how denied access is observed.

For this topic, focus your notes on **mTLS identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for mtls identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does mtls identity solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Service Mesh documentation](https://istio.io/latest/docs/concepts/)
`,html:`<h3 id="theory-mtls-identity">mTLS identity</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand mtls identity as part of Service Mesh: service security.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Transport identity and authorization are distinct. Verify enforcement and certificate lifecycle rather than assuming encryption implies permission.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>mTLS identity</li>
<li>Authorization policies</li>
<li>Certificate lifecycle</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Describe which service identity may call a private endpoint and how denied access is observed.</p>
<p>For this topic, focus your notes on <strong>mTLS identity</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for mtls identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does mtls identity solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://istio.io/latest/docs/concepts/" target="_blank" rel="noopener noreferrer">Service Mesh documentation</a></p>
`,headings:[{id:"theory-mtls-identity",label:"mTLS identity",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c19_m3_l1",sourceHash:"4de53f64d7423c4a2424e594acd64aad9d8ee62978d9499b6fc3e2363e2adc83"},"m03/p2/s1":{markdown:`# Authorization policies

## Learning goal
Understand authorization policies as part of Service Mesh: service security.

## Core concepts
Transport identity and authorization are distinct. Verify enforcement and certificate lifecycle rather than assuming encryption implies permission.

## Topics in this module
- mTLS identity
- Authorization policies
- Certificate lifecycle

## Guided practice
Describe which service identity may call a private endpoint and how denied access is observed.

For this topic, focus your notes on **Authorization policies**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for authorization policies. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does authorization policies solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Service Mesh documentation](https://istio.io/latest/docs/concepts/)
`,html:`<h3 id="theory-authorization-policies">Authorization policies</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand authorization policies as part of Service Mesh: service security.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Transport identity and authorization are distinct. Verify enforcement and certificate lifecycle rather than assuming encryption implies permission.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>mTLS identity</li>
<li>Authorization policies</li>
<li>Certificate lifecycle</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Describe which service identity may call a private endpoint and how denied access is observed.</p>
<p>For this topic, focus your notes on <strong>Authorization policies</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for authorization policies. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does authorization policies solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://istio.io/latest/docs/concepts/" target="_blank" rel="noopener noreferrer">Service Mesh documentation</a></p>
`,headings:[{id:"theory-authorization-policies",label:"Authorization policies",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c19_m3_l2",sourceHash:"2660cfb797f3b5d8b703244c78258b3f65cbb2d0d67e372f7da6ee9ca11ec603"},"m03/p3/s1":{markdown:`# Certificate lifecycle

## Learning goal
Understand certificate lifecycle as part of Service Mesh: service security.

## Core concepts
Transport identity and authorization are distinct. Verify enforcement and certificate lifecycle rather than assuming encryption implies permission.

## Topics in this module
- mTLS identity
- Authorization policies
- Certificate lifecycle

## Guided practice
Describe which service identity may call a private endpoint and how denied access is observed.

For this topic, focus your notes on **Certificate lifecycle**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for certificate lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does certificate lifecycle solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Service Mesh documentation](https://istio.io/latest/docs/concepts/)
`,html:`<h3 id="theory-certificate-lifecycle">Certificate lifecycle</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand certificate lifecycle as part of Service Mesh: service security.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Transport identity and authorization are distinct. Verify enforcement and certificate lifecycle rather than assuming encryption implies permission.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>mTLS identity</li>
<li>Authorization policies</li>
<li>Certificate lifecycle</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Describe which service identity may call a private endpoint and how denied access is observed.</p>
<p>For this topic, focus your notes on <strong>Certificate lifecycle</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for certificate lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does certificate lifecycle solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://istio.io/latest/docs/concepts/" target="_blank" rel="noopener noreferrer">Service Mesh documentation</a></p>
`,headings:[{id:"theory-certificate-lifecycle",label:"Certificate lifecycle",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c19_m3_l3",sourceHash:"1a5c51201e098f9dbad20a15daf7784b28f8cfb088401c16d46bf7b646120802"},"m04/p1/s1":{markdown:`# Telemetry & overhead

## Learning goal
Understand telemetry & overhead as part of Service Mesh: mesh operations.

## Core concepts
Debug application, proxy and control-plane state independently. A mesh does not replace application observability or sound network design.

## Topics in this module
- Telemetry & overhead
- Failure isolation
- Mesh capstone

## Guided practice
Use a local training architecture to document one route failure and one authorization denial without weakening shared policy.

For this topic, focus your notes on **Telemetry & overhead**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for telemetry & overhead. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does telemetry & overhead solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Service Mesh documentation](https://istio.io/latest/docs/concepts/)
`,html:`<h3 id="theory-telemetry-overhead">Telemetry &amp; overhead</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand telemetry &amp; overhead as part of Service Mesh: mesh operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Debug application, proxy and control-plane state independently. A mesh does not replace application observability or sound network design.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Telemetry &amp; overhead</li>
<li>Failure isolation</li>
<li>Mesh capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Use a local training architecture to document one route failure and one authorization denial without weakening shared policy.</p>
<p>For this topic, focus your notes on <strong>Telemetry &amp; overhead</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for telemetry &amp; overhead. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does telemetry &amp; overhead solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://istio.io/latest/docs/concepts/" target="_blank" rel="noopener noreferrer">Service Mesh documentation</a></p>
`,headings:[{id:"theory-telemetry-overhead",label:"Telemetry & overhead",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c19_m4_l1",sourceHash:"e26f887a0af72c87e026e3f17db46554542a309a9dd306ee158618c3dce38c91"},"m04/p2/s1":{markdown:`# Failure isolation

## Learning goal
Understand failure isolation as part of Service Mesh: mesh operations.

## Core concepts
Debug application, proxy and control-plane state independently. A mesh does not replace application observability or sound network design.

## Topics in this module
- Telemetry & overhead
- Failure isolation
- Mesh capstone

## Guided practice
Use a local training architecture to document one route failure and one authorization denial without weakening shared policy.

For this topic, focus your notes on **Failure isolation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for failure isolation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does failure isolation solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Service Mesh documentation](https://istio.io/latest/docs/concepts/)
`,html:`<h3 id="theory-failure-isolation">Failure isolation</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand failure isolation as part of Service Mesh: mesh operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Debug application, proxy and control-plane state independently. A mesh does not replace application observability or sound network design.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Telemetry &amp; overhead</li>
<li>Failure isolation</li>
<li>Mesh capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Use a local training architecture to document one route failure and one authorization denial without weakening shared policy.</p>
<p>For this topic, focus your notes on <strong>Failure isolation</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for failure isolation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does failure isolation solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://istio.io/latest/docs/concepts/" target="_blank" rel="noopener noreferrer">Service Mesh documentation</a></p>
`,headings:[{id:"theory-failure-isolation",label:"Failure isolation",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c19_m4_l2",sourceHash:"b3143ee120d51dc20d82c3703bd5e5111a4bfad3dfa81dcb95c2c1053446de8d"},"m04/p3/s1":{markdown:`# Mesh capstone

## Learning goal
Understand mesh capstone as part of Service Mesh: mesh operations.

## Core concepts
Debug application, proxy and control-plane state independently. A mesh does not replace application observability or sound network design.

## Topics in this module
- Telemetry & overhead
- Failure isolation
- Mesh capstone

## Guided practice
Use a local training architecture to document one route failure and one authorization denial without weakening shared policy.

For this topic, focus your notes on **Mesh capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for mesh capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does mesh capstone solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Service Mesh documentation](https://istio.io/latest/docs/concepts/)
`,html:`<h3 id="theory-mesh-capstone">Mesh capstone</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand mesh capstone as part of Service Mesh: mesh operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Debug application, proxy and control-plane state independently. A mesh does not replace application observability or sound network design.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Telemetry &amp; overhead</li>
<li>Failure isolation</li>
<li>Mesh capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Use a local training architecture to document one route failure and one authorization denial without weakening shared policy.</p>
<p>For this topic, focus your notes on <strong>Mesh capstone</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for mesh capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does mesh capstone solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://istio.io/latest/docs/concepts/" target="_blank" rel="noopener noreferrer">Service Mesh documentation</a></p>
`,headings:[{id:"theory-mesh-capstone",label:"Mesh capstone",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c19_m4_l3",sourceHash:"2079d5602a723525f62c4201b83dcda4037fcfe71c90d5019d505ec156171b50"}},o=[{route:"m01/p1/s1",title:"Data and control plane",body:"# Data and control plane ## Learning goal Understand data and control plane as part of Service Mesh: mesh foundations. ## Core concepts A mesh provides service-to-service capabilities through its selected data-plane architecture. Benefits must justify resource and operational overhead. ## Topics in this module - Data and control plane - Proxies & identity - When a mesh helps ## Guided practice Explain the difference between ingress, service networking and an application-layer mesh. For this topic, focus your notes on **Data and control plane**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for data and control plane. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does data and control plane solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Service Mesh documentation](https://istio.io/latest/docs/concepts/)"},{route:"m01/p2/s1",title:"Proxies & identity",body:"# Proxies & identity ## Learning goal Understand proxies & identity as part of Service Mesh: mesh foundations. ## Core concepts A mesh provides service-to-service capabilities through its selected data-plane architecture. Benefits must justify resource and operational overhead. ## Topics in this module - Data and control plane - Proxies & identity - When a mesh helps ## Guided practice Explain the difference between ingress, service networking and an application-layer mesh. For this topic, focus your notes on **Proxies & identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for proxies & identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does proxies & identity solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Service Mesh documentation](https://istio.io/latest/docs/concepts/)"},{route:"m01/p3/s1",title:"When a mesh helps",body:"# When a mesh helps ## Learning goal Understand when a mesh helps as part of Service Mesh: mesh foundations. ## Core concepts A mesh provides service-to-service capabilities through its selected data-plane architecture. Benefits must justify resource and operational overhead. ## Topics in this module - Data and control plane - Proxies & identity - When a mesh helps ## Guided practice Explain the difference between ingress, service networking and an application-layer mesh. For this topic, focus your notes on **When a mesh helps**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for when a mesh helps. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does when a mesh helps solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Service Mesh documentation](https://istio.io/latest/docs/concepts/)"},{route:"m02/p1/s1",title:"Routing & subsets",body:"# Routing & subsets ## Learning goal Understand routing & subsets as part of Service Mesh: traffic management. ## Core concepts Timeout and retry policy must fit application behavior; retries can amplify load and duplicate effects. ## Topics in this module - Routing & subsets - Timeouts & retries - Progressive traffic ## Guided practice Design a canary routing plan with success criteria and a clearly bounded rollback. For this topic, focus your notes on **Routing & subsets**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for routing & subsets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does routing & subsets solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Service Mesh documentation](https://istio.io/latest/docs/concepts/)"},{route:"m02/p2/s1",title:"Timeouts & retries",body:"# Timeouts & retries ## Learning goal Understand timeouts & retries as part of Service Mesh: traffic management. ## Core concepts Timeout and retry policy must fit application behavior; retries can amplify load and duplicate effects. ## Topics in this module - Routing & subsets - Timeouts & retries - Progressive traffic ## Guided practice Design a canary routing plan with success criteria and a clearly bounded rollback. For this topic, focus your notes on **Timeouts & retries**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for timeouts & retries. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does timeouts & retries solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Service Mesh documentation](https://istio.io/latest/docs/concepts/)"},{route:"m02/p3/s1",title:"Progressive traffic",body:"# Progressive traffic ## Learning goal Understand progressive traffic as part of Service Mesh: traffic management. ## Core concepts Timeout and retry policy must fit application behavior; retries can amplify load and duplicate effects. ## Topics in this module - Routing & subsets - Timeouts & retries - Progressive traffic ## Guided practice Design a canary routing plan with success criteria and a clearly bounded rollback. For this topic, focus your notes on **Progressive traffic**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for progressive traffic. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does progressive traffic solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Service Mesh documentation](https://istio.io/latest/docs/concepts/)"},{route:"m03/p1/s1",title:"mTLS identity",body:"# mTLS identity ## Learning goal Understand mtls identity as part of Service Mesh: service security. ## Core concepts Transport identity and authorization are distinct. Verify enforcement and certificate lifecycle rather than assuming encryption implies permission. ## Topics in this module - mTLS identity - Authorization policies - Certificate lifecycle ## Guided practice Describe which service identity may call a private endpoint and how denied access is observed. For this topic, focus your notes on **mTLS identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for mtls identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does mtls identity solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Service Mesh documentation](https://istio.io/latest/docs/concepts/)"},{route:"m03/p2/s1",title:"Authorization policies",body:"# Authorization policies ## Learning goal Understand authorization policies as part of Service Mesh: service security. ## Core concepts Transport identity and authorization are distinct. Verify enforcement and certificate lifecycle rather than assuming encryption implies permission. ## Topics in this module - mTLS identity - Authorization policies - Certificate lifecycle ## Guided practice Describe which service identity may call a private endpoint and how denied access is observed. For this topic, focus your notes on **Authorization policies**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for authorization policies. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does authorization policies solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Service Mesh documentation](https://istio.io/latest/docs/concepts/)"},{route:"m03/p3/s1",title:"Certificate lifecycle",body:"# Certificate lifecycle ## Learning goal Understand certificate lifecycle as part of Service Mesh: service security. ## Core concepts Transport identity and authorization are distinct. Verify enforcement and certificate lifecycle rather than assuming encryption implies permission. ## Topics in this module - mTLS identity - Authorization policies - Certificate lifecycle ## Guided practice Describe which service identity may call a private endpoint and how denied access is observed. For this topic, focus your notes on **Certificate lifecycle**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for certificate lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does certificate lifecycle solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Service Mesh documentation](https://istio.io/latest/docs/concepts/)"},{route:"m04/p1/s1",title:"Telemetry & overhead",body:"# Telemetry & overhead ## Learning goal Understand telemetry & overhead as part of Service Mesh: mesh operations. ## Core concepts Debug application, proxy and control-plane state independently. A mesh does not replace application observability or sound network design. ## Topics in this module - Telemetry & overhead - Failure isolation - Mesh capstone ## Guided practice Use a local training architecture to document one route failure and one authorization denial without weakening shared policy. For this topic, focus your notes on **Telemetry & overhead**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for telemetry & overhead. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does telemetry & overhead solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Service Mesh documentation](https://istio.io/latest/docs/concepts/)"},{route:"m04/p2/s1",title:"Failure isolation",body:"# Failure isolation ## Learning goal Understand failure isolation as part of Service Mesh: mesh operations. ## Core concepts Debug application, proxy and control-plane state independently. A mesh does not replace application observability or sound network design. ## Topics in this module - Telemetry & overhead - Failure isolation - Mesh capstone ## Guided practice Use a local training architecture to document one route failure and one authorization denial without weakening shared policy. For this topic, focus your notes on **Failure isolation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for failure isolation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does failure isolation solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Service Mesh documentation](https://istio.io/latest/docs/concepts/)"},{route:"m04/p3/s1",title:"Mesh capstone",body:"# Mesh capstone ## Learning goal Understand mesh capstone as part of Service Mesh: mesh operations. ## Core concepts Debug application, proxy and control-plane state independently. A mesh does not replace application observability or sound network design. ## Topics in this module - Telemetry & overhead - Failure isolation - Mesh capstone ## Guided practice Use a local training architecture to document one route failure and one authorization denial without weakening shared policy. For this topic, focus your notes on **Mesh capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for mesh capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does mesh capstone solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Service Mesh documentation](https://istio.io/latest/docs/concepts/)"}],t={modules:e,pages:i,search:o};export{t as default,e as modules,i as pages,o as search};
