# Practice verification

The LearnHub dashboard serves Practice on [Linux](http://localhost:4170/linux/#/practice) and [CI/CD](http://localhost:4170/cicd/#/practice). The segmented navigation, routes, lab and project views, quiz runner, and progress model live in `interactive/shared/practice/`. The course entrypoints supply their own JSON. Linux uses an adapter for the original simulator labs, project milestones, Theory library and answered quizzes.

| Course | Syllabus modules | Theory readings | Labs | Projects | New quiz questions |
|---|---:|---:|---:|---:|---:|
| Linux | 30 | 244 | 784 | 23 | 240 |
| CI/CD | 10 | 64 | 20 | 6 | 80 |

Linux has 779 existing labs plus five new labs, and 17 existing project briefs plus six new projects. Both courses have eight questions per syllabus topic and a 12-question sampled whole-course mode. Linux's extended Theory library and previous quiz bank are also available. The other 22 courses have four empty datasets and the shared navigation. System Design still exposes its previous quizzes and Design Lab.

## Verification

- 950 Linux tests and 58 CI/CD tests passed. New tests cover content schema and syllabus coverage, old and new routes, legacy records, exact-set quiz grading, the 70% pass mark, wrong-only retries, answer-free form markup, and a runnable Linux simulator lab. [Linux tests](linux-tests.log) · [CI/CD tests](cicd-tests.log)
- All 24 course builds and the dashboard build succeeded. Existing Tailwind configuration and dashboard chunk-size warnings appeared during the build. [Build output](final-builds.log)
- Chromium covered all four sections on Linux and CI/CD at 1440 px in light mode and 390 px in dark mode, then opened all four sections for the other 22 courses at 390 px. There were zero console errors or horizontal page overflow in those checks. [Browser output](final-browser.log)
- Browser checks covered keyboard tab selection, same-document navigation, reloads on detail links, reading search and notes, the Learn-to-Lab link, copy feedback, project checklist and status persistence, quiz feedback and missed-question retry, and dashboard counters backed by the course records. Linux's old lab, Theory and quiz routes and saved records were checked with fixture data. System Design's earlier quiz and Design Lab were also opened.
- On port 4170, selected tabs, count badges and the Theory Copy button exceeded 4.5:1 text contrast in both themes. The segmented row fit the 390 px viewport after the final spacing adjustment. Screenshots show static browser states. [Desktop Linux](screens/linux-light-theory.png) · [Mobile Linux](screens/linux-dark-projects.png) · [Desktop CI/CD](screens/cicd-light-lab.png) · [Mobile CI/CD](screens/cicd-dark-quiz.png)
- Bash parsed 78 authored command snippets. Six credential-free CI/CD examples ran in fresh temporary directories and matched the stated outcomes. Hosted CI runners, a live Jenkins controller, a registry push, cloud OIDC and Kubernetes deployment execution remain unverified. [Local lab output](lab-command-smoke.log) · [GitLab CI YAML](https://docs.gitlab.com/ci/yaml/) · [Kubernetes Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
