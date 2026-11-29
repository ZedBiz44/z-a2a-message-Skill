# Z A2A Messages

This repository contains ZedBiz's OpenClaw-first agent communication skill. It keeps native A2A and configured webhook jobs consistent for daily job IDs, context, concise human notices and verified message delivery.

## When to use

Use the skill when an agent sends work to, receives work from, or receives a result from another configured agent. SKILL.md is the authoritative runtime instruction. Connection-specific programs and private settings remain in their owning technical repositories and runtime environments.

## Do not use

Do not use this skill to establish a new connection, change credentials, bypass permissions, publish externally, or replace a named agent with a model API. Hermes and other agent platforms need separate verification before adaptation.

## Validate and package

Run the Z AI Skill Developer repository validator and the target runtime's built-in Skill Creator validator. Run `node --test tests/daily-job-id.test.mjs`. Package SKILL.md plus only the directories listed in package-resources.txt under dist/z-a2a-messages. The daily allocator is a reusable program; installing the skill alone does not update an existing transport adapter.

Pilot one agent before installing the exact tested version on the approved remaining agents. Record the source commit and installed hashes. Keep the previous package for rollback. Initial rollout evidence belongs in the private owning implementation record; maintain the human SOP in Notion.

## Safety and approval

Never include secrets, account identifiers, live job contents, environment files or private connection settings in this public package. Use verified peers and existing secret loaders. Jack approves production changes, public release and wider deployment. A response that admits a job is not proof that the task or its requested message delivery finished.

ZedBiz owns this skill. No third-party implementation is bundled.
