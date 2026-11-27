# CI/CD Learn expansion

[Open CI/CD Learn](http://localhost:4170/cicd/#/software-delivery/1) · [Play the Capstone](http://localhost:4170/cicd/#/capstone/2) · [Open the archived Testing and Quality Gates lesson](http://localhost:4170/cicd/#/quality-gates/1)

The active syllabus has 26 topics, 114 subtopics, 166 steps, and 520 animation beats. The 17 newly authored topics contribute 108 steps and 327 beats. Nine former topics kept their URLs and step positions. The former Testing and Quality Gates topic keeps all six steps at its original URL. Testing in CI, Code Quality, and DevSecOps now cover that material in the syllabus. Practice retains its published ten-topic edition.

| Syllabus part | Active topics | Active steps | Active beats | Newly authored topics |
| --- | ---: | ---: | ---: | ---: |
| Foundations | 5 | 32 | 102 | 3 |
| CI/CD tools | 5 | 33 | 107 | 2 |
| Quality and security gates | 3 | 21 | 63 | 3 |
| Build outputs | 4 | 26 | 79 | 2 |
| Delivery | 5 | 31 | 98 | 4 |
| Secure, observe and operate | 4 | 23 | 71 | 3 |

## Verification

- All 141 CI/CD tests passed. They cover the syllabus, all authored steps, captions and status changes, transcript length, scene references, node spacing, archived URLs, the Capstone sequence, and Practice compatibility.
- Both Vite builds passed. The CI/CD build reports a Tailwind content configuration warning. The dashboard build reports a chunk-size warning. The dashboard has no test script.
- An isolated generator run reproduced the syllabus files and preserved the dedicated CI/CD shell. The generator was exercised in a scratch copy.
- Playwright checked all 520 beats at 1440 × 900 in light mode and 390 × 844 in dark mode. It verified stable camera bounds, captions, transcripts, and visible nodes for 1,040 beat views. There were zero text collisions, failure-marker collisions, clipped nodes or text, horizontal page overflow, and terminal overflow.
- Reviewed 156 screenshots of the first, middle, and last steps of all 26 topics. Browser checks also covered automatic playback, pause, replay, keyboard seeking and step navigation, the mobile stage list, theme switching, legacy lesson URLs and saved progress, and the dashboard card and course link on ports 4170 and 4173.
- At phone widths, the densest diagrams still use small SVG labels. The expandable Diagram stages list presents those names in readable text. Some mobile captions wrap to four lines.
- Live provider pipelines and deployment commands remain unverified. The browser checks used the course’s example transcripts and simulated animations.

[CI/CD tests](final-tests.log) · [CI/CD build](cicd-build.log) · [Dashboard build](dashboard-build.log) · [Playwright results](browser.log) · [Per-beat measurements](browser-results.json)

## Screenshot galleries

| Part | Desktop, light | Mobile, dark |
| --- | --- | --- |
| Foundations | [Gallery](part-1-desktop-light.jpg) | [Gallery](part-1-mobile-dark.jpg) |
| CI/CD tools | [Gallery](part-2-desktop-light.jpg) | [Gallery](part-2-mobile-dark.jpg) |
| Quality and security gates | [Gallery](part-3-desktop-light.jpg) | [Gallery](part-3-mobile-dark.jpg) |
| Build outputs | [Gallery](part-4-desktop-light.jpg) | [Gallery](part-4-mobile-dark.jpg) |
| Delivery | [Gallery](part-5-desktop-light.jpg) | [Gallery](part-5-mobile-dark.jpg) |
| Secure, observe and operate | [Gallery](part-6-desktop-light.jpg) | [Gallery](part-6-mobile-dark.jpg) |

[Capstone with Diagram stages expanded](capstone-mobile-stages.png)

## Technical references

- Delivery measurements use the current [DORA delivery metrics](https://dora.dev/guides/dora-metrics/) and identify the original four as historical in the Concepts lesson.
- The Kubernetes and GitOps examples use the documented [Helm upgrade command](https://docs.helm.sh/docs/helm/helm_upgrade/), [Argo CD automated sync policy](https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/), and [Flux image automation](https://fluxcd.io/flux/components/image/).
- The infrastructure lessons distinguish speculative review from an approved saved plan, as described in the [Terraform plan documentation](https://developer.hashicorp.com/terraform/cli/commands/plan).
