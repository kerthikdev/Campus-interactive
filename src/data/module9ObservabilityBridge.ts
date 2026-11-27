export const module9ObservabilityBridge = String.raw`

### 13.4 From Linux logs and monitoring to observability platforms

Linux is the foundation of production observability. Local files, the systemd journal, application stdout/stderr, process statistics and host health give engineers the raw evidence. An observability platform collects that evidence from many machines and services, keeps it searchable, connects related signals and can notify a team when users are affected.

| Linux foundation | Production observability capability | Why the connection matters |
| --- | --- | --- |
| /var/log/syslog and /var/log/messages | Centralized system-log search | Compare an event across hosts instead of logging into each server. |
| /var/log/auth.log and /var/log/secure | Security monitoring and audit trails | Investigate failed and successful access consistently. |
| journalctl and service stdout/stderr | Journal and container log collection | Capture service events even when applications do not write files. |
| dmesg and journalctl -k | Kernel-event monitoring | Relate storage, memory and network events to application failures. |
| logrotate and retention settings | Production retention policy | Keep useful evidence while managing disk use and cost. |
| Plain-text or JSON logs | Structured log parsing and filtering | Search fields such as service, level, request ID and environment. |
| CPU, memory, disk, I/O, network and process statistics | Infrastructure metrics and dashboards | Detect resource pressure before it becomes an outage. |
| HTTP latency, request rate and error rate | Service-level indicators, alerts and APM | Measure the user-facing impact of a failure. |
| Request or trace IDs in logs | Distributed tracing | Follow one request through multiple services. |

### 13.5 The three signals work together

A production incident is rarely solved with one signal alone. Use **metrics** to notice a change, **logs** to inspect events around it and **traces** to find where one request spent time.

For example, an API's p95 latency alert fires. A dashboard shows CPU is normal but database wait time has increased. Filter the API logs by the affected time range and request ID, then use the trace to confirm the slow database operation. This is evidence-led troubleshooting, not guesswork.

### 13.6 Common platform building blocks

| Building block | Examples | Role |
| --- | --- | --- |
| Metrics collection and storage | Prometheus, VictoriaMetrics | Scrape or receive time-series measurements, label them and query trends. |
| Dashboards and alerting | Grafana, Datadog, New Relic | Visualize metrics and logs, define alerts and share operational views. |
| Log aggregation | Grafana Loki, Elasticsearch, OpenSearch | Store and search logs from multiple services and hosts. |
| Log shipping agents | Fluent Bit, Filebeat, Vector | Read files, containers or journals, add metadata, buffer safely and forward data. |
| Telemetry standard | OpenTelemetry | Produce and carry compatible logs, metrics and trace context across services. |
| Trace backends | Jaeger, Grafana Tempo | Store traces and reveal service dependencies and slow spans. |
| Notification and escalation | Alertmanager, PagerDuty | Route actionable alerts to the right responders. |

These tools solve different parts of the same problem. They are not all required for a small lab. Start by understanding the local Linux signals; choose a hosted or self-managed platform later based on scale, security, cost and the team's operations model.

### 13.7 Safe telemetry pipeline

A typical production flow is:

1. An application writes structured events to stdout/stderr or a managed log file and exposes useful metrics.
2. systemd, a container runtime or a lightweight agent collects the local records.
3. A shipper such as Fluent Bit adds safe metadata such as service, environment and host identity, buffers briefly and forwards over TLS.
4. A central log platform stores searchable events; a metrics store retains time-series measurements; a trace backend stores request paths.
5. Dashboards and alert rules turn the signals into evidence for engineers.

Never send passwords, API keys, cookies, authorization headers, private keys or unnecessary personal data into any telemetry pipeline. Redact before collection, restrict access and define retention deliberately.

### 13.8 Practical mapping exercise — one Linux incident, three signals

In a disposable lab, choose a service such as Nginx or a small Python application. Do not install a cloud agent or create a paid account for this exercise.

1. Record the service name, its log source and one safe journalctl query.
2. List three host metrics you would watch: CPU usage, memory usage and disk space or I/O are good starting points.
3. Add a request ID to a sample structured log event and explain how it would be used to connect a log entry with a trace.
4. Write one alert condition that describes user impact, such as sustained HTTP 5xx errors, rather than an arbitrary noisy threshold.
5. For each signal, state what evidence would confirm recovery after a simulated error.

**Expected outcome:** You can explain how a local Linux event becomes a searchable log, a dashboard signal and, where relevant, a trace. You do not need vendor credentials to demonstrate this design.
`;
