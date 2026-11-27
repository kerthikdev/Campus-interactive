# V2 design reference

## Primary reference

Before changing a V2 learning surface, review [Designed to Scale](https://designed-to-scale.vercel.app/).

Use it as evidence for interaction quality, not as a template to copy. LearnHub must retain its own name, course content, visual tokens, illustrations, copy, and implementation.

## Product contract

- The dashboard is the V2 product surface; the legacy V1 app is not the target for new learning UI.
- A lesson teaches one idea at a time with an animated, inspectable diagram.
- Start with a short overview. Reveal concepts in causal order; never expose the full explanatory diagram before the learner can orient themselves.
- Keep a clear next/back path, direct progress, replay, pause, keyboard access, and reduced-motion support.
- Use diagrams to explain real course concepts and commands, rather than decorative animation.
- Maintain the V2 paper, ink, terminal, and systems-diagram visual language; do not reproduce the reference site's branding, wording, or exact layouts.

## Pre-implementation check

1. Review the relevant reference flow and the existing V2 course experience.
2. Define the lesson's first visible concept and each reveal in order.
3. Verify the diagram supports keyboard, replay, pause, and reduced motion.
4. Run the module test and production build.
