export const COMMANDS = {
  push: 'git push origin fix/cart-refresh',
  fetch: 'git fetch origin',
  test: 'npm test',
  build: 'npm run build',
  checks: 'gh pr checks 42',
  merge: 'gh pr merge 42 --squash',
  health: 'curl -fsS https://checkout.example/healthz',
  stage: 'curl -fsS https://staging.checkout.example/healthz',
  checksum: 'sha256sum --check checkout-1.4.1.sha256',
  rollout: 'kubectl rollout status deployment/checkout --timeout=90s',
  undo: 'kubectl rollout undo deployment/checkout',
  report: 'cat checkout-dora-example.txt',
};

export const GUIDE = {
  [COMMANDS.push]: 'Publish the fix branch to the remote named origin. The repository must have a configured event trigger for the push to start CI.',
  [COMMANDS.fetch]: 'Refresh remote-tracking refs for origin so Ben can see the current shared tip. It leaves the checked-out files alone.',
  [COMMANDS.test]: 'Run the checkout test script declared in package.json. A failing test exits nonzero, so a required job can block the merge.',
  [COMMANDS.build]: 'Invoke the build script in package.json. This example stores the output as a versioned archive; the exact build script depends on the project.',
  [COMMANDS.checks]: 'List checks for example pull request 42. A failing check blocks merging only if the corresponding repository rule requires it.',
  [COMMANDS.merge]: 'Merge example PR 42 as one commit using --squash. GitHub enforces the repository’s required checks and reviews when applicable.',
  [COMMANDS.health]: 'Request checkout health. -f turns HTTP errors into failures, -s hides progress, and -S retains error messages. A fresh request after rollback checks the recovery.',
  [COMMANDS.stage]: 'Request the example staging health endpoint with the same HTTP failure semantics. A basic smoke test confirms service availability.',
  [COMMANDS.checksum]: 'Read the expected checksum and filename from the supplied checksum file. Verification fails if the archive is missing or its bytes differ.',
  [COMMANDS.rollout]: 'Watch the checkout Deployment until it completes or the 90-second timeout is reached. It checks rollout progression, while the app health probe checks checkout itself.',
  [COMMANDS.undo]: 'Ask Kubernetes to restore the previous Deployment revision. In the example, the release workflow invokes this after its monitoring policy fires.',
  [COMMANDS.report]: 'Print the course’s illustrative checkout metrics file. In a real workflow the equivalent report comes from deployment and incident records.',
};
