const e=[{id:"m01",number:1,title:"Log design",parts:[{id:"p1",title:"Structured events",topics:[{route:"m01/p1/s1",title:"Structured events",words:187,minutes:2}]},{id:"p2",title:"Severity & correlation",topics:[{route:"m01/p2/s1",title:"Severity & correlation",words:192,minutes:2}]},{id:"p3",title:"Sensitive data redaction",topics:[{route:"m01/p3/s1",title:"Sensitive data redaction",words:192,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Log pipeline",parts:[{id:"p1",title:"Collection & parsing",topics:[{route:"m02/p1/s1",title:"Collection & parsing",words:196,minutes:2}]},{id:"p2",title:"Storage & retention",topics:[{route:"m02/p2/s1",title:"Storage & retention",words:196,minutes:2}]},{id:"p3",title:"Queries & investigation",topics:[{route:"m02/p3/s1",title:"Queries & investigation",words:196,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Distributed tracing",parts:[{id:"p1",title:"Spans & parent context",topics:[{route:"m03/p1/s1",title:"Spans & parent context",words:196,minutes:2}]},{id:"p2",title:"Context propagation",topics:[{route:"m03/p2/s1",title:"Context propagation",words:186,minutes:2}]},{id:"p3",title:"Sampling",topics:[{route:"m03/p3/s1",title:"Sampling",words:181,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Incident workflow",parts:[{id:"p1",title:"Metrics-to-trace-to-log",topics:[{route:"m04/p1/s1",title:"Metrics-to-trace-to-log",words:178,minutes:1}]},{id:"p2",title:"Latency breakdown",topics:[{route:"m04/p2/s1",title:"Latency breakdown",words:183,minutes:2}]},{id:"p3",title:"Observability capstone",topics:[{route:"m04/p3/s1",title:"Observability capstone",words:183,minutes:2}]}],topics:3,minutes:4}],o={"m01/p1/s1":{markdown:`# Structured events

## Learning goal
Understand structured events as part of Logging & Tracing: log design.

## Core concepts
Structured logs need timestamps, context and stable fields. Avoid exposing secrets or unnecessary personal data.

## Topics in this module
- Structured events
- Severity & correlation
- Sensitive data redaction

## Guided practice
Design a JSON event schema for a request start, failure and completion.

For this topic, focus your notes on **Structured events**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for structured events. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does structured events solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Logging & Tracing documentation](https://opentelemetry.io/docs/)
`,html:`<h3 id="theory-structured-events">Structured events</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand structured events as part of Logging &amp; Tracing: log design.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Structured logs need timestamps, context and stable fields. Avoid exposing secrets or unnecessary personal data.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Structured events</li>
<li>Severity &amp; correlation</li>
<li>Sensitive data redaction</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a JSON event schema for a request start, failure and completion.</p>
<p>For this topic, focus your notes on <strong>Structured events</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for structured events. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does structured events solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://opentelemetry.io/docs/" target="_blank" rel="noopener noreferrer">Logging &amp; Tracing documentation</a></p>
`,headings:[{id:"theory-structured-events",label:"Structured events",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c15_m1_l1",sourceHash:"93e4801b717876daa028ef317686c83362669ae23a3db02f1d7d8f6746365830"},"m01/p2/s1":{markdown:`# Severity & correlation

## Learning goal
Understand severity & correlation as part of Logging & Tracing: log design.

## Core concepts
Structured logs need timestamps, context and stable fields. Avoid exposing secrets or unnecessary personal data.

## Topics in this module
- Structured events
- Severity & correlation
- Sensitive data redaction

## Guided practice
Design a JSON event schema for a request start, failure and completion.

For this topic, focus your notes on **Severity & correlation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for severity & correlation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does severity & correlation solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Logging & Tracing documentation](https://opentelemetry.io/docs/)
`,html:`<h3 id="theory-severity-correlation">Severity &amp; correlation</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand severity &amp; correlation as part of Logging &amp; Tracing: log design.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Structured logs need timestamps, context and stable fields. Avoid exposing secrets or unnecessary personal data.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Structured events</li>
<li>Severity &amp; correlation</li>
<li>Sensitive data redaction</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a JSON event schema for a request start, failure and completion.</p>
<p>For this topic, focus your notes on <strong>Severity &amp; correlation</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for severity &amp; correlation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does severity &amp; correlation solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://opentelemetry.io/docs/" target="_blank" rel="noopener noreferrer">Logging &amp; Tracing documentation</a></p>
`,headings:[{id:"theory-severity-correlation",label:"Severity & correlation",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c15_m1_l2",sourceHash:"557a778932c736cc857b139561726b10a6531e30404e7e02faed5f0025c5ff93"},"m01/p3/s1":{markdown:`# Sensitive data redaction

## Learning goal
Understand sensitive data redaction as part of Logging & Tracing: log design.

## Core concepts
Structured logs need timestamps, context and stable fields. Avoid exposing secrets or unnecessary personal data.

## Topics in this module
- Structured events
- Severity & correlation
- Sensitive data redaction

## Guided practice
Design a JSON event schema for a request start, failure and completion.

For this topic, focus your notes on **Sensitive data redaction**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sensitive data redaction. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does sensitive data redaction solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Logging & Tracing documentation](https://opentelemetry.io/docs/)
`,html:`<h3 id="theory-sensitive-data-redaction">Sensitive data redaction</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand sensitive data redaction as part of Logging &amp; Tracing: log design.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Structured logs need timestamps, context and stable fields. Avoid exposing secrets or unnecessary personal data.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Structured events</li>
<li>Severity &amp; correlation</li>
<li>Sensitive data redaction</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a JSON event schema for a request start, failure and completion.</p>
<p>For this topic, focus your notes on <strong>Sensitive data redaction</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sensitive data redaction. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does sensitive data redaction solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://opentelemetry.io/docs/" target="_blank" rel="noopener noreferrer">Logging &amp; Tracing documentation</a></p>
`,headings:[{id:"theory-sensitive-data-redaction",label:"Sensitive data redaction",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c15_m1_l3",sourceHash:"08d102b1725f94f641ecb2f1b86c8e74a5bd3207a40fdc1f83e7b7ed8bd5040f"},"m02/p1/s1":{markdown:`# Collection & parsing

## Learning goal
Understand collection & parsing as part of Logging & Tracing: log pipeline.

## Core concepts
Collection, indexing and retention are separate stages. Confirm what evidence is missing or delayed before drawing conclusions.

## Topics in this module
- Collection & parsing
- Storage & retention
- Queries & investigation

## Guided practice
Trace a synthetic event through a proposed collector-to-store pipeline and a bounded query.

For this topic, focus your notes on **Collection & parsing**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for collection & parsing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does collection & parsing solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Logging & Tracing documentation](https://opentelemetry.io/docs/)
`,html:`<h3 id="theory-collection-parsing">Collection &amp; parsing</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand collection &amp; parsing as part of Logging &amp; Tracing: log pipeline.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Collection, indexing and retention are separate stages. Confirm what evidence is missing or delayed before drawing conclusions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Collection &amp; parsing</li>
<li>Storage &amp; retention</li>
<li>Queries &amp; investigation</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Trace a synthetic event through a proposed collector-to-store pipeline and a bounded query.</p>
<p>For this topic, focus your notes on <strong>Collection &amp; parsing</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for collection &amp; parsing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does collection &amp; parsing solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://opentelemetry.io/docs/" target="_blank" rel="noopener noreferrer">Logging &amp; Tracing documentation</a></p>
`,headings:[{id:"theory-collection-parsing",label:"Collection & parsing",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c15_m2_l1",sourceHash:"f1f4aabbcdb37e6c0844b9829ec5bd0553ac9e11fd7b34eb345c745c2041ec64"},"m02/p2/s1":{markdown:`# Storage & retention

## Learning goal
Understand storage & retention as part of Logging & Tracing: log pipeline.

## Core concepts
Collection, indexing and retention are separate stages. Confirm what evidence is missing or delayed before drawing conclusions.

## Topics in this module
- Collection & parsing
- Storage & retention
- Queries & investigation

## Guided practice
Trace a synthetic event through a proposed collector-to-store pipeline and a bounded query.

For this topic, focus your notes on **Storage & retention**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for storage & retention. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does storage & retention solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Logging & Tracing documentation](https://opentelemetry.io/docs/)
`,html:`<h3 id="theory-storage-retention">Storage &amp; retention</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand storage &amp; retention as part of Logging &amp; Tracing: log pipeline.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Collection, indexing and retention are separate stages. Confirm what evidence is missing or delayed before drawing conclusions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Collection &amp; parsing</li>
<li>Storage &amp; retention</li>
<li>Queries &amp; investigation</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Trace a synthetic event through a proposed collector-to-store pipeline and a bounded query.</p>
<p>For this topic, focus your notes on <strong>Storage &amp; retention</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for storage &amp; retention. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does storage &amp; retention solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://opentelemetry.io/docs/" target="_blank" rel="noopener noreferrer">Logging &amp; Tracing documentation</a></p>
`,headings:[{id:"theory-storage-retention",label:"Storage & retention",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c15_m2_l2",sourceHash:"76aee4557e48f081310d8a210b5f12dd406f5060b660aeea9ee50d7f992ce271"},"m02/p3/s1":{markdown:`# Queries & investigation

## Learning goal
Understand queries & investigation as part of Logging & Tracing: log pipeline.

## Core concepts
Collection, indexing and retention are separate stages. Confirm what evidence is missing or delayed before drawing conclusions.

## Topics in this module
- Collection & parsing
- Storage & retention
- Queries & investigation

## Guided practice
Trace a synthetic event through a proposed collector-to-store pipeline and a bounded query.

For this topic, focus your notes on **Queries & investigation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for queries & investigation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does queries & investigation solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Logging & Tracing documentation](https://opentelemetry.io/docs/)
`,html:`<h3 id="theory-queries-investigation">Queries &amp; investigation</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand queries &amp; investigation as part of Logging &amp; Tracing: log pipeline.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Collection, indexing and retention are separate stages. Confirm what evidence is missing or delayed before drawing conclusions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Collection &amp; parsing</li>
<li>Storage &amp; retention</li>
<li>Queries &amp; investigation</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Trace a synthetic event through a proposed collector-to-store pipeline and a bounded query.</p>
<p>For this topic, focus your notes on <strong>Queries &amp; investigation</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for queries &amp; investigation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does queries &amp; investigation solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://opentelemetry.io/docs/" target="_blank" rel="noopener noreferrer">Logging &amp; Tracing documentation</a></p>
`,headings:[{id:"theory-queries-investigation",label:"Queries & investigation",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c15_m2_l3",sourceHash:"85304a7e29237046056098ec34e07a8100200b684fc49fb1f1339bcf87da7673"},"m03/p1/s1":{markdown:`# Spans & parent context

## Learning goal
Understand spans & parent context as part of Logging & Tracing: distributed tracing.

## Core concepts
Traces connect operations across boundaries using propagated context. Sampling affects which requests are visible.

## Topics in this module
- Spans & parent context
- Context propagation
- Sampling

## Guided practice
Draw spans for a client request across two services and one database call.

For this topic, focus your notes on **Spans & parent context**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for spans & parent context. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does spans & parent context solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Logging & Tracing documentation](https://opentelemetry.io/docs/)
`,html:`<h3 id="theory-spans-parent-context">Spans &amp; parent context</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand spans &amp; parent context as part of Logging &amp; Tracing: distributed tracing.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Traces connect operations across boundaries using propagated context. Sampling affects which requests are visible.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Spans &amp; parent context</li>
<li>Context propagation</li>
<li>Sampling</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draw spans for a client request across two services and one database call.</p>
<p>For this topic, focus your notes on <strong>Spans &amp; parent context</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for spans &amp; parent context. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does spans &amp; parent context solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://opentelemetry.io/docs/" target="_blank" rel="noopener noreferrer">Logging &amp; Tracing documentation</a></p>
`,headings:[{id:"theory-spans-parent-context",label:"Spans & parent context",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c15_m3_l1",sourceHash:"96c48ec5005d9dce2dc28505315ac4422d802796872583298e70ff9a4081b055"},"m03/p2/s1":{markdown:`# Context propagation

## Learning goal
Understand context propagation as part of Logging & Tracing: distributed tracing.

## Core concepts
Traces connect operations across boundaries using propagated context. Sampling affects which requests are visible.

## Topics in this module
- Spans & parent context
- Context propagation
- Sampling

## Guided practice
Draw spans for a client request across two services and one database call.

For this topic, focus your notes on **Context propagation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for context propagation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does context propagation solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Logging & Tracing documentation](https://opentelemetry.io/docs/)
`,html:`<h3 id="theory-context-propagation">Context propagation</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand context propagation as part of Logging &amp; Tracing: distributed tracing.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Traces connect operations across boundaries using propagated context. Sampling affects which requests are visible.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Spans &amp; parent context</li>
<li>Context propagation</li>
<li>Sampling</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draw spans for a client request across two services and one database call.</p>
<p>For this topic, focus your notes on <strong>Context propagation</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for context propagation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does context propagation solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://opentelemetry.io/docs/" target="_blank" rel="noopener noreferrer">Logging &amp; Tracing documentation</a></p>
`,headings:[{id:"theory-context-propagation",label:"Context propagation",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c15_m3_l2",sourceHash:"ec85ef51deb6456cd5274382c993b8101ce73fc0a64ca90020422435fbff64ec"},"m03/p3/s1":{markdown:`# Sampling

## Learning goal
Understand sampling as part of Logging & Tracing: distributed tracing.

## Core concepts
Traces connect operations across boundaries using propagated context. Sampling affects which requests are visible.

## Topics in this module
- Spans & parent context
- Context propagation
- Sampling

## Guided practice
Draw spans for a client request across two services and one database call.

For this topic, focus your notes on **Sampling**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sampling. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does sampling solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Logging & Tracing documentation](https://opentelemetry.io/docs/)
`,html:`<h3 id="theory-sampling">Sampling</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand sampling as part of Logging &amp; Tracing: distributed tracing.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Traces connect operations across boundaries using propagated context. Sampling affects which requests are visible.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Spans &amp; parent context</li>
<li>Context propagation</li>
<li>Sampling</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draw spans for a client request across two services and one database call.</p>
<p>For this topic, focus your notes on <strong>Sampling</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sampling. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does sampling solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://opentelemetry.io/docs/" target="_blank" rel="noopener noreferrer">Logging &amp; Tracing documentation</a></p>
`,headings:[{id:"theory-sampling",label:"Sampling",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c15_m3_l3",sourceHash:"73ba734c1f8867a836cc6af25ecd257f5b26fde77b6a947d0b96f5436396c768"},"m04/p1/s1":{markdown:`# Metrics-to-trace-to-log

## Learning goal
Understand metrics-to-trace-to-log as part of Logging & Tracing: incident workflow.

## Core concepts
Correlate evidence by time and request identity without assuming every correlation proves causation.

## Topics in this module
- Metrics-to-trace-to-log
- Latency breakdown
- Observability capstone

## Guided practice
Investigate an instructor-provided slow request fixture and write a timeline with evidence gaps.

For this topic, focus your notes on **Metrics-to-trace-to-log**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for metrics-to-trace-to-log. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does metrics-to-trace-to-log solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Logging & Tracing documentation](https://opentelemetry.io/docs/)
`,html:`<h3 id="theory-metrics-to-trace-to-log">Metrics-to-trace-to-log</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand metrics-to-trace-to-log as part of Logging &amp; Tracing: incident workflow.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Correlate evidence by time and request identity without assuming every correlation proves causation.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Metrics-to-trace-to-log</li>
<li>Latency breakdown</li>
<li>Observability capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Investigate an instructor-provided slow request fixture and write a timeline with evidence gaps.</p>
<p>For this topic, focus your notes on <strong>Metrics-to-trace-to-log</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for metrics-to-trace-to-log. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does metrics-to-trace-to-log solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://opentelemetry.io/docs/" target="_blank" rel="noopener noreferrer">Logging &amp; Tracing documentation</a></p>
`,headings:[{id:"theory-metrics-to-trace-to-log",label:"Metrics-to-trace-to-log",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c15_m4_l1",sourceHash:"adff11b20491c5ab8270d614accf350c51ac7d24e57790303da5bd76890e3e78"},"m04/p2/s1":{markdown:`# Latency breakdown

## Learning goal
Understand latency breakdown as part of Logging & Tracing: incident workflow.

## Core concepts
Correlate evidence by time and request identity without assuming every correlation proves causation.

## Topics in this module
- Metrics-to-trace-to-log
- Latency breakdown
- Observability capstone

## Guided practice
Investigate an instructor-provided slow request fixture and write a timeline with evidence gaps.

For this topic, focus your notes on **Latency breakdown**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for latency breakdown. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does latency breakdown solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Logging & Tracing documentation](https://opentelemetry.io/docs/)
`,html:`<h3 id="theory-latency-breakdown">Latency breakdown</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand latency breakdown as part of Logging &amp; Tracing: incident workflow.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Correlate evidence by time and request identity without assuming every correlation proves causation.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Metrics-to-trace-to-log</li>
<li>Latency breakdown</li>
<li>Observability capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Investigate an instructor-provided slow request fixture and write a timeline with evidence gaps.</p>
<p>For this topic, focus your notes on <strong>Latency breakdown</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for latency breakdown. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does latency breakdown solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://opentelemetry.io/docs/" target="_blank" rel="noopener noreferrer">Logging &amp; Tracing documentation</a></p>
`,headings:[{id:"theory-latency-breakdown",label:"Latency breakdown",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c15_m4_l2",sourceHash:"263a0accf7cf731bcd1e6a93795788885d52dad28ee48113814f1cffddd33b4e"},"m04/p3/s1":{markdown:`# Observability capstone

## Learning goal
Understand observability capstone as part of Logging & Tracing: incident workflow.

## Core concepts
Correlate evidence by time and request identity without assuming every correlation proves causation.

## Topics in this module
- Metrics-to-trace-to-log
- Latency breakdown
- Observability capstone

## Guided practice
Investigate an instructor-provided slow request fixture and write a timeline with evidence gaps.

For this topic, focus your notes on **Observability capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for observability capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does observability capstone solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Logging & Tracing documentation](https://opentelemetry.io/docs/)
`,html:`<h3 id="theory-observability-capstone">Observability capstone</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand observability capstone as part of Logging &amp; Tracing: incident workflow.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Correlate evidence by time and request identity without assuming every correlation proves causation.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Metrics-to-trace-to-log</li>
<li>Latency breakdown</li>
<li>Observability capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Investigate an instructor-provided slow request fixture and write a timeline with evidence gaps.</p>
<p>For this topic, focus your notes on <strong>Observability capstone</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for observability capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does observability capstone solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://opentelemetry.io/docs/" target="_blank" rel="noopener noreferrer">Logging &amp; Tracing documentation</a></p>
`,headings:[{id:"theory-observability-capstone",label:"Observability capstone",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c15_m4_l3",sourceHash:"31f3503443e239b72a2fafc95b736ea3d72b95599991bca0ebc72660a627a054"}},n=[{route:"m01/p1/s1",title:"Structured events",body:"# Structured events ## Learning goal Understand structured events as part of Logging & Tracing: log design. ## Core concepts Structured logs need timestamps, context and stable fields. Avoid exposing secrets or unnecessary personal data. ## Topics in this module - Structured events - Severity & correlation - Sensitive data redaction ## Guided practice Design a JSON event schema for a request start, failure and completion. For this topic, focus your notes on **Structured events**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for structured events. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does structured events solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Logging & Tracing documentation](https://opentelemetry.io/docs/)"},{route:"m01/p2/s1",title:"Severity & correlation",body:"# Severity & correlation ## Learning goal Understand severity & correlation as part of Logging & Tracing: log design. ## Core concepts Structured logs need timestamps, context and stable fields. Avoid exposing secrets or unnecessary personal data. ## Topics in this module - Structured events - Severity & correlation - Sensitive data redaction ## Guided practice Design a JSON event schema for a request start, failure and completion. For this topic, focus your notes on **Severity & correlation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for severity & correlation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does severity & correlation solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Logging & Tracing documentation](https://opentelemetry.io/docs/)"},{route:"m01/p3/s1",title:"Sensitive data redaction",body:"# Sensitive data redaction ## Learning goal Understand sensitive data redaction as part of Logging & Tracing: log design. ## Core concepts Structured logs need timestamps, context and stable fields. Avoid exposing secrets or unnecessary personal data. ## Topics in this module - Structured events - Severity & correlation - Sensitive data redaction ## Guided practice Design a JSON event schema for a request start, failure and completion. For this topic, focus your notes on **Sensitive data redaction**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sensitive data redaction. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does sensitive data redaction solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Logging & Tracing documentation](https://opentelemetry.io/docs/)"},{route:"m02/p1/s1",title:"Collection & parsing",body:"# Collection & parsing ## Learning goal Understand collection & parsing as part of Logging & Tracing: log pipeline. ## Core concepts Collection, indexing and retention are separate stages. Confirm what evidence is missing or delayed before drawing conclusions. ## Topics in this module - Collection & parsing - Storage & retention - Queries & investigation ## Guided practice Trace a synthetic event through a proposed collector-to-store pipeline and a bounded query. For this topic, focus your notes on **Collection & parsing**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for collection & parsing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does collection & parsing solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Logging & Tracing documentation](https://opentelemetry.io/docs/)"},{route:"m02/p2/s1",title:"Storage & retention",body:"# Storage & retention ## Learning goal Understand storage & retention as part of Logging & Tracing: log pipeline. ## Core concepts Collection, indexing and retention are separate stages. Confirm what evidence is missing or delayed before drawing conclusions. ## Topics in this module - Collection & parsing - Storage & retention - Queries & investigation ## Guided practice Trace a synthetic event through a proposed collector-to-store pipeline and a bounded query. For this topic, focus your notes on **Storage & retention**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for storage & retention. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does storage & retention solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Logging & Tracing documentation](https://opentelemetry.io/docs/)"},{route:"m02/p3/s1",title:"Queries & investigation",body:"# Queries & investigation ## Learning goal Understand queries & investigation as part of Logging & Tracing: log pipeline. ## Core concepts Collection, indexing and retention are separate stages. Confirm what evidence is missing or delayed before drawing conclusions. ## Topics in this module - Collection & parsing - Storage & retention - Queries & investigation ## Guided practice Trace a synthetic event through a proposed collector-to-store pipeline and a bounded query. For this topic, focus your notes on **Queries & investigation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for queries & investigation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does queries & investigation solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Logging & Tracing documentation](https://opentelemetry.io/docs/)"},{route:"m03/p1/s1",title:"Spans & parent context",body:"# Spans & parent context ## Learning goal Understand spans & parent context as part of Logging & Tracing: distributed tracing. ## Core concepts Traces connect operations across boundaries using propagated context. Sampling affects which requests are visible. ## Topics in this module - Spans & parent context - Context propagation - Sampling ## Guided practice Draw spans for a client request across two services and one database call. For this topic, focus your notes on **Spans & parent context**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for spans & parent context. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does spans & parent context solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Logging & Tracing documentation](https://opentelemetry.io/docs/)"},{route:"m03/p2/s1",title:"Context propagation",body:"# Context propagation ## Learning goal Understand context propagation as part of Logging & Tracing: distributed tracing. ## Core concepts Traces connect operations across boundaries using propagated context. Sampling affects which requests are visible. ## Topics in this module - Spans & parent context - Context propagation - Sampling ## Guided practice Draw spans for a client request across two services and one database call. For this topic, focus your notes on **Context propagation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for context propagation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does context propagation solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Logging & Tracing documentation](https://opentelemetry.io/docs/)"},{route:"m03/p3/s1",title:"Sampling",body:"# Sampling ## Learning goal Understand sampling as part of Logging & Tracing: distributed tracing. ## Core concepts Traces connect operations across boundaries using propagated context. Sampling affects which requests are visible. ## Topics in this module - Spans & parent context - Context propagation - Sampling ## Guided practice Draw spans for a client request across two services and one database call. For this topic, focus your notes on **Sampling**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sampling. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does sampling solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Logging & Tracing documentation](https://opentelemetry.io/docs/)"},{route:"m04/p1/s1",title:"Metrics-to-trace-to-log",body:"# Metrics-to-trace-to-log ## Learning goal Understand metrics-to-trace-to-log as part of Logging & Tracing: incident workflow. ## Core concepts Correlate evidence by time and request identity without assuming every correlation proves causation. ## Topics in this module - Metrics-to-trace-to-log - Latency breakdown - Observability capstone ## Guided practice Investigate an instructor-provided slow request fixture and write a timeline with evidence gaps. For this topic, focus your notes on **Metrics-to-trace-to-log**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for metrics-to-trace-to-log. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does metrics-to-trace-to-log solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Logging & Tracing documentation](https://opentelemetry.io/docs/)"},{route:"m04/p2/s1",title:"Latency breakdown",body:"# Latency breakdown ## Learning goal Understand latency breakdown as part of Logging & Tracing: incident workflow. ## Core concepts Correlate evidence by time and request identity without assuming every correlation proves causation. ## Topics in this module - Metrics-to-trace-to-log - Latency breakdown - Observability capstone ## Guided practice Investigate an instructor-provided slow request fixture and write a timeline with evidence gaps. For this topic, focus your notes on **Latency breakdown**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for latency breakdown. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does latency breakdown solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Logging & Tracing documentation](https://opentelemetry.io/docs/)"},{route:"m04/p3/s1",title:"Observability capstone",body:"# Observability capstone ## Learning goal Understand observability capstone as part of Logging & Tracing: incident workflow. ## Core concepts Correlate evidence by time and request identity without assuming every correlation proves causation. ## Topics in this module - Metrics-to-trace-to-log - Latency breakdown - Observability capstone ## Guided practice Investigate an instructor-provided slow request fixture and write a timeline with evidence gaps. For this topic, focus your notes on **Observability capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for observability capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does observability capstone solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Logging & Tracing documentation](https://opentelemetry.io/docs/)"}],i={modules:e,pages:o,search:n};export{i as default,e as modules,o as pages,n as search};
