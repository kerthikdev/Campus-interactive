// Screening question bank. Five shared questions plus five for the chosen role.
// Answers stay on the server; the API removes `answer` before sending questions.
const q = (id, prompt, choices, answer) => ({ id, prompt, choices, answer });

const CORE = [
  q('linux-path', 'Which command prints the current working directory?', ['pwd', 'cd', 'mkdir', 'whoami'], 0),
  q('git-stage', 'Which command stages a file for the next Git commit?', ['git push', 'git add', 'git fetch', 'git clone'], 1),
  q('network-dns', 'Which system translates a domain name into an IP address?', ['SSH', 'TLS', 'DHCP', 'DNS'], 3),
  q('http-method', 'Which HTTP method is meant for retrieving a resource without changing it?', ['POST', 'PATCH', 'GET', 'DELETE'], 2),
  q('secret', 'Where should an application keep a production API secret?', ['Committed source code', 'A public page', 'A server-side secret store', 'A URL query string'], 2),
];

const ROLE = {
  devops: [
    q('devops-image', 'What is the relationship between a Docker image and a container?', ['They are two names for the same thing', 'A container is a running instance of an image', 'An image is a running container', 'A container builds the host kernel'], 1),
    q('devops-ci', 'A pull request breaks the unit tests. What should a CI pipeline do?', ['Deploy, then report', 'Skip the tests', 'Delete the branch', 'Fail the check so it is not merged'], 3),
    q('devops-k8s', 'Which Kubernetes object keeps a chosen number of identical pods running?', ['Deployment', 'ConfigMap', 'Secret', 'Namespace'], 0),
    q('devops-perm', 'What does chmod 640 give the file’s group?', ['Read and write', 'No access', 'Read only', 'Execute only'], 2),
    q('devops-rollback', 'A new release raises the error rate. What is the best first response?', ['Rewrite the service', 'Roll back to the last good version', 'Turn off monitoring', 'Wait for users to report it'], 1),
  ],
  cloud: [
    q('cloud-iam', 'What does “least privilege” mean for a cloud identity?', ['Only the permissions the task needs', 'Administrator access for a short time', 'One shared account per team', 'Read access to everything'], 0),
    q('cloud-state', 'What does Terraform state record?', ['Your monthly bill', 'Passwords only', 'Git history', 'The mapping between configuration and real resources'], 3),
    q('cloud-subnet', 'Where should a database that only the app uses normally be placed?', ['A public subnet', 'A private subnet', 'A CDN', 'A DNS zone'], 1),
    q('cloud-az', 'Why run an application in two availability zones?', ['To halve the cost', 'To avoid backups', 'To survive the failure of one zone', 'To skip load balancing'], 2),
    q('cloud-plan', 'Which command previews Terraform changes without applying them?', ['terraform destroy', 'terraform plan', 'terraform apply', 'terraform login'], 1),
  ],
  sre: [
    q('sre-slo', 'What is a service level objective (SLO)?', ['A legal contract', 'A server model', 'An internal reliability target', 'An alert channel'], 2),
    q('sre-budget', 'A 99.9% monthly availability target allows roughly how much downtime in 30 days?', ['43 minutes', '7 hours', '4 seconds', '3 days'], 0),
    q('sre-signals', 'Which set lists the four golden signals?', ['CPU, RAM, disk, GPU', 'Plan, build, test, ship', 'Logs, metrics, traces, events', 'Latency, traffic, errors, saturation'], 3),
    q('sre-postmortem', 'What is the purpose of a blameless postmortem?', ['Find who to discipline', 'Learn causes and prevent a repeat', 'Hide the incident', 'Close tickets faster'], 1),
    q('sre-alert', 'Which alert is most useful to page someone for at night?', ['Users are getting errors above the agreed limit', 'One log line changed', 'CPU touched 60% once', 'A deploy succeeded'], 0),
  ],
  ai: [
    q('ai-overfit', 'A model scores 99% on training data and 62% on new data. What is happening?', ['Underfitting', 'Overfitting', 'Data encryption', 'Perfect generalisation'], 1),
    q('ai-split', 'Why keep a separate test set?', ['To train faster', 'To store backups', 'To estimate performance on unseen data', 'To increase accuracy'], 2),
    q('ai-rag', 'What does retrieval-augmented generation add to a language model?', ['A faster GPU', 'Permanent retraining on every question', 'A user interface', 'Relevant documents supplied with the prompt'], 3),
    q('ai-hallucination', 'What is the safest way to use a model’s factual claim in a report?', ['Check it against a reliable source', 'Trust it if it sounds confident', 'Ask it to be more certain', 'Remove the wording “may”'], 0),
    q('ai-precision', 'Which metric answers: “of the items flagged positive, how many really were?”', ['Recall', 'Precision', 'Latency', 'Loss'], 1),
  ],
  'system-design': [
    q('sd-cache', 'What is the main risk of caching data that changes often?', ['Serving stale data', 'Slower reads', 'Losing HTTPS', 'More database reads'], 0),
    q('sd-lb', 'What does a load balancer do?', ['Encrypts disks', 'Compiles code', 'Spreads requests across servers', 'Stores sessions permanently'], 2),
    q('sd-queue', 'Why put a queue between an upload service and a slow processing job?', ['To make files smaller', 'To absorb bursts and process work asynchronously', 'To avoid storing data', 'To replace the database'], 1),
    q('sd-index', 'What is the usual trade-off of adding a database index?', ['Slower reads, faster writes', 'No trade-off', 'It removes duplicates', 'Faster reads, slower writes and more storage'], 3),
    q('sd-idempotent', 'A client retries a payment after a timeout. What prevents a double charge?', ['An idempotency key', 'A larger timeout', 'A second database', 'A faster network'], 0),
  ],
};

export function questionsFor(role) { return [...CORE, ...(ROLE[role] || [])]; }
export const QUESTION_ROLES = Object.keys(ROLE);
