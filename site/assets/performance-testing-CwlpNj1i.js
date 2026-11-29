const e=[{id:"m01",number:1,title:"Test design",parts:[{id:"p1",title:"Objectives & workload",topics:[{route:"m01/p1/s1",title:"Objectives & workload",words:191,minutes:2}]},{id:"p2",title:"Latency percentiles",topics:[{route:"m01/p2/s1",title:"Latency percentiles",words:186,minutes:2}]},{id:"p3",title:"Throughput & errors",topics:[{route:"m01/p3/s1",title:"Throughput & errors",words:191,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Load models",parts:[{id:"p1",title:"Smoke & baseline",topics:[{route:"m02/p1/s1",title:"Smoke & baseline",words:192,minutes:2}]},{id:"p2",title:"Load, stress & spike",topics:[{route:"m02/p2/s1",title:"Load, stress & spike",words:197,minutes:2}]},{id:"p3",title:"Soak testing",topics:[{route:"m02/p3/s1",title:"Soak testing",words:187,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Implementation",parts:[{id:"p1",title:"k6 scripts & checks",topics:[{route:"m03/p1/s1",title:"k6 scripts & checks",words:197,minutes:2}]},{id:"p2",title:"Data & environment",topics:[{route:"m03/p2/s1",title:"Data & environment",words:192,minutes:2}]},{id:"p3",title:"Thresholds & reports",topics:[{route:"m03/p3/s1",title:"Thresholds & reports",words:192,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Analysis",parts:[{id:"p1",title:"Bottleneck correlation",topics:[{route:"m04/p1/s1",title:"Bottleneck correlation",words:178,minutes:1}]},{id:"p2",title:"Regression comparison",topics:[{route:"m04/p2/s1",title:"Regression comparison",words:178,minutes:1}]},{id:"p3",title:"Performance capstone",topics:[{route:"m04/p3/s1",title:"Performance capstone",words:178,minutes:1}]}],topics:3,minutes:3}],o={"m01/p1/s1":{markdown:`# Objectives & workload

## Learning goal
Understand objectives & workload as part of Performance Testing: test design.

## Core concepts
Define the user-visible objective and representative workload before generating load. Averages can hide slow tail behavior.

## Topics in this module
- Objectives & workload
- Latency percentiles
- Throughput & errors

## Guided practice
Write a performance hypothesis with p95 latency, error-rate and throughput acceptance criteria.

For this topic, focus your notes on **Objectives & workload**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for objectives & workload. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does objectives & workload solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Performance Testing documentation](https://grafana.com/docs/k6/latest/)
`,html:`<h3 id="theory-objectives-workload">Objectives &amp; workload</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand objectives &amp; workload as part of Performance Testing: test design.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Define the user-visible objective and representative workload before generating load. Averages can hide slow tail behavior.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Objectives &amp; workload</li>
<li>Latency percentiles</li>
<li>Throughput &amp; errors</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a performance hypothesis with p95 latency, error-rate and throughput acceptance criteria.</p>
<p>For this topic, focus your notes on <strong>Objectives &amp; workload</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for objectives &amp; workload. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does objectives &amp; workload solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener noreferrer">Performance Testing documentation</a></p>
`,headings:[{id:"theory-objectives-workload",label:"Objectives & workload",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c17_m1_l1",sourceHash:"04be93da6739a957993819e32758b9c5ab4be2bbc80a1e73d26f9f17a22a9856"},"m01/p2/s1":{markdown:`# Latency percentiles

## Learning goal
Understand latency percentiles as part of Performance Testing: test design.

## Core concepts
Define the user-visible objective and representative workload before generating load. Averages can hide slow tail behavior.

## Topics in this module
- Objectives & workload
- Latency percentiles
- Throughput & errors

## Guided practice
Write a performance hypothesis with p95 latency, error-rate and throughput acceptance criteria.

For this topic, focus your notes on **Latency percentiles**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for latency percentiles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does latency percentiles solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Performance Testing documentation](https://grafana.com/docs/k6/latest/)
`,html:`<h3 id="theory-latency-percentiles">Latency percentiles</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand latency percentiles as part of Performance Testing: test design.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Define the user-visible objective and representative workload before generating load. Averages can hide slow tail behavior.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Objectives &amp; workload</li>
<li>Latency percentiles</li>
<li>Throughput &amp; errors</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a performance hypothesis with p95 latency, error-rate and throughput acceptance criteria.</p>
<p>For this topic, focus your notes on <strong>Latency percentiles</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for latency percentiles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does latency percentiles solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener noreferrer">Performance Testing documentation</a></p>
`,headings:[{id:"theory-latency-percentiles",label:"Latency percentiles",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c17_m1_l2",sourceHash:"eb8f3eff15eaa3cc7105e8843c2530b4d203fe919e850e361a9538a4b9598d23"},"m01/p3/s1":{markdown:`# Throughput & errors

## Learning goal
Understand throughput & errors as part of Performance Testing: test design.

## Core concepts
Define the user-visible objective and representative workload before generating load. Averages can hide slow tail behavior.

## Topics in this module
- Objectives & workload
- Latency percentiles
- Throughput & errors

## Guided practice
Write a performance hypothesis with p95 latency, error-rate and throughput acceptance criteria.

For this topic, focus your notes on **Throughput & errors**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for throughput & errors. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does throughput & errors solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Performance Testing documentation](https://grafana.com/docs/k6/latest/)
`,html:`<h3 id="theory-throughput-errors">Throughput &amp; errors</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand throughput &amp; errors as part of Performance Testing: test design.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Define the user-visible objective and representative workload before generating load. Averages can hide slow tail behavior.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Objectives &amp; workload</li>
<li>Latency percentiles</li>
<li>Throughput &amp; errors</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a performance hypothesis with p95 latency, error-rate and throughput acceptance criteria.</p>
<p>For this topic, focus your notes on <strong>Throughput &amp; errors</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for throughput &amp; errors. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does throughput &amp; errors solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener noreferrer">Performance Testing documentation</a></p>
`,headings:[{id:"theory-throughput-errors",label:"Throughput & errors",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c17_m1_l3",sourceHash:"77de33dfeeda076b37a5b8b4bf42e0b095a4a534729e89d0039865f5b65ba6a3"},"m02/p1/s1":{markdown:`# Smoke & baseline

## Learning goal
Understand smoke & baseline as part of Performance Testing: load models.

## Core concepts
Each test type answers a different question about capacity, failure response or sustained behavior.

## Topics in this module
- Smoke & baseline
- Load, stress & spike
- Soak testing

## Guided practice
Plan a bounded smoke test against a disposable local service, including a stop condition.

For this topic, focus your notes on **Smoke & baseline**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for smoke & baseline. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does smoke & baseline solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Performance Testing documentation](https://grafana.com/docs/k6/latest/)
`,html:`<h3 id="theory-smoke-baseline">Smoke &amp; baseline</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand smoke &amp; baseline as part of Performance Testing: load models.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Each test type answers a different question about capacity, failure response or sustained behavior.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Smoke &amp; baseline</li>
<li>Load, stress &amp; spike</li>
<li>Soak testing</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Plan a bounded smoke test against a disposable local service, including a stop condition.</p>
<p>For this topic, focus your notes on <strong>Smoke &amp; baseline</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for smoke &amp; baseline. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does smoke &amp; baseline solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener noreferrer">Performance Testing documentation</a></p>
`,headings:[{id:"theory-smoke-baseline",label:"Smoke & baseline",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c17_m2_l1",sourceHash:"f1fd277c207a1289e0af4ff18e60b1316aff2a1ba427c2d3a104e9d43f563232"},"m02/p2/s1":{markdown:`# Load, stress & spike

## Learning goal
Understand load, stress & spike as part of Performance Testing: load models.

## Core concepts
Each test type answers a different question about capacity, failure response or sustained behavior.

## Topics in this module
- Smoke & baseline
- Load, stress & spike
- Soak testing

## Guided practice
Plan a bounded smoke test against a disposable local service, including a stop condition.

For this topic, focus your notes on **Load, stress & spike**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for load, stress & spike. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does load, stress & spike solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Performance Testing documentation](https://grafana.com/docs/k6/latest/)
`,html:`<h3 id="theory-load-stress-spike">Load, stress &amp; spike</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand load, stress &amp; spike as part of Performance Testing: load models.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Each test type answers a different question about capacity, failure response or sustained behavior.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Smoke &amp; baseline</li>
<li>Load, stress &amp; spike</li>
<li>Soak testing</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Plan a bounded smoke test against a disposable local service, including a stop condition.</p>
<p>For this topic, focus your notes on <strong>Load, stress &amp; spike</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for load, stress &amp; spike. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does load, stress &amp; spike solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener noreferrer">Performance Testing documentation</a></p>
`,headings:[{id:"theory-load-stress-spike",label:"Load, stress & spike",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c17_m2_l2",sourceHash:"4792e02f7f1967a9ec2956cab9a3cc274da92066a5c94dfef685277509e030c7"},"m02/p3/s1":{markdown:`# Soak testing

## Learning goal
Understand soak testing as part of Performance Testing: load models.

## Core concepts
Each test type answers a different question about capacity, failure response or sustained behavior.

## Topics in this module
- Smoke & baseline
- Load, stress & spike
- Soak testing

## Guided practice
Plan a bounded smoke test against a disposable local service, including a stop condition.

For this topic, focus your notes on **Soak testing**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for soak testing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does soak testing solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Performance Testing documentation](https://grafana.com/docs/k6/latest/)
`,html:`<h3 id="theory-soak-testing">Soak testing</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand soak testing as part of Performance Testing: load models.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Each test type answers a different question about capacity, failure response or sustained behavior.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Smoke &amp; baseline</li>
<li>Load, stress &amp; spike</li>
<li>Soak testing</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Plan a bounded smoke test against a disposable local service, including a stop condition.</p>
<p>For this topic, focus your notes on <strong>Soak testing</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for soak testing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does soak testing solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener noreferrer">Performance Testing documentation</a></p>
`,headings:[{id:"theory-soak-testing",label:"Soak testing",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c17_m2_l3",sourceHash:"bd5c7a3daa53a52c47f60de3285e976d5a2646f03331bfea44a2e510938a2a9f"},"m03/p1/s1":{markdown:`# k6 scripts & checks

## Learning goal
Understand k6 scripts & checks as part of Performance Testing: implementation.

## Core concepts
Checks validate responses; test thresholds define acceptance. Keep test data isolated and avoid shared production targets.

## Topics in this module
- k6 scripts & checks
- Data & environment
- Thresholds & reports

## Guided practice
Draft a minimal k6 scenario and explain its virtual-user/rate model and thresholds.

For this topic, focus your notes on **k6 scripts & checks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for k6 scripts & checks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does k6 scripts & checks solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Performance Testing documentation](https://grafana.com/docs/k6/latest/)
`,html:`<h3 id="theory-k6-scripts-checks">k6 scripts &amp; checks</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand k6 scripts &amp; checks as part of Performance Testing: implementation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Checks validate responses; test thresholds define acceptance. Keep test data isolated and avoid shared production targets.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>k6 scripts &amp; checks</li>
<li>Data &amp; environment</li>
<li>Thresholds &amp; reports</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a minimal k6 scenario and explain its virtual-user/rate model and thresholds.</p>
<p>For this topic, focus your notes on <strong>k6 scripts &amp; checks</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for k6 scripts &amp; checks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does k6 scripts &amp; checks solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener noreferrer">Performance Testing documentation</a></p>
`,headings:[{id:"theory-k6-scripts-checks",label:"k6 scripts & checks",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c17_m3_l1",sourceHash:"a7385cc8defb2143fbb40abbe67c47a751f4d0de425d495711ba1c373e9db5b5"},"m03/p2/s1":{markdown:`# Data & environment

## Learning goal
Understand data & environment as part of Performance Testing: implementation.

## Core concepts
Checks validate responses; test thresholds define acceptance. Keep test data isolated and avoid shared production targets.

## Topics in this module
- k6 scripts & checks
- Data & environment
- Thresholds & reports

## Guided practice
Draft a minimal k6 scenario and explain its virtual-user/rate model and thresholds.

For this topic, focus your notes on **Data & environment**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for data & environment. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does data & environment solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Performance Testing documentation](https://grafana.com/docs/k6/latest/)
`,html:`<h3 id="theory-data-environment">Data &amp; environment</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand data &amp; environment as part of Performance Testing: implementation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Checks validate responses; test thresholds define acceptance. Keep test data isolated and avoid shared production targets.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>k6 scripts &amp; checks</li>
<li>Data &amp; environment</li>
<li>Thresholds &amp; reports</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a minimal k6 scenario and explain its virtual-user/rate model and thresholds.</p>
<p>For this topic, focus your notes on <strong>Data &amp; environment</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for data &amp; environment. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does data &amp; environment solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener noreferrer">Performance Testing documentation</a></p>
`,headings:[{id:"theory-data-environment",label:"Data & environment",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c17_m3_l2",sourceHash:"6f296fd39bd006dbd221e158993c424fed0b540057532b0e766f643de7e5a24d"},"m03/p3/s1":{markdown:`# Thresholds & reports

## Learning goal
Understand thresholds & reports as part of Performance Testing: implementation.

## Core concepts
Checks validate responses; test thresholds define acceptance. Keep test data isolated and avoid shared production targets.

## Topics in this module
- k6 scripts & checks
- Data & environment
- Thresholds & reports

## Guided practice
Draft a minimal k6 scenario and explain its virtual-user/rate model and thresholds.

For this topic, focus your notes on **Thresholds & reports**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for thresholds & reports. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does thresholds & reports solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Performance Testing documentation](https://grafana.com/docs/k6/latest/)
`,html:`<h3 id="theory-thresholds-reports">Thresholds &amp; reports</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand thresholds &amp; reports as part of Performance Testing: implementation.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Checks validate responses; test thresholds define acceptance. Keep test data isolated and avoid shared production targets.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>k6 scripts &amp; checks</li>
<li>Data &amp; environment</li>
<li>Thresholds &amp; reports</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draft a minimal k6 scenario and explain its virtual-user/rate model and thresholds.</p>
<p>For this topic, focus your notes on <strong>Thresholds &amp; reports</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for thresholds &amp; reports. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does thresholds &amp; reports solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener noreferrer">Performance Testing documentation</a></p>
`,headings:[{id:"theory-thresholds-reports",label:"Thresholds & reports",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c17_m3_l3",sourceHash:"b368a0daa4bdfd6093ffdb6af28bb746718bae42fdeee7321db74f42f26d9bc1"},"m04/p1/s1":{markdown:`# Bottleneck correlation

## Learning goal
Understand bottleneck correlation as part of Performance Testing: analysis.

## Core concepts
Compare controlled runs and correlate application/resource evidence before attributing a bottleneck.

## Topics in this module
- Bottleneck correlation
- Regression comparison
- Performance capstone

## Guided practice
Produce a baseline-versus-change report with environment, uncertainty and a bounded next experiment.

For this topic, focus your notes on **Bottleneck correlation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for bottleneck correlation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does bottleneck correlation solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Performance Testing documentation](https://grafana.com/docs/k6/latest/)
`,html:`<h3 id="theory-bottleneck-correlation">Bottleneck correlation</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand bottleneck correlation as part of Performance Testing: analysis.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Compare controlled runs and correlate application/resource evidence before attributing a bottleneck.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Bottleneck correlation</li>
<li>Regression comparison</li>
<li>Performance capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Produce a baseline-versus-change report with environment, uncertainty and a bounded next experiment.</p>
<p>For this topic, focus your notes on <strong>Bottleneck correlation</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for bottleneck correlation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does bottleneck correlation solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener noreferrer">Performance Testing documentation</a></p>
`,headings:[{id:"theory-bottleneck-correlation",label:"Bottleneck correlation",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c17_m4_l1",sourceHash:"c4c31aad02006e1096065589a88d3e41316dcdf925b5a23385cd6919d6bdb9b6"},"m04/p2/s1":{markdown:`# Regression comparison

## Learning goal
Understand regression comparison as part of Performance Testing: analysis.

## Core concepts
Compare controlled runs and correlate application/resource evidence before attributing a bottleneck.

## Topics in this module
- Bottleneck correlation
- Regression comparison
- Performance capstone

## Guided practice
Produce a baseline-versus-change report with environment, uncertainty and a bounded next experiment.

For this topic, focus your notes on **Regression comparison**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for regression comparison. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does regression comparison solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Performance Testing documentation](https://grafana.com/docs/k6/latest/)
`,html:`<h3 id="theory-regression-comparison">Regression comparison</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand regression comparison as part of Performance Testing: analysis.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Compare controlled runs and correlate application/resource evidence before attributing a bottleneck.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Bottleneck correlation</li>
<li>Regression comparison</li>
<li>Performance capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Produce a baseline-versus-change report with environment, uncertainty and a bounded next experiment.</p>
<p>For this topic, focus your notes on <strong>Regression comparison</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for regression comparison. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does regression comparison solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener noreferrer">Performance Testing documentation</a></p>
`,headings:[{id:"theory-regression-comparison",label:"Regression comparison",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c17_m4_l2",sourceHash:"717c7637034d86b3af8260fab2764e2210b19c41a53b975af43c9614c5a81891"},"m04/p3/s1":{markdown:`# Performance capstone

## Learning goal
Understand performance capstone as part of Performance Testing: analysis.

## Core concepts
Compare controlled runs and correlate application/resource evidence before attributing a bottleneck.

## Topics in this module
- Bottleneck correlation
- Regression comparison
- Performance capstone

## Guided practice
Produce a baseline-versus-change report with environment, uncertainty and a bounded next experiment.

For this topic, focus your notes on **Performance capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for performance capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does performance capstone solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Performance Testing documentation](https://grafana.com/docs/k6/latest/)
`,html:`<h3 id="theory-performance-capstone">Performance capstone</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand performance capstone as part of Performance Testing: analysis.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Compare controlled runs and correlate application/resource evidence before attributing a bottleneck.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Bottleneck correlation</li>
<li>Regression comparison</li>
<li>Performance capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Produce a baseline-versus-change report with environment, uncertainty and a bounded next experiment.</p>
<p>For this topic, focus your notes on <strong>Performance capstone</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for performance capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does performance capstone solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener noreferrer">Performance Testing documentation</a></p>
`,headings:[{id:"theory-performance-capstone",label:"Performance capstone",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c17_m4_l3",sourceHash:"9bcea385145678fc85d2df1ff010d822fdb01a6cf3558de2f0ac79221124736b"}},n=[{route:"m01/p1/s1",title:"Objectives & workload",body:"# Objectives & workload ## Learning goal Understand objectives & workload as part of Performance Testing: test design. ## Core concepts Define the user-visible objective and representative workload before generating load. Averages can hide slow tail behavior. ## Topics in this module - Objectives & workload - Latency percentiles - Throughput & errors ## Guided practice Write a performance hypothesis with p95 latency, error-rate and throughput acceptance criteria. For this topic, focus your notes on **Objectives & workload**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for objectives & workload. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does objectives & workload solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Performance Testing documentation](https://grafana.com/docs/k6/latest/)"},{route:"m01/p2/s1",title:"Latency percentiles",body:"# Latency percentiles ## Learning goal Understand latency percentiles as part of Performance Testing: test design. ## Core concepts Define the user-visible objective and representative workload before generating load. Averages can hide slow tail behavior. ## Topics in this module - Objectives & workload - Latency percentiles - Throughput & errors ## Guided practice Write a performance hypothesis with p95 latency, error-rate and throughput acceptance criteria. For this topic, focus your notes on **Latency percentiles**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for latency percentiles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does latency percentiles solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Performance Testing documentation](https://grafana.com/docs/k6/latest/)"},{route:"m01/p3/s1",title:"Throughput & errors",body:"# Throughput & errors ## Learning goal Understand throughput & errors as part of Performance Testing: test design. ## Core concepts Define the user-visible objective and representative workload before generating load. Averages can hide slow tail behavior. ## Topics in this module - Objectives & workload - Latency percentiles - Throughput & errors ## Guided practice Write a performance hypothesis with p95 latency, error-rate and throughput acceptance criteria. For this topic, focus your notes on **Throughput & errors**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for throughput & errors. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does throughput & errors solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Performance Testing documentation](https://grafana.com/docs/k6/latest/)"},{route:"m02/p1/s1",title:"Smoke & baseline",body:"# Smoke & baseline ## Learning goal Understand smoke & baseline as part of Performance Testing: load models. ## Core concepts Each test type answers a different question about capacity, failure response or sustained behavior. ## Topics in this module - Smoke & baseline - Load, stress & spike - Soak testing ## Guided practice Plan a bounded smoke test against a disposable local service, including a stop condition. For this topic, focus your notes on **Smoke & baseline**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for smoke & baseline. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does smoke & baseline solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Performance Testing documentation](https://grafana.com/docs/k6/latest/)"},{route:"m02/p2/s1",title:"Load, stress & spike",body:"# Load, stress & spike ## Learning goal Understand load, stress & spike as part of Performance Testing: load models. ## Core concepts Each test type answers a different question about capacity, failure response or sustained behavior. ## Topics in this module - Smoke & baseline - Load, stress & spike - Soak testing ## Guided practice Plan a bounded smoke test against a disposable local service, including a stop condition. For this topic, focus your notes on **Load, stress & spike**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for load, stress & spike. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does load, stress & spike solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Performance Testing documentation](https://grafana.com/docs/k6/latest/)"},{route:"m02/p3/s1",title:"Soak testing",body:"# Soak testing ## Learning goal Understand soak testing as part of Performance Testing: load models. ## Core concepts Each test type answers a different question about capacity, failure response or sustained behavior. ## Topics in this module - Smoke & baseline - Load, stress & spike - Soak testing ## Guided practice Plan a bounded smoke test against a disposable local service, including a stop condition. For this topic, focus your notes on **Soak testing**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for soak testing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does soak testing solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Performance Testing documentation](https://grafana.com/docs/k6/latest/)"},{route:"m03/p1/s1",title:"k6 scripts & checks",body:"# k6 scripts & checks ## Learning goal Understand k6 scripts & checks as part of Performance Testing: implementation. ## Core concepts Checks validate responses; test thresholds define acceptance. Keep test data isolated and avoid shared production targets. ## Topics in this module - k6 scripts & checks - Data & environment - Thresholds & reports ## Guided practice Draft a minimal k6 scenario and explain its virtual-user/rate model and thresholds. For this topic, focus your notes on **k6 scripts & checks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for k6 scripts & checks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does k6 scripts & checks solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Performance Testing documentation](https://grafana.com/docs/k6/latest/)"},{route:"m03/p2/s1",title:"Data & environment",body:"# Data & environment ## Learning goal Understand data & environment as part of Performance Testing: implementation. ## Core concepts Checks validate responses; test thresholds define acceptance. Keep test data isolated and avoid shared production targets. ## Topics in this module - k6 scripts & checks - Data & environment - Thresholds & reports ## Guided practice Draft a minimal k6 scenario and explain its virtual-user/rate model and thresholds. For this topic, focus your notes on **Data & environment**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for data & environment. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does data & environment solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Performance Testing documentation](https://grafana.com/docs/k6/latest/)"},{route:"m03/p3/s1",title:"Thresholds & reports",body:"# Thresholds & reports ## Learning goal Understand thresholds & reports as part of Performance Testing: implementation. ## Core concepts Checks validate responses; test thresholds define acceptance. Keep test data isolated and avoid shared production targets. ## Topics in this module - k6 scripts & checks - Data & environment - Thresholds & reports ## Guided practice Draft a minimal k6 scenario and explain its virtual-user/rate model and thresholds. For this topic, focus your notes on **Thresholds & reports**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for thresholds & reports. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does thresholds & reports solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Performance Testing documentation](https://grafana.com/docs/k6/latest/)"},{route:"m04/p1/s1",title:"Bottleneck correlation",body:"# Bottleneck correlation ## Learning goal Understand bottleneck correlation as part of Performance Testing: analysis. ## Core concepts Compare controlled runs and correlate application/resource evidence before attributing a bottleneck. ## Topics in this module - Bottleneck correlation - Regression comparison - Performance capstone ## Guided practice Produce a baseline-versus-change report with environment, uncertainty and a bounded next experiment. For this topic, focus your notes on **Bottleneck correlation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for bottleneck correlation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does bottleneck correlation solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Performance Testing documentation](https://grafana.com/docs/k6/latest/)"},{route:"m04/p2/s1",title:"Regression comparison",body:"# Regression comparison ## Learning goal Understand regression comparison as part of Performance Testing: analysis. ## Core concepts Compare controlled runs and correlate application/resource evidence before attributing a bottleneck. ## Topics in this module - Bottleneck correlation - Regression comparison - Performance capstone ## Guided practice Produce a baseline-versus-change report with environment, uncertainty and a bounded next experiment. For this topic, focus your notes on **Regression comparison**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for regression comparison. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does regression comparison solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Performance Testing documentation](https://grafana.com/docs/k6/latest/)"},{route:"m04/p3/s1",title:"Performance capstone",body:"# Performance capstone ## Learning goal Understand performance capstone as part of Performance Testing: analysis. ## Core concepts Compare controlled runs and correlate application/resource evidence before attributing a bottleneck. ## Topics in this module - Bottleneck correlation - Regression comparison - Performance capstone ## Guided practice Produce a baseline-versus-change report with environment, uncertainty and a bounded next experiment. For this topic, focus your notes on **Performance capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for performance capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does performance capstone solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Performance Testing documentation](https://grafana.com/docs/k6/latest/)"}],t={modules:e,pages:o,search:n};export{t as default,e as modules,o as pages,n as search};
