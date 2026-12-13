# Agent 07 — Policy navigation handoff, 5 November 2026

## Mission

Make the existing Terms of Use discoverable from the site footer.

## Inputs reviewed

The production footer, the Astro policy collection, the layout ownership matrix and the existing Terms route.

## Research and work completed

Linked the existing /terms/ page from the Trust & Transparency footer.

## Files created or modified

- src/components/layout/Footer.astro
- docs/handoffs/agent-07-hand-off.md

## Tests and validation performed

The repository verification command passed, including 25 unit tests and the 127-page build. Each generated HTML page contains exactly one footer link to /terms/. The existing Terms page has a matching heading.

## Acceptance status

Conditional. The navigation change is ready for technical review. The existing notice includes an unresolved contact placeholder.

## Receiver instructions

The policy reviewer and owner should complete the notice and the rights-request contact. Obtain qualified legal review before publishing revised policy text or enabling monetisation.

## 13 December 2026 • Engineering handoff
### Mission
Show yield, time and the crisping technique above the existing method link.
### Inputs Reviewed
Owner approval for the recipe pilot, file ownership matrix, hash brown packet and rendered card.
### Research / Work Completed
Scoped a build-time summary to one recipe. The source packet and its authored steps stay intact.
### Decisions Made
Use the packet’s 40-minute total, six-piece yield and two air fryer stages. Keep optional analytics paused.
### Files Created or Modified
src/lib/packet-render.ts and tests/unit/packet-render.test.ts.
### Tests / Validation Performed
The regression test checks the header, method destination and timing drift. See the CI run for the build, type checks and unit results.
### Acceptance Status
CONDITIONAL on green CI and the production page check.
### Receiver Instructions
Check the hash browns on mobile and desktop and verify the full English comparison article remains unchanged.
