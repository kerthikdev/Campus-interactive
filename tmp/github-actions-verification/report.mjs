import assert from 'node:assert/strict';
import {readFile,writeFile,access} from 'node:fs/promises';

const artifact = name => new URL(name, import.meta.url);
const readJSON = async name => JSON.parse(await readFile(artifact(name),'utf8'));
const {rows,errors} = await readJSON('after/github-actions-extended.json');
const firstLast = await readJSON('after/github-actions.json');
assert.equal(rows.length, 252);
assert.equal(firstLast.rows.length, 84);
assert.equal(errors.length + firstLast.errors.length, 0);
for (const row of rows) {
  assert.equal(row.pageOverflow || Boolean(row.problems.length || row.omittedLabels.length),false);
  assert.ok(row.minText >= ({1440:12,1280:11,390:10})[row.width]);
  if(row.width===1440) assert.ok(row.minimumNodeWidth>=140);
}
const sizes = [1440,1280,390].map(width=>{
  const matches = rows.filter(r=>r.width===width);
  const [{height,boxWidth,boxHeight}] = matches;
  const min = key => Math.min(...matches.map(r=>r[key])).toFixed(1);
  return `| ${width} × ${height} | ${Math.round(boxWidth)} × ${Math.round(boxHeight)} | ${min('minText')} px | ${min('minimumNodeWidth')} px |`;
});
const steps = [
  ['Overview','See how a pull request triggers a workflow and how a required check can block a merge.'],
  ['Workflow file','Read the workflow YAML and use `needs` to make deploy wait for test.'],
  ['Actions','Review and pin checkout, Node setup, and artifact upload actions.'],
  ['Secrets','Separate fork checks from a protected deployment that needs approval.'],
  ['Matrix','Test the checkout on Node.js 22 and 24, then require passing checks.'],
  ['Reusable','Define a workflow contract and share a versioned workflow across repositories.'],
  ['Recap','Trace a failed check through review, approval, and a deployment health check.'],
];
const shot = (step,beat,width,theme) => `after/github-actions-${step}-${beat}-${width}-${theme}.png`;
const gallery = steps.map(([name,teaching],i)=>{
  const links = [[1,1440,'light','First'],[6,1440,'light','Last'],[1,390,'dark','First'],[6,390,'dark','Last']].map(([beat,width,theme,title])=>`[${title}](${shot(i+1,beat,width,theme)})`);
  return `| ${i+1}. ${name} | ${teaching} | ${links.slice(0,2).join(' · ')} | ${links.slice(2).join(' · ')} |`;
});
await Promise.all(firstLast.rows.map(r=>access(artifact(shot(r.step,r.beat,r.width,r.theme)))));
const scope = await readFile(artifact('scope.log'),'utf8');
assert.match(scope,/metrics match in light/);
assert.match(scope,/metrics match in dark/);
assert.match(scope,/YAML highlight follows/);
await writeFile(artifact('verification.md'),`# GitHub Actions lesson verification

[Open the local production preview](http://127.0.0.1:4197/cicd/#/github-actions/1)

The Overview was built and verified before steps 2–7. Each of the seven steps has six beats that move from a failure through a fix to a verified result. The lesson reuses the interactive camera and adds seeking that pauses playback and YAML highlighting tied to the current beat.

## Diagram measurements

The table shows the smallest rendered text and cube width across all six beats of all seven steps, in light and dark, measured in CSS pixels by Playwright Chromium.

| Viewport | Drawing area | Smallest SVG text | Narrowest cube |
| --- | --- | --- | --- |
${sizes.join('\n')}

The 252-view geometry run found no diagram label overlaps, clipped labels, arrows crossing unrelated nodes, horizontal page overflow, missing labels, or console errors. The playback bar fit at 1280 × 720 with its bottom at 692 px in the lowest measured case. The compact desktop header hides the breadcrumb and subtitle to fit a 460 px diagram and playback bar above the fold.

## Screenshots

The full set has 84 screenshots covering the first and last beat of every step at all three sizes in both themes. The table links representative pairs. [First and last beat measurements](after/github-actions.json) · [Every beat measurement](after/github-actions-extended.json)

| Step | What it teaches | 1440 × 900 light | 390 × 844 dark |
| --- | --- | --- | --- |
${gallery.join('\n')}

- [Reference page capture](reference.png) · [Node details by keyboard](node-card.png) · [Fullscreen](fullscreen.png)
- [Beat 6 YAML highlight in light](yaml-needs-light.png) · [Beat 6 YAML highlight in dark](yaml-needs-dark.png)
- [Jenkins Recap before](jenkins-before-light.png) · [Jenkins Recap after](jenkins-after-light.png). Its diagram screenshots match in both themes, and the metrics match. The other 25 course topic definitions match the backup.

## Tests and scope

- All 229 unit tests passed. The regression test covers seven steps, failure and recovery, six-node reveal order, distinct metrics, and documented YAML cues. [Test log](tests.log)
- Vite built into a temporary directory. It reported a bundle-size warning. [Build log](build.log)
- Keyboard checks covered playback, beat navigation, the node card, and Zoom/Fit. Interaction checks covered mouse seeking, camera follow, drag, pinch, modifier-wheel versus plain wheel, speed, replay, reduced motion, and fullscreen. [Keyboard log](keyboard.log) · [Interaction log](interaction.log) · [Scope log](scope.log)
- Ruby Psych parsed 21 displayed YAML excerpts and four complete examples. actionlint was unavailable. Examples were checked against documentation and were not run in a live repository. Physical devices and browsers outside Chromium were not tested. [YAML check](yaml.log)

## Practice differences

- The Theory matrix still uses Node.js 18, 20 and 22. Learn and the matrix lab use 22 and 24. The quiz extends the example to two operating systems.
- The Actions Theory and the lab use v4 major-version tags. Learn demonstrates reviewed full SHAs for the v6.0.0 releases.
- The Secrets Theory and project ask for reviewer approval without spelling out plan and visibility limits. Required reviewers on Free, Pro, and Team are available only for public repositories. [GitHub environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)

## Example sources

- [Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) · [Workflow events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows) · [Protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [Security guidance](https://docs.github.com/en/actions/reference/security/secure-use) · [Secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets) · [OIDC](https://docs.github.com/en/actions/concepts/security/openid-connect) · [Reusable workflows](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows)
- Verified release commits for [checkout](https://github.com/actions/checkout/tree/1af3b93b6815bc44a9784bd300feb67ff0d1eeb3), [setup-node](https://github.com/actions/setup-node/tree/2028fbc5c25fe9cf00d9f06a71cc4710d4507903), and [upload-artifact](https://github.com/actions/upload-artifact/tree/b7c566a772e6b6bfb58ed0dc250532a479d7789f).
- [gh pr checks](https://cli.github.com/manual/gh_pr_checks) · [gh workflow view](https://cli.github.com/manual/gh_workflow_view) · [gh run view](https://cli.github.com/manual/gh_run_view) · [gh secret set](https://cli.github.com/manual/gh_secret_set) · [curl](https://curl.se/docs/manpage.html)
`);
