# Submission Guidelines

This spec is meant to make robot skills easier to describe and review.

## Good Submissions

A good manifest:

- names the exact robot model when known
- distinguishes required and optional sensors
- distinguishes simulation-only evidence from real hardware evidence
- identifies model, config, launch, and dataset artifacts
- marks contact-rich and real-robot-motion packages conservatively
- avoids broad compatibility claims

## Evidence

When possible, link evidence in `verification.evidence`:

- logs
- videos
- reports
- papers
- datasets
- commits

Do not mark `lab_tested`, `field_tested`, or `sim_tested` without durable evidence.

## Unknowns

If a field is unknown, prefer omitting optional details or using `unknown` where allowed. Do not guess robot models, grippers, sensors, or runtimes.

## Review Questions

Before submitting, ask:

- Would someone know which robot this targets?
- Would someone know which sensors and runtimes are required?
- Is it clear whether this is runnable, a template, or just a dataset/config?
- Is the risk grade conservative?
- Is the verification level backed by evidence?
