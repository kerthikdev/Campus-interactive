const e=[{id:"m01",number:1,title:"AWS foundations",parts:[{id:"p1",title:"Regions & Availability Zones",topics:[{route:"m01/p1/s1",title:"Regions & Availability Zones",words:203,minutes:2}]},{id:"p2",title:"IAM identities & roles",topics:[{route:"m01/p2/s1",title:"IAM identities & roles",words:203,minutes:2}]},{id:"p3",title:"Billing & budgets",topics:[{route:"m01/p3/s1",title:"Billing & budgets",words:198,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Compute & networking",parts:[{id:"p1",title:"EC2 & security groups",topics:[{route:"m02/p1/s1",title:"EC2 & security groups",words:204,minutes:2}]},{id:"p2",title:"VPC subnets & routing",topics:[{route:"m02/p2/s1",title:"VPC subnets & routing",words:204,minutes:2}]},{id:"p3",title:"Load balancing & DNS",topics:[{route:"m02/p3/s1",title:"Load balancing & DNS",words:204,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Data & access",parts:[{id:"p1",title:"S3 object storage",topics:[{route:"m03/p1/s1",title:"S3 object storage",words:192,minutes:2}]},{id:"p2",title:"Database fundamentals",topics:[{route:"m03/p2/s1",title:"Database fundamentals",words:187,minutes:2}]},{id:"p3",title:"Secrets & short-lived access",topics:[{route:"m03/p3/s1",title:"Secrets & short-lived access",words:197,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Operations",parts:[{id:"p1",title:"CloudWatch & audit trails",topics:[{route:"m04/p1/s1",title:"CloudWatch & audit trails",words:202,minutes:2}]},{id:"p2",title:"Availability & recovery",topics:[{route:"m04/p2/s1",title:"Availability & recovery",words:197,minutes:2}]},{id:"p3",title:"AWS architecture capstone",topics:[{route:"m04/p3/s1",title:"AWS architecture capstone",words:197,minutes:2}]}],topics:3,minutes:4}],i={"m01/p1/s1":{markdown:`# Regions & Availability Zones

## Learning goal
Understand regions & availability zones as part of Cloud (AWS): aws foundations.

## Core concepts
Cloud design combines identity, network placement and resource lifecycle. Pricing and service capabilities must be checked for the chosen region.

## Topics in this module
- Regions & Availability Zones
- IAM identities & roles
- Billing & budgets

## Guided practice
Draw a sandbox account boundary and a budget/cleanup plan before provisioning resources.

For this topic, focus your notes on **Regions & Availability Zones**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for regions & availability zones. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does regions & availability zones solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Cloud (AWS) documentation](https://docs.aws.amazon.com/)
`,html:`<h3 id="theory-regions-availability-zones">Regions &amp; Availability Zones</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand regions &amp; availability zones as part of Cloud (AWS): aws foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Cloud design combines identity, network placement and resource lifecycle. Pricing and service capabilities must be checked for the chosen region.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Regions &amp; Availability Zones</li>
<li>IAM identities &amp; roles</li>
<li>Billing &amp; budgets</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draw a sandbox account boundary and a budget/cleanup plan before provisioning resources.</p>
<p>For this topic, focus your notes on <strong>Regions &amp; Availability Zones</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for regions &amp; availability zones. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does regions &amp; availability zones solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.aws.amazon.com/" target="_blank" rel="noopener noreferrer">Cloud (AWS) documentation</a></p>
`,headings:[{id:"theory-regions-availability-zones",label:"Regions & Availability Zones",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c11_m1_l1",sourceHash:"5c021e5b92d813d8d57b88c080deda6eb9550f1f59358e17cdefc518db47f1e3"},"m01/p2/s1":{markdown:`# IAM identities & roles

## Learning goal
Understand iam identities & roles as part of Cloud (AWS): aws foundations.

## Core concepts
Cloud design combines identity, network placement and resource lifecycle. Pricing and service capabilities must be checked for the chosen region.

## Topics in this module
- Regions & Availability Zones
- IAM identities & roles
- Billing & budgets

## Guided practice
Draw a sandbox account boundary and a budget/cleanup plan before provisioning resources.

For this topic, focus your notes on **IAM identities & roles**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for iam identities & roles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does iam identities & roles solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Cloud (AWS) documentation](https://docs.aws.amazon.com/)
`,html:`<h3 id="theory-iam-identities-roles">IAM identities &amp; roles</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand iam identities &amp; roles as part of Cloud (AWS): aws foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Cloud design combines identity, network placement and resource lifecycle. Pricing and service capabilities must be checked for the chosen region.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Regions &amp; Availability Zones</li>
<li>IAM identities &amp; roles</li>
<li>Billing &amp; budgets</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draw a sandbox account boundary and a budget/cleanup plan before provisioning resources.</p>
<p>For this topic, focus your notes on <strong>IAM identities &amp; roles</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for iam identities &amp; roles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does iam identities &amp; roles solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.aws.amazon.com/" target="_blank" rel="noopener noreferrer">Cloud (AWS) documentation</a></p>
`,headings:[{id:"theory-iam-identities-roles",label:"IAM identities & roles",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c11_m1_l2",sourceHash:"4a7457bc61d29ba4d9148c9093b9e87e238cdcf19758989e15fded5e8f8be0bf"},"m01/p3/s1":{markdown:`# Billing & budgets

## Learning goal
Understand billing & budgets as part of Cloud (AWS): aws foundations.

## Core concepts
Cloud design combines identity, network placement and resource lifecycle. Pricing and service capabilities must be checked for the chosen region.

## Topics in this module
- Regions & Availability Zones
- IAM identities & roles
- Billing & budgets

## Guided practice
Draw a sandbox account boundary and a budget/cleanup plan before provisioning resources.

For this topic, focus your notes on **Billing & budgets**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for billing & budgets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does billing & budgets solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Cloud (AWS) documentation](https://docs.aws.amazon.com/)
`,html:`<h3 id="theory-billing-budgets">Billing &amp; budgets</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand billing &amp; budgets as part of Cloud (AWS): aws foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Cloud design combines identity, network placement and resource lifecycle. Pricing and service capabilities must be checked for the chosen region.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Regions &amp; Availability Zones</li>
<li>IAM identities &amp; roles</li>
<li>Billing &amp; budgets</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draw a sandbox account boundary and a budget/cleanup plan before provisioning resources.</p>
<p>For this topic, focus your notes on <strong>Billing &amp; budgets</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for billing &amp; budgets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does billing &amp; budgets solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.aws.amazon.com/" target="_blank" rel="noopener noreferrer">Cloud (AWS) documentation</a></p>
`,headings:[{id:"theory-billing-budgets",label:"Billing & budgets",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c11_m1_l3",sourceHash:"0cb85c7321d170feda69d23b7ab0abedf20199e967b212c064315e2256bfda31"},"m02/p1/s1":{markdown:`# EC2 & security groups

## Learning goal
Understand ec2 & security groups as part of Cloud (AWS): compute & networking.

## Core concepts
Routing, security groups and listeners play different roles in reaching a service. Avoid public exposure of unnecessary management/data ports.

## Topics in this module
- EC2 & security groups
- VPC subnets & routing
- Load balancing & DNS

## Guided practice
Design a VPC diagram showing public ingress and a private application/data path.

For this topic, focus your notes on **EC2 & security groups**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ec2 & security groups. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does ec2 & security groups solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Cloud (AWS) documentation](https://docs.aws.amazon.com/)
`,html:`<h3 id="theory-ec2-security-groups">EC2 &amp; security groups</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand ec2 &amp; security groups as part of Cloud (AWS): compute &amp; networking.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Routing, security groups and listeners play different roles in reaching a service. Avoid public exposure of unnecessary management/data ports.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>EC2 &amp; security groups</li>
<li>VPC subnets &amp; routing</li>
<li>Load balancing &amp; DNS</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a VPC diagram showing public ingress and a private application/data path.</p>
<p>For this topic, focus your notes on <strong>EC2 &amp; security groups</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ec2 &amp; security groups. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does ec2 &amp; security groups solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.aws.amazon.com/" target="_blank" rel="noopener noreferrer">Cloud (AWS) documentation</a></p>
`,headings:[{id:"theory-ec2-security-groups",label:"EC2 & security groups",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c11_m2_l1",sourceHash:"905db04e97c3eed7d636ba26cdfaf8ca9a040331dfa66c95f85ec4086df4e490"},"m02/p2/s1":{markdown:`# VPC subnets & routing

## Learning goal
Understand vpc subnets & routing as part of Cloud (AWS): compute & networking.

## Core concepts
Routing, security groups and listeners play different roles in reaching a service. Avoid public exposure of unnecessary management/data ports.

## Topics in this module
- EC2 & security groups
- VPC subnets & routing
- Load balancing & DNS

## Guided practice
Design a VPC diagram showing public ingress and a private application/data path.

For this topic, focus your notes on **VPC subnets & routing**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for vpc subnets & routing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does vpc subnets & routing solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Cloud (AWS) documentation](https://docs.aws.amazon.com/)
`,html:`<h3 id="theory-vpc-subnets-routing">VPC subnets &amp; routing</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand vpc subnets &amp; routing as part of Cloud (AWS): compute &amp; networking.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Routing, security groups and listeners play different roles in reaching a service. Avoid public exposure of unnecessary management/data ports.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>EC2 &amp; security groups</li>
<li>VPC subnets &amp; routing</li>
<li>Load balancing &amp; DNS</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a VPC diagram showing public ingress and a private application/data path.</p>
<p>For this topic, focus your notes on <strong>VPC subnets &amp; routing</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for vpc subnets &amp; routing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does vpc subnets &amp; routing solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.aws.amazon.com/" target="_blank" rel="noopener noreferrer">Cloud (AWS) documentation</a></p>
`,headings:[{id:"theory-vpc-subnets-routing",label:"VPC subnets & routing",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c11_m2_l2",sourceHash:"3d21ce2f999669233f51e81b82bbfe61878d7d2a57336f7e255833d3b880fd39"},"m02/p3/s1":{markdown:`# Load balancing & DNS

## Learning goal
Understand load balancing & dns as part of Cloud (AWS): compute & networking.

## Core concepts
Routing, security groups and listeners play different roles in reaching a service. Avoid public exposure of unnecessary management/data ports.

## Topics in this module
- EC2 & security groups
- VPC subnets & routing
- Load balancing & DNS

## Guided practice
Design a VPC diagram showing public ingress and a private application/data path.

For this topic, focus your notes on **Load balancing & DNS**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for load balancing & dns. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does load balancing & dns solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Cloud (AWS) documentation](https://docs.aws.amazon.com/)
`,html:`<h3 id="theory-load-balancing-dns">Load balancing &amp; DNS</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand load balancing &amp; dns as part of Cloud (AWS): compute &amp; networking.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Routing, security groups and listeners play different roles in reaching a service. Avoid public exposure of unnecessary management/data ports.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>EC2 &amp; security groups</li>
<li>VPC subnets &amp; routing</li>
<li>Load balancing &amp; DNS</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Design a VPC diagram showing public ingress and a private application/data path.</p>
<p>For this topic, focus your notes on <strong>Load balancing &amp; DNS</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for load balancing &amp; dns. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does load balancing &amp; dns solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.aws.amazon.com/" target="_blank" rel="noopener noreferrer">Cloud (AWS) documentation</a></p>
`,headings:[{id:"theory-load-balancing-dns",label:"Load balancing & DNS",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c11_m2_l3",sourceHash:"3fa1d084b2dd88239d43bc394afec65314fe09d51b7ab7ed4839e840aaae03f1"},"m03/p1/s1":{markdown:`# S3 object storage

## Learning goal
Understand s3 object storage as part of Cloud (AWS): data & access.

## Core concepts
Choose storage by access and durability needs, and scope identities to required actions.

## Topics in this module
- S3 object storage
- Database fundamentals
- Secrets & short-lived access

## Guided practice
Write a least-privilege access description for an app that reads one approved object prefix.

For this topic, focus your notes on **S3 object storage**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for s3 object storage. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does s3 object storage solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Cloud (AWS) documentation](https://docs.aws.amazon.com/)
`,html:`<h3 id="theory-s3-object-storage">S3 object storage</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand s3 object storage as part of Cloud (AWS): data &amp; access.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Choose storage by access and durability needs, and scope identities to required actions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>S3 object storage</li>
<li>Database fundamentals</li>
<li>Secrets &amp; short-lived access</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a least-privilege access description for an app that reads one approved object prefix.</p>
<p>For this topic, focus your notes on <strong>S3 object storage</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for s3 object storage. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does s3 object storage solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.aws.amazon.com/" target="_blank" rel="noopener noreferrer">Cloud (AWS) documentation</a></p>
`,headings:[{id:"theory-s3-object-storage",label:"S3 object storage",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c11_m3_l1",sourceHash:"f2743fa5f3940d13251d77a51aec9fc2d483670672ca91faa876faad65cd4045"},"m03/p2/s1":{markdown:`# Database fundamentals

## Learning goal
Understand database fundamentals as part of Cloud (AWS): data & access.

## Core concepts
Choose storage by access and durability needs, and scope identities to required actions.

## Topics in this module
- S3 object storage
- Database fundamentals
- Secrets & short-lived access

## Guided practice
Write a least-privilege access description for an app that reads one approved object prefix.

For this topic, focus your notes on **Database fundamentals**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for database fundamentals. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does database fundamentals solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Cloud (AWS) documentation](https://docs.aws.amazon.com/)
`,html:`<h3 id="theory-database-fundamentals">Database fundamentals</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand database fundamentals as part of Cloud (AWS): data &amp; access.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Choose storage by access and durability needs, and scope identities to required actions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>S3 object storage</li>
<li>Database fundamentals</li>
<li>Secrets &amp; short-lived access</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a least-privilege access description for an app that reads one approved object prefix.</p>
<p>For this topic, focus your notes on <strong>Database fundamentals</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for database fundamentals. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does database fundamentals solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.aws.amazon.com/" target="_blank" rel="noopener noreferrer">Cloud (AWS) documentation</a></p>
`,headings:[{id:"theory-database-fundamentals",label:"Database fundamentals",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c11_m3_l2",sourceHash:"47c6f89ea00e5d4fc9f34a2db5570b23b99b0f4d306f1463b0d8cdaaf7b1ddd4"},"m03/p3/s1":{markdown:`# Secrets & short-lived access

## Learning goal
Understand secrets & short-lived access as part of Cloud (AWS): data & access.

## Core concepts
Choose storage by access and durability needs, and scope identities to required actions.

## Topics in this module
- S3 object storage
- Database fundamentals
- Secrets & short-lived access

## Guided practice
Write a least-privilege access description for an app that reads one approved object prefix.

For this topic, focus your notes on **Secrets & short-lived access**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for secrets & short-lived access. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does secrets & short-lived access solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Cloud (AWS) documentation](https://docs.aws.amazon.com/)
`,html:`<h3 id="theory-secrets-short-lived-access">Secrets &amp; short-lived access</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand secrets &amp; short-lived access as part of Cloud (AWS): data &amp; access.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Choose storage by access and durability needs, and scope identities to required actions.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>S3 object storage</li>
<li>Database fundamentals</li>
<li>Secrets &amp; short-lived access</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a least-privilege access description for an app that reads one approved object prefix.</p>
<p>For this topic, focus your notes on <strong>Secrets &amp; short-lived access</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for secrets &amp; short-lived access. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does secrets &amp; short-lived access solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.aws.amazon.com/" target="_blank" rel="noopener noreferrer">Cloud (AWS) documentation</a></p>
`,headings:[{id:"theory-secrets-short-lived-access",label:"Secrets & short-lived access",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c11_m3_l3",sourceHash:"9f91878fb030455b56266989da57619991d2a1824e5dc9ca76a1dd21104fcd42"},"m04/p1/s1":{markdown:`# CloudWatch & audit trails

## Learning goal
Understand cloudwatch & audit trails as part of Cloud (AWS): operations.

## Core concepts
Monitoring, audit evidence, backup and recovery have distinct requirements. A resource that exists is not necessarily an available application.

## Topics in this module
- CloudWatch & audit trails
- Availability & recovery
- AWS architecture capstone

## Guided practice
Produce a deployment architecture with identity, metrics, backup validation and an explicit cost/teardown checklist.

For this topic, focus your notes on **CloudWatch & audit trails**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for cloudwatch & audit trails. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does cloudwatch & audit trails solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Cloud (AWS) documentation](https://docs.aws.amazon.com/)
`,html:`<h3 id="theory-cloudwatch-audit-trails">CloudWatch &amp; audit trails</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand cloudwatch &amp; audit trails as part of Cloud (AWS): operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Monitoring, audit evidence, backup and recovery have distinct requirements. A resource that exists is not necessarily an available application.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>CloudWatch &amp; audit trails</li>
<li>Availability &amp; recovery</li>
<li>AWS architecture capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Produce a deployment architecture with identity, metrics, backup validation and an explicit cost/teardown checklist.</p>
<p>For this topic, focus your notes on <strong>CloudWatch &amp; audit trails</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for cloudwatch &amp; audit trails. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does cloudwatch &amp; audit trails solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.aws.amazon.com/" target="_blank" rel="noopener noreferrer">Cloud (AWS) documentation</a></p>
`,headings:[{id:"theory-cloudwatch-audit-trails",label:"CloudWatch & audit trails",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c11_m4_l1",sourceHash:"8b947f81da9310eaf67a3cb8076b7bc079884cf990af75b4dad60314f2d53d83"},"m04/p2/s1":{markdown:`# Availability & recovery

## Learning goal
Understand availability & recovery as part of Cloud (AWS): operations.

## Core concepts
Monitoring, audit evidence, backup and recovery have distinct requirements. A resource that exists is not necessarily an available application.

## Topics in this module
- CloudWatch & audit trails
- Availability & recovery
- AWS architecture capstone

## Guided practice
Produce a deployment architecture with identity, metrics, backup validation and an explicit cost/teardown checklist.

For this topic, focus your notes on **Availability & recovery**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for availability & recovery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does availability & recovery solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Cloud (AWS) documentation](https://docs.aws.amazon.com/)
`,html:`<h3 id="theory-availability-recovery">Availability &amp; recovery</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand availability &amp; recovery as part of Cloud (AWS): operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Monitoring, audit evidence, backup and recovery have distinct requirements. A resource that exists is not necessarily an available application.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>CloudWatch &amp; audit trails</li>
<li>Availability &amp; recovery</li>
<li>AWS architecture capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Produce a deployment architecture with identity, metrics, backup validation and an explicit cost/teardown checklist.</p>
<p>For this topic, focus your notes on <strong>Availability &amp; recovery</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for availability &amp; recovery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does availability &amp; recovery solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.aws.amazon.com/" target="_blank" rel="noopener noreferrer">Cloud (AWS) documentation</a></p>
`,headings:[{id:"theory-availability-recovery",label:"Availability & recovery",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c11_m4_l2",sourceHash:"cab023e976e94362e87edc3a8657a5f2755f60b4824bca8407f80da2376ba375"},"m04/p3/s1":{markdown:`# AWS architecture capstone

## Learning goal
Understand aws architecture capstone as part of Cloud (AWS): operations.

## Core concepts
Monitoring, audit evidence, backup and recovery have distinct requirements. A resource that exists is not necessarily an available application.

## Topics in this module
- CloudWatch & audit trails
- Availability & recovery
- AWS architecture capstone

## Guided practice
Produce a deployment architecture with identity, metrics, backup validation and an explicit cost/teardown checklist.

For this topic, focus your notes on **AWS architecture capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for aws architecture capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does aws architecture capstone solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Cloud (AWS) documentation](https://docs.aws.amazon.com/)
`,html:`<h3 id="theory-aws-architecture-capstone">AWS architecture capstone</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand aws architecture capstone as part of Cloud (AWS): operations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Monitoring, audit evidence, backup and recovery have distinct requirements. A resource that exists is not necessarily an available application.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>CloudWatch &amp; audit trails</li>
<li>Availability &amp; recovery</li>
<li>AWS architecture capstone</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Produce a deployment architecture with identity, metrics, backup validation and an explicit cost/teardown checklist.</p>
<p>For this topic, focus your notes on <strong>AWS architecture capstone</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for aws architecture capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does aws architecture capstone solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://docs.aws.amazon.com/" target="_blank" rel="noopener noreferrer">Cloud (AWS) documentation</a></p>
`,headings:[{id:"theory-aws-architecture-capstone",label:"AWS architecture capstone",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c11_m4_l3",sourceHash:"7d32aa91a3461cbe5b5f99c3d60bdb4e4d09b656237b84dbb44b4d9f56536f7e"}},o=[{route:"m01/p1/s1",title:"Regions & Availability Zones",body:"# Regions & Availability Zones ## Learning goal Understand regions & availability zones as part of Cloud (AWS): aws foundations. ## Core concepts Cloud design combines identity, network placement and resource lifecycle. Pricing and service capabilities must be checked for the chosen region. ## Topics in this module - Regions & Availability Zones - IAM identities & roles - Billing & budgets ## Guided practice Draw a sandbox account boundary and a budget/cleanup plan before provisioning resources. For this topic, focus your notes on **Regions & Availability Zones**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for regions & availability zones. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does regions & availability zones solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Cloud (AWS) documentation](https://docs.aws.amazon.com/)"},{route:"m01/p2/s1",title:"IAM identities & roles",body:"# IAM identities & roles ## Learning goal Understand iam identities & roles as part of Cloud (AWS): aws foundations. ## Core concepts Cloud design combines identity, network placement and resource lifecycle. Pricing and service capabilities must be checked for the chosen region. ## Topics in this module - Regions & Availability Zones - IAM identities & roles - Billing & budgets ## Guided practice Draw a sandbox account boundary and a budget/cleanup plan before provisioning resources. For this topic, focus your notes on **IAM identities & roles**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for iam identities & roles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does iam identities & roles solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Cloud (AWS) documentation](https://docs.aws.amazon.com/)"},{route:"m01/p3/s1",title:"Billing & budgets",body:"# Billing & budgets ## Learning goal Understand billing & budgets as part of Cloud (AWS): aws foundations. ## Core concepts Cloud design combines identity, network placement and resource lifecycle. Pricing and service capabilities must be checked for the chosen region. ## Topics in this module - Regions & Availability Zones - IAM identities & roles - Billing & budgets ## Guided practice Draw a sandbox account boundary and a budget/cleanup plan before provisioning resources. For this topic, focus your notes on **Billing & budgets**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for billing & budgets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does billing & budgets solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Cloud (AWS) documentation](https://docs.aws.amazon.com/)"},{route:"m02/p1/s1",title:"EC2 & security groups",body:"# EC2 & security groups ## Learning goal Understand ec2 & security groups as part of Cloud (AWS): compute & networking. ## Core concepts Routing, security groups and listeners play different roles in reaching a service. Avoid public exposure of unnecessary management/data ports. ## Topics in this module - EC2 & security groups - VPC subnets & routing - Load balancing & DNS ## Guided practice Design a VPC diagram showing public ingress and a private application/data path. For this topic, focus your notes on **EC2 & security groups**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ec2 & security groups. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does ec2 & security groups solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Cloud (AWS) documentation](https://docs.aws.amazon.com/)"},{route:"m02/p2/s1",title:"VPC subnets & routing",body:"# VPC subnets & routing ## Learning goal Understand vpc subnets & routing as part of Cloud (AWS): compute & networking. ## Core concepts Routing, security groups and listeners play different roles in reaching a service. Avoid public exposure of unnecessary management/data ports. ## Topics in this module - EC2 & security groups - VPC subnets & routing - Load balancing & DNS ## Guided practice Design a VPC diagram showing public ingress and a private application/data path. For this topic, focus your notes on **VPC subnets & routing**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for vpc subnets & routing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does vpc subnets & routing solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Cloud (AWS) documentation](https://docs.aws.amazon.com/)"},{route:"m02/p3/s1",title:"Load balancing & DNS",body:"# Load balancing & DNS ## Learning goal Understand load balancing & dns as part of Cloud (AWS): compute & networking. ## Core concepts Routing, security groups and listeners play different roles in reaching a service. Avoid public exposure of unnecessary management/data ports. ## Topics in this module - EC2 & security groups - VPC subnets & routing - Load balancing & DNS ## Guided practice Design a VPC diagram showing public ingress and a private application/data path. For this topic, focus your notes on **Load balancing & DNS**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for load balancing & dns. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does load balancing & dns solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Cloud (AWS) documentation](https://docs.aws.amazon.com/)"},{route:"m03/p1/s1",title:"S3 object storage",body:"# S3 object storage ## Learning goal Understand s3 object storage as part of Cloud (AWS): data & access. ## Core concepts Choose storage by access and durability needs, and scope identities to required actions. ## Topics in this module - S3 object storage - Database fundamentals - Secrets & short-lived access ## Guided practice Write a least-privilege access description for an app that reads one approved object prefix. For this topic, focus your notes on **S3 object storage**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for s3 object storage. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does s3 object storage solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Cloud (AWS) documentation](https://docs.aws.amazon.com/)"},{route:"m03/p2/s1",title:"Database fundamentals",body:"# Database fundamentals ## Learning goal Understand database fundamentals as part of Cloud (AWS): data & access. ## Core concepts Choose storage by access and durability needs, and scope identities to required actions. ## Topics in this module - S3 object storage - Database fundamentals - Secrets & short-lived access ## Guided practice Write a least-privilege access description for an app that reads one approved object prefix. For this topic, focus your notes on **Database fundamentals**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for database fundamentals. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does database fundamentals solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Cloud (AWS) documentation](https://docs.aws.amazon.com/)"},{route:"m03/p3/s1",title:"Secrets & short-lived access",body:"# Secrets & short-lived access ## Learning goal Understand secrets & short-lived access as part of Cloud (AWS): data & access. ## Core concepts Choose storage by access and durability needs, and scope identities to required actions. ## Topics in this module - S3 object storage - Database fundamentals - Secrets & short-lived access ## Guided practice Write a least-privilege access description for an app that reads one approved object prefix. For this topic, focus your notes on **Secrets & short-lived access**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for secrets & short-lived access. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does secrets & short-lived access solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Cloud (AWS) documentation](https://docs.aws.amazon.com/)"},{route:"m04/p1/s1",title:"CloudWatch & audit trails",body:"# CloudWatch & audit trails ## Learning goal Understand cloudwatch & audit trails as part of Cloud (AWS): operations. ## Core concepts Monitoring, audit evidence, backup and recovery have distinct requirements. A resource that exists is not necessarily an available application. ## Topics in this module - CloudWatch & audit trails - Availability & recovery - AWS architecture capstone ## Guided practice Produce a deployment architecture with identity, metrics, backup validation and an explicit cost/teardown checklist. For this topic, focus your notes on **CloudWatch & audit trails**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for cloudwatch & audit trails. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does cloudwatch & audit trails solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Cloud (AWS) documentation](https://docs.aws.amazon.com/)"},{route:"m04/p2/s1",title:"Availability & recovery",body:"# Availability & recovery ## Learning goal Understand availability & recovery as part of Cloud (AWS): operations. ## Core concepts Monitoring, audit evidence, backup and recovery have distinct requirements. A resource that exists is not necessarily an available application. ## Topics in this module - CloudWatch & audit trails - Availability & recovery - AWS architecture capstone ## Guided practice Produce a deployment architecture with identity, metrics, backup validation and an explicit cost/teardown checklist. For this topic, focus your notes on **Availability & recovery**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for availability & recovery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does availability & recovery solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Cloud (AWS) documentation](https://docs.aws.amazon.com/)"},{route:"m04/p3/s1",title:"AWS architecture capstone",body:"# AWS architecture capstone ## Learning goal Understand aws architecture capstone as part of Cloud (AWS): operations. ## Core concepts Monitoring, audit evidence, backup and recovery have distinct requirements. A resource that exists is not necessarily an available application. ## Topics in this module - CloudWatch & audit trails - Availability & recovery - AWS architecture capstone ## Guided practice Produce a deployment architecture with identity, metrics, backup validation and an explicit cost/teardown checklist. For this topic, focus your notes on **AWS architecture capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for aws architecture capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does aws architecture capstone solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Cloud (AWS) documentation](https://docs.aws.amazon.com/)"}],n={modules:e,pages:i,search:o};export{n as default,e as modules,i as pages,o as search};
