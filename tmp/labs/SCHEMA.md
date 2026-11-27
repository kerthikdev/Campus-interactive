# Linux practice schema

The catalog loads one array per section from src/practice-data. Each exercise has a unique id and a matching section. A lab opens at #/practice/<section>/<id>. Its learnLink points to the one-based #/<section>/<step> route.

| Field | Shape |
| --- | --- |
| id, section, title, scenario | Strings. Published IDs are also progress keys. |
| level | Beginner, Intermediate or Advanced. |
| goals | Ordered learner-facing strings. |
| steps | Reference command outcomes with zero-based goal, exitCode and output. |
| hints | Parallel to goals. Each has a nudge, command shape and exact answer. |
| expectedOutput, verify, commonMistake | Result description, verification commands, optional command/code/message and unmetGoals. |
| fixtures, checks, solution | Seed object, one predicate per goal, and ordered reference commands. |
| check kinds | all, file, state, event and guided record. |
| source, ref, requirements, manual, transcripts | Optional publishing metadata. Source distinguishes Learn exercises, theory conversions, tasks and assignments. |
| mode = brief | Editorial tasks with requirements and no automatic checks. |

index.json lists checked exercises by source, briefs separately, and guided records by ID. Projects contain an ID, title, scenario, requirements, deliverable, and an array of stages linking to a section and lab ID.

The browser stores entered commands and hint levels under lab-session:<id>, and completion under lab-progress. It reconstructs virtual state by replaying saved commands.

## Added workplace metadata

- kind is guided, independent, task, checkpoint, or capstone. track can also mark a troubleshooting ticket. brief and whyItWorks carry the learner-facing ticket and debrief.
- observed evaluates successful or intentionally failed handler output, with optional most-recent and command-budget checks. state can verify array membership or presence. file can check exact fields or required text fragments. fstab matches the declared UUID, filesystem type, target, and check policy. any accepts one of several valid states.
- A capstone is one ordinary lab with ordered checkpoints. Its project stages all point to the same lab ID, with a zero-based goal index. The ?goal= query focuses a milestone without changing the route or session key. Replay reconstructs all checkpoint progress. Final completion still requires its present-state check.
- The incident capstone adds variantFixtures and stores its selected fixture index, start time and finish time on the existing lab session. The ?step= query filters section exercises by learnLink.
