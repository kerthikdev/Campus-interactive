const e=[{id:"m01",number:1,title:"Metrics foundations",parts:[{id:"p1",title:"Counters, gauges & histograms",topics:[{route:"m01/p1/s1",title:"Counters, gauges & histograms",words:197,minutes:2}]},{id:"p2",title:"Labels & cardinality",topics:[{route:"m01/p2/s1",title:"Labels & cardinality",words:192,minutes:2}]},{id:"p3",title:"Instrumentation",topics:[{route:"m01/p3/s1",title:"Instrumentation",words:182,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Prometheus",parts:[{id:"p1",title:"Scrape targets & exporters",topics:[{route:"m02/p1/s1",title:"Scrape targets & exporters",words:200,minutes:2}]},{id:"p2",title:"PromQL fundamentals",topics:[{route:"m02/p2/s1",title:"PromQL fundamentals",words:190,minutes:2}]},{id:"p3",title:"Recording rules",topics:[{route:"m02/p3/s1",title:"Recording rules",words:190,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Grafana",parts:[{id:"p1",title:"Data sources",topics:[{route:"m03/p1/s1",title:"Data sources",words:189,minutes:2}]},{id:"p2",title:"Dashboards & variables",topics:[{route:"m03/p2/s1",title:"Dashboards & variables",words:194,minutes:2}]},{id:"p3",title:"Useful visualizations",topics:[{route:"m03/p3/s1",title:"Useful visualizations",words:189,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Alerting",parts:[{id:"p1",title:"Symptoms & thresholds",topics:[{route:"m04/p1/s1",title:"Symptoms & thresholds",words:195,minutes:2}]},{id:"p2",title:"Routing & runbooks",topics:[{route:"m04/p2/s1",title:"Routing & runbooks",words:195,minutes:2}]},{id:"p3",title:"Monitoring capstone",topics:[{route:"m04/p3/s1",title:"Monitoring capstone",words:190,minutes:2}]}],topics:3,minutes:4}],o={"m01/p1/s1":{markdown:`# Counters, gauges & histograms

## Learning goal
Understand counters, gauges & histograms as part of Monitoring (Prometheus, Grafana): metrics foundations.

## Core concepts
Metrics represent measured behavior over time. Label choices determine series cardinality and operational cost.

## Topics in this module
- Counters, gauges & histograms
- Labels & cardinality
- Instrumentation

## Guided practice
Choose metric types and bounded labels for request count, in-flight work and latency.

For this topic, focus your notes on **Counters, gauges & histograms**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for counters, gauges & histograms. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does counters, gauges & histograms solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)
`,html:`<h3 id="theory-counters-gauges-histograms">Counters, gauges &amp; histograms</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand counters, gauges &amp; histograms as part of Monitoring (Prometheus, Grafana): metrics foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Metrics represent measured behavior over time. Label choices determine series cardinality and operational cost.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Counters, gauges &amp; histograms</li>
<li>Labels &amp; cardinality</li>
<li>Instrumentation</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Choose metric types and bounded labels for request count, in-flight work and latency.</p>
<p>For this topic, focus your notes on <strong>Counters, gauges &amp; histograms</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for counters, gauges &amp; histograms. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does counters, gauges &amp; histograms solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener noreferrer">Monitoring (Prometheus, Grafana) documentation</a></p>
`,headings:[{id:"theory-counters-gauges-histograms",label:"Counters, gauges & histograms",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c14_m1_l1",sourceHash:"45424a8efe12350bca5d6af3713fa917e92834f022b56b20cd0e8794932def2e"},"m01/p2/s1":{markdown:`# Labels & cardinality

## Learning goal
Understand labels & cardinality as part of Monitoring (Prometheus, Grafana): metrics foundations.

## Core concepts
Metrics represent measured behavior over time. Label choices determine series cardinality and operational cost.

## Topics in this module
- Counters, gauges & histograms
- Labels & cardinality
- Instrumentation

## Guided practice
Choose metric types and bounded labels for request count, in-flight work and latency.

For this topic, focus your notes on **Labels & cardinality**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for labels & cardinality. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does labels & cardinality solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)
`,html:`<h3 id="theory-labels-cardinality">Labels &amp; cardinality</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand labels &amp; cardinality as part of Monitoring (Prometheus, Grafana): metrics foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Metrics represent measured behavior over time. Label choices determine series cardinality and operational cost.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Counters, gauges &amp; histograms</li>
<li>Labels &amp; cardinality</li>
<li>Instrumentation</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Choose metric types and bounded labels for request count, in-flight work and latency.</p>
<p>For this topic, focus your notes on <strong>Labels &amp; cardinality</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for labels &amp; cardinality. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does labels &amp; cardinality solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener noreferrer">Monitoring (Prometheus, Grafana) documentation</a></p>
`,headings:[{id:"theory-labels-cardinality",label:"Labels & cardinality",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c14_m1_l2",sourceHash:"4af9ebd4db39139f3b1c36513da88af886bfcd98809fc144563c4866f61af2fd"},"m01/p3/s1":{markdown:`# Instrumentation

## Learning goal
Understand instrumentation as part of Monitoring (Prometheus, Grafana): metrics foundations.

## Core concepts
Metrics represent measured behavior over time. Label choices determine series cardinality and operational cost.

## Topics in this module
- Counters, gauges & histograms
- Labels & cardinality
- Instrumentation

## Guided practice
Choose metric types and bounded labels for request count, in-flight work and latency.

For this topic, focus your notes on **Instrumentation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for instrumentation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does instrumentation solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)
`,html:`<h3 id="theory-instrumentation">Instrumentation</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand instrumentation as part of Monitoring (Prometheus, Grafana): metrics foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Metrics represent measured behavior over time. Label choices determine series cardinality and operational cost.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Counters, gauges &amp; histograms</li>
<li>Labels &amp; cardinality</li>
<li>Instrumentation</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Choose metric types and bounded labels for request count, in-flight work and latency.</p>
<p>For this topic, focus your notes on <strong>Instrumentation</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for instrumentation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does instrumentation solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener noreferrer">Monitoring (Prometheus, Grafana) documentation</a></p>
`,headings:[{id:"theory-instrumentation",label:"Instrumentation",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c14_m1_l3",sourceHash:"bcc9a346e9d7cdffee0b4fe1dcff45154d00dd91a40dcd9566e6c9749a9e4f15"},"m02/p1/s1":{markdown:`# Scrape targets & exporters

## Learning goal
Understand scrape targets & exporters as part of Monitoring (Prometheus, Grafana): prometheus.

## Core concepts
Prometheus collects time series and queries them using expressions. Counter rate and raw counter totals answer different questions.

## Topics in this module
- Scrape targets & exporters
- PromQL fundamentals
- Recording rules

## Guided practice
Draft a scrape configuration and explain an error-rate query using a controlled fixture.

For this topic, focus your notes on **Scrape targets & exporters**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for scrape targets & exporters. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does scrape targets & exporters solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)
`,html:`<h3 id="theory-scrape-targets-exporters">Scrape targets &amp; exporters</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand scrape targets &amp; exporters as part of Monitoring (Prometheus, Grafana): prometheus.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Prometheus collects time series and queries them using expressions. Counter rate and raw counter totals answer different questions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Scrape targets &amp; exporters</li>
<li>PromQL fundamentals</li>
<li>Recording rules</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a scrape configuration and explain an error-rate query using a controlled fixture.</p>
<p>For this topic, focus your notes on <strong>Scrape targets &amp; exporters</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for scrape targets &amp; exporters. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does scrape targets &amp; exporters solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener noreferrer">Monitoring (Prometheus, Grafana) documentation</a></p>
`,headings:[{id:"theory-scrape-targets-exporters",label:"Scrape targets & exporters",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c14_m2_l1",sourceHash:"0dc5c08e810de3bdcecb641b7b1f6299ea87f955941ee802d07562c395f71a9e"},"m02/p2/s1":{markdown:`# PromQL fundamentals

## Learning goal
Understand promql fundamentals as part of Monitoring (Prometheus, Grafana): prometheus.

## Core concepts
Prometheus collects time series and queries them using expressions. Counter rate and raw counter totals answer different questions.

## Topics in this module
- Scrape targets & exporters
- PromQL fundamentals
- Recording rules

## Guided practice
Draft a scrape configuration and explain an error-rate query using a controlled fixture.

For this topic, focus your notes on **PromQL fundamentals**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for promql fundamentals. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does promql fundamentals solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)
`,html:`<h3 id="theory-promql-fundamentals">PromQL fundamentals</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand promql fundamentals as part of Monitoring (Prometheus, Grafana): prometheus.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Prometheus collects time series and queries them using expressions. Counter rate and raw counter totals answer different questions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Scrape targets &amp; exporters</li>
<li>PromQL fundamentals</li>
<li>Recording rules</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a scrape configuration and explain an error-rate query using a controlled fixture.</p>
<p>For this topic, focus your notes on <strong>PromQL fundamentals</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for promql fundamentals. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does promql fundamentals solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener noreferrer">Monitoring (Prometheus, Grafana) documentation</a></p>
`,headings:[{id:"theory-promql-fundamentals",label:"PromQL fundamentals",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c14_m2_l2",sourceHash:"0949cdeeeb949c1b8c007843425af9a0ec8ff2cb7b17f09a91e0fd4d32a2ba97"},"m02/p3/s1":{markdown:`# Recording rules

## Learning goal
Understand recording rules as part of Monitoring (Prometheus, Grafana): prometheus.

## Core concepts
Prometheus collects time series and queries them using expressions. Counter rate and raw counter totals answer different questions.

## Topics in this module
- Scrape targets & exporters
- PromQL fundamentals
- Recording rules

## Guided practice
Draft a scrape configuration and explain an error-rate query using a controlled fixture.

For this topic, focus your notes on **Recording rules**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for recording rules. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does recording rules solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)
`,html:`<h3 id="theory-recording-rules">Recording rules</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand recording rules as part of Monitoring (Prometheus, Grafana): prometheus.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Prometheus collects time series and queries them using expressions. Counter rate and raw counter totals answer different questions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Scrape targets &amp; exporters</li>
<li>PromQL fundamentals</li>
<li>Recording rules</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a scrape configuration and explain an error-rate query using a controlled fixture.</p>
<p>For this topic, focus your notes on <strong>Recording rules</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for recording rules. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does recording rules solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener noreferrer">Monitoring (Prometheus, Grafana) documentation</a></p>
`,headings:[{id:"theory-recording-rules",label:"Recording rules",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c14_m2_l3",sourceHash:"2ff9201e2c16ec5b8f0f9de36c8f65ca562688415f7851b5568ce1ac1fd54130"},"m03/p1/s1":{markdown:`# Data sources

## Learning goal
Understand data sources as part of Monitoring (Prometheus, Grafana): grafana.

## Core concepts
A dashboard should help answer a concrete operational question, with units, time range and query context clearly visible.

## Topics in this module
- Data sources
- Dashboards & variables
- Useful visualizations

## Guided practice
Sketch a dashboard linking traffic, errors, latency and saturation for the practice app.

For this topic, focus your notes on **Data sources**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for data sources. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does data sources solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)
`,html:`<h3 id="theory-data-sources">Data sources</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand data sources as part of Monitoring (Prometheus, Grafana): grafana.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A dashboard should help answer a concrete operational question, with units, time range and query context clearly visible.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Data sources</li>
<li>Dashboards &amp; variables</li>
<li>Useful visualizations</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Sketch a dashboard linking traffic, errors, latency and saturation for the practice app.</p>
<p>For this topic, focus your notes on <strong>Data sources</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for data sources. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does data sources solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener noreferrer">Monitoring (Prometheus, Grafana) documentation</a></p>
`,headings:[{id:"theory-data-sources",label:"Data sources",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c14_m3_l1",sourceHash:"6be970aa15c0c928db1489eb14f8adf1b649ac316611f15c0de754b3e4afd657"},"m03/p2/s1":{markdown:`# Dashboards & variables

## Learning goal
Understand dashboards & variables as part of Monitoring (Prometheus, Grafana): grafana.

## Core concepts
A dashboard should help answer a concrete operational question, with units, time range and query context clearly visible.

## Topics in this module
- Data sources
- Dashboards & variables
- Useful visualizations

## Guided practice
Sketch a dashboard linking traffic, errors, latency and saturation for the practice app.

For this topic, focus your notes on **Dashboards & variables**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dashboards & variables. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does dashboards & variables solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)
`,html:`<h3 id="theory-dashboards-variables">Dashboards &amp; variables</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand dashboards &amp; variables as part of Monitoring (Prometheus, Grafana): grafana.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A dashboard should help answer a concrete operational question, with units, time range and query context clearly visible.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Data sources</li>
<li>Dashboards &amp; variables</li>
<li>Useful visualizations</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Sketch a dashboard linking traffic, errors, latency and saturation for the practice app.</p>
<p>For this topic, focus your notes on <strong>Dashboards &amp; variables</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dashboards &amp; variables. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does dashboards &amp; variables solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener noreferrer">Monitoring (Prometheus, Grafana) documentation</a></p>
`,headings:[{id:"theory-dashboards-variables",label:"Dashboards & variables",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c14_m3_l2",sourceHash:"36499ff588f2a6c82e515a4f4108db0fa88cef3e6ce48b80dc7b35a3e9a5d37a"},"m03/p3/s1":{markdown:`# Useful visualizations

## Learning goal
Understand useful visualizations as part of Monitoring (Prometheus, Grafana): grafana.

## Core concepts
A dashboard should help answer a concrete operational question, with units, time range and query context clearly visible.

## Topics in this module
- Data sources
- Dashboards & variables
- Useful visualizations

## Guided practice
Sketch a dashboard linking traffic, errors, latency and saturation for the practice app.

For this topic, focus your notes on **Useful visualizations**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for useful visualizations. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does useful visualizations solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)
`,html:`<h3 id="theory-useful-visualizations">Useful visualizations</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand useful visualizations as part of Monitoring (Prometheus, Grafana): grafana.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A dashboard should help answer a concrete operational question, with units, time range and query context clearly visible.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Data sources</li>
<li>Dashboards &amp; variables</li>
<li>Useful visualizations</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Sketch a dashboard linking traffic, errors, latency and saturation for the practice app.</p>
<p>For this topic, focus your notes on <strong>Useful visualizations</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for useful visualizations. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does useful visualizations solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener noreferrer">Monitoring (Prometheus, Grafana) documentation</a></p>
`,headings:[{id:"theory-useful-visualizations",label:"Useful visualizations",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c14_m3_l3",sourceHash:"488224481bb4e76f0ed9b7fab777916d9240836bbc4896229dada2829b88859f"},"m04/p1/s1":{markdown:`# Symptoms & thresholds

## Learning goal
Understand symptoms & thresholds as part of Monitoring (Prometheus, Grafana): alerting.

## Core concepts
Actionable alerts describe a user-impacting symptom and have an owner and response. Avoid paging on every noisy metric spike.

## Topics in this module
- Symptoms & thresholds
- Routing & runbooks
- Monitoring capstone

## Guided practice
Define a sustained-error alert, a runbook and a no-impact test notification path.

For this topic, focus your notes on **Symptoms & thresholds**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for symptoms & thresholds. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does symptoms & thresholds solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)
`,html:`<h3 id="theory-symptoms-thresholds">Symptoms &amp; thresholds</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand symptoms &amp; thresholds as part of Monitoring (Prometheus, Grafana): alerting.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Actionable alerts describe a user-impacting symptom and have an owner and response. Avoid paging on every noisy metric spike.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Symptoms &amp; thresholds</li>
<li>Routing &amp; runbooks</li>
<li>Monitoring capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Define a sustained-error alert, a runbook and a no-impact test notification path.</p>
<p>For this topic, focus your notes on <strong>Symptoms &amp; thresholds</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for symptoms &amp; thresholds. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does symptoms &amp; thresholds solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener noreferrer">Monitoring (Prometheus, Grafana) documentation</a></p>
`,headings:[{id:"theory-symptoms-thresholds",label:"Symptoms & thresholds",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c14_m4_l1",sourceHash:"48cee8878b76d3f94e128fe57a3e19cce3b1acaf3139b1298214bb46381a156a"},"m04/p2/s1":{markdown:`# Routing & runbooks

## Learning goal
Understand routing & runbooks as part of Monitoring (Prometheus, Grafana): alerting.

## Core concepts
Actionable alerts describe a user-impacting symptom and have an owner and response. Avoid paging on every noisy metric spike.

## Topics in this module
- Symptoms & thresholds
- Routing & runbooks
- Monitoring capstone

## Guided practice
Define a sustained-error alert, a runbook and a no-impact test notification path.

For this topic, focus your notes on **Routing & runbooks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for routing & runbooks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does routing & runbooks solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)
`,html:`<h3 id="theory-routing-runbooks">Routing &amp; runbooks</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand routing &amp; runbooks as part of Monitoring (Prometheus, Grafana): alerting.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Actionable alerts describe a user-impacting symptom and have an owner and response. Avoid paging on every noisy metric spike.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Symptoms &amp; thresholds</li>
<li>Routing &amp; runbooks</li>
<li>Monitoring capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Define a sustained-error alert, a runbook and a no-impact test notification path.</p>
<p>For this topic, focus your notes on <strong>Routing &amp; runbooks</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for routing &amp; runbooks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does routing &amp; runbooks solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener noreferrer">Monitoring (Prometheus, Grafana) documentation</a></p>
`,headings:[{id:"theory-routing-runbooks",label:"Routing & runbooks",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c14_m4_l2",sourceHash:"f6bd6eadf6cfb8e6f2730ad8f74bdeccef54e4ff78673b014dc4a8081b6f91ff"},"m04/p3/s1":{markdown:`# Monitoring capstone

## Learning goal
Understand monitoring capstone as part of Monitoring (Prometheus, Grafana): alerting.

## Core concepts
Actionable alerts describe a user-impacting symptom and have an owner and response. Avoid paging on every noisy metric spike.

## Topics in this module
- Symptoms & thresholds
- Routing & runbooks
- Monitoring capstone

## Guided practice
Define a sustained-error alert, a runbook and a no-impact test notification path.

For this topic, focus your notes on **Monitoring capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for monitoring capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does monitoring capstone solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)
`,html:`<h3 id="theory-monitoring-capstone">Monitoring capstone</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand monitoring capstone as part of Monitoring (Prometheus, Grafana): alerting.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Actionable alerts describe a user-impacting symptom and have an owner and response. Avoid paging on every noisy metric spike.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Symptoms &amp; thresholds</li>
<li>Routing &amp; runbooks</li>
<li>Monitoring capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Define a sustained-error alert, a runbook and a no-impact test notification path.</p>
<p>For this topic, focus your notes on <strong>Monitoring capstone</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for monitoring capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does monitoring capstone solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener noreferrer">Monitoring (Prometheus, Grafana) documentation</a></p>
`,headings:[{id:"theory-monitoring-capstone",label:"Monitoring capstone",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c14_m4_l3",sourceHash:"c2484de72ceee70d1f22fab9a44f670dc75b283f62f200f4aa8dbfc53ef91df5"}},n=[{route:"m01/p1/s1",title:"Counters, gauges & histograms",body:"# Counters, gauges & histograms ## Learning goal Understand counters, gauges & histograms as part of Monitoring (Prometheus, Grafana): metrics foundations. ## Core concepts Metrics represent measured behavior over time. Label choices determine series cardinality and operational cost. ## Topics in this module - Counters, gauges & histograms - Labels & cardinality - Instrumentation ## Guided practice Choose metric types and bounded labels for request count, in-flight work and latency. For this topic, focus your notes on **Counters, gauges & histograms**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for counters, gauges & histograms. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does counters, gauges & histograms solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)"},{route:"m01/p2/s1",title:"Labels & cardinality",body:"# Labels & cardinality ## Learning goal Understand labels & cardinality as part of Monitoring (Prometheus, Grafana): metrics foundations. ## Core concepts Metrics represent measured behavior over time. Label choices determine series cardinality and operational cost. ## Topics in this module - Counters, gauges & histograms - Labels & cardinality - Instrumentation ## Guided practice Choose metric types and bounded labels for request count, in-flight work and latency. For this topic, focus your notes on **Labels & cardinality**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for labels & cardinality. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does labels & cardinality solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)"},{route:"m01/p3/s1",title:"Instrumentation",body:"# Instrumentation ## Learning goal Understand instrumentation as part of Monitoring (Prometheus, Grafana): metrics foundations. ## Core concepts Metrics represent measured behavior over time. Label choices determine series cardinality and operational cost. ## Topics in this module - Counters, gauges & histograms - Labels & cardinality - Instrumentation ## Guided practice Choose metric types and bounded labels for request count, in-flight work and latency. For this topic, focus your notes on **Instrumentation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for instrumentation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does instrumentation solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)"},{route:"m02/p1/s1",title:"Scrape targets & exporters",body:"# Scrape targets & exporters ## Learning goal Understand scrape targets & exporters as part of Monitoring (Prometheus, Grafana): prometheus. ## Core concepts Prometheus collects time series and queries them using expressions. Counter rate and raw counter totals answer different questions. ## Topics in this module - Scrape targets & exporters - PromQL fundamentals - Recording rules ## Guided practice Draft a scrape configuration and explain an error-rate query using a controlled fixture. For this topic, focus your notes on **Scrape targets & exporters**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for scrape targets & exporters. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does scrape targets & exporters solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)"},{route:"m02/p2/s1",title:"PromQL fundamentals",body:"# PromQL fundamentals ## Learning goal Understand promql fundamentals as part of Monitoring (Prometheus, Grafana): prometheus. ## Core concepts Prometheus collects time series and queries them using expressions. Counter rate and raw counter totals answer different questions. ## Topics in this module - Scrape targets & exporters - PromQL fundamentals - Recording rules ## Guided practice Draft a scrape configuration and explain an error-rate query using a controlled fixture. For this topic, focus your notes on **PromQL fundamentals**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for promql fundamentals. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does promql fundamentals solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)"},{route:"m02/p3/s1",title:"Recording rules",body:"# Recording rules ## Learning goal Understand recording rules as part of Monitoring (Prometheus, Grafana): prometheus. ## Core concepts Prometheus collects time series and queries them using expressions. Counter rate and raw counter totals answer different questions. ## Topics in this module - Scrape targets & exporters - PromQL fundamentals - Recording rules ## Guided practice Draft a scrape configuration and explain an error-rate query using a controlled fixture. For this topic, focus your notes on **Recording rules**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for recording rules. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does recording rules solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)"},{route:"m03/p1/s1",title:"Data sources",body:"# Data sources ## Learning goal Understand data sources as part of Monitoring (Prometheus, Grafana): grafana. ## Core concepts A dashboard should help answer a concrete operational question, with units, time range and query context clearly visible. ## Topics in this module - Data sources - Dashboards & variables - Useful visualizations ## Guided practice Sketch a dashboard linking traffic, errors, latency and saturation for the practice app. For this topic, focus your notes on **Data sources**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for data sources. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does data sources solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)"},{route:"m03/p2/s1",title:"Dashboards & variables",body:"# Dashboards & variables ## Learning goal Understand dashboards & variables as part of Monitoring (Prometheus, Grafana): grafana. ## Core concepts A dashboard should help answer a concrete operational question, with units, time range and query context clearly visible. ## Topics in this module - Data sources - Dashboards & variables - Useful visualizations ## Guided practice Sketch a dashboard linking traffic, errors, latency and saturation for the practice app. For this topic, focus your notes on **Dashboards & variables**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dashboards & variables. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does dashboards & variables solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)"},{route:"m03/p3/s1",title:"Useful visualizations",body:"# Useful visualizations ## Learning goal Understand useful visualizations as part of Monitoring (Prometheus, Grafana): grafana. ## Core concepts A dashboard should help answer a concrete operational question, with units, time range and query context clearly visible. ## Topics in this module - Data sources - Dashboards & variables - Useful visualizations ## Guided practice Sketch a dashboard linking traffic, errors, latency and saturation for the practice app. For this topic, focus your notes on **Useful visualizations**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for useful visualizations. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does useful visualizations solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)"},{route:"m04/p1/s1",title:"Symptoms & thresholds",body:"# Symptoms & thresholds ## Learning goal Understand symptoms & thresholds as part of Monitoring (Prometheus, Grafana): alerting. ## Core concepts Actionable alerts describe a user-impacting symptom and have an owner and response. Avoid paging on every noisy metric spike. ## Topics in this module - Symptoms & thresholds - Routing & runbooks - Monitoring capstone ## Guided practice Define a sustained-error alert, a runbook and a no-impact test notification path. For this topic, focus your notes on **Symptoms & thresholds**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for symptoms & thresholds. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does symptoms & thresholds solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)"},{route:"m04/p2/s1",title:"Routing & runbooks",body:"# Routing & runbooks ## Learning goal Understand routing & runbooks as part of Monitoring (Prometheus, Grafana): alerting. ## Core concepts Actionable alerts describe a user-impacting symptom and have an owner and response. Avoid paging on every noisy metric spike. ## Topics in this module - Symptoms & thresholds - Routing & runbooks - Monitoring capstone ## Guided practice Define a sustained-error alert, a runbook and a no-impact test notification path. For this topic, focus your notes on **Routing & runbooks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for routing & runbooks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does routing & runbooks solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)"},{route:"m04/p3/s1",title:"Monitoring capstone",body:"# Monitoring capstone ## Learning goal Understand monitoring capstone as part of Monitoring (Prometheus, Grafana): alerting. ## Core concepts Actionable alerts describe a user-impacting symptom and have an owner and response. Avoid paging on every noisy metric spike. ## Topics in this module - Symptoms & thresholds - Routing & runbooks - Monitoring capstone ## Guided practice Define a sustained-error alert, a runbook and a no-impact test notification path. For this topic, focus your notes on **Monitoring capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for monitoring capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does monitoring capstone solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)"}],i={modules:e,pages:o,search:n};export{i as default,e as modules,o as pages,n as search};
